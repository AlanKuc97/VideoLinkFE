import { cancelSearch, createSearch, getIceServers, requestMatch } from './api/core.api';
import { ApiError } from './apiClient';
import { AuthTokenManager } from './authTokenManager';
import type { Match, SignalMessage } from './types';

export type CallStatus =
  | 'idle'
  | 'preparing' // asking for camera, microphone and location
  | 'searching'
  | 'connecting' // matched, call not established yet
  | 'in-call'
  | 'partner-left'
  | 'error';

export interface CallState {
  status: CallStatus;
  match: Match | null;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  error: string | null;
}

export const IDLE_STATE: CallState = {
  status: 'idle',
  match: null,
  localStream: null,
  remoteStream: null,
  error: null,
};

const POLL_INTERVAL_MS = 3_000;
const MAX_FAILED_POLLS = 5;
/** The server reserves a match for 30 seconds. */
const ANSWER_TIMEOUT_MS = 30_000;

const SIGNALING_URL = `${process.env.NEXT_PUBLIC_WEBSOCKET_URL}/signaling`.replace(
  /^http/,
  'ws'
);

/**
 * One search and the call it leads to. The signaling socket has to stay open the whole time:
 * closing it deletes the search, or ends the call for the partner.
 */
export class CallSession {
  private state: CallState = IDLE_STATE;
  private ended = false;
  private searchId = '';
  private iceServers: RTCIceServer[] = [];
  private socket: WebSocket | null = null;
  private pc: RTCPeerConnection | null = null;
  private answered = false;
  private polling = false;
  private failedPolls = 0;
  private pollTimer?: ReturnType<typeof setTimeout>;
  private answerTimer?: ReturnType<typeof setTimeout>;
  /** Messages are handled one at a time, in order. */
  private queue: Promise<void> = Promise.resolve();
  /** Offer and candidates that arrived before we learned about the match. */
  private early: SignalMessage[] = [];
  private pendingCandidates: RTCIceCandidateInit[] = [];

  constructor(private readonly onChange: (state: CallState) => void) {}

  async start(radiusKm: number) {
    try {
      this.update({ status: 'preparing' });
      // Ask for everything up front: a match has to be answered within 30 seconds
      const localStream = await getMedia();
      if (this.ended) return stopStream(localStream);
      this.update({ localStream });
      const { latitude, longitude } = (await getPosition()).coords;
      if (this.ended) return;
      this.iceServers = await getIceServers();
      if (this.ended) return;
      const search = await createSearch({ latitude, longitude, radius_km: radiusKm });
      if (this.ended) {
        await cancelSearch();
        return;
      }
      this.searchId = search.id;
      await this.connect(search.signal_id);
      if (this.ended) return;
      this.backToSearching();
    } catch (error) {
      this.fail(error instanceof Error ? error.message : 'Could not start the search.');
    }
  }

  /** Ends the search or call and releases the camera, without reporting a new state. */
  dispose() {
    this.ended = true;
    clearTimeout(this.pollTimer);
    clearTimeout(this.answerTimer);
    this.closePeerConnection();
    this.socket?.close();
    stopStream(this.state.localStream);
  }

  private update(change: Partial<CallState>) {
    if (this.ended) return;
    this.state = { ...this.state, ...change };
    this.onChange(this.state);
  }

  private end(status: 'partner-left' | 'error', error: string | null = null) {
    if (this.ended) return;
    stopStream(this.state.localStream);
    this.update({ status, error, localStream: null, remoteStream: null });
    this.dispose();
  }

  private fail(message: string) {
    this.end('error', message);
  }

  // --- Signaling ---

  private connect(signalId: string): Promise<void> {
    const query = new URLSearchParams({
      signalId,
      token: AuthTokenManager.getAccessToken() ?? '',
    });
    const socket = new WebSocket(`${SIGNALING_URL}?${query}`);
    this.socket = socket;
    socket.onmessage = ({ data }) => {
      const message: SignalMessage = JSON.parse(data);
      this.enqueue(() => this.handle(message));
    };
    return new Promise((resolve, reject) => {
      socket.onopen = () => resolve();
      socket.onclose = () => {
        reject(new Error('Could not connect to the signaling server.'));
        this.fail('The connection to the server was lost.');
      };
    });
  }

  private send(type: 'offer' | 'answer' | 'ice-candidate', targetId: string, payload: unknown) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({ type, targetId, payload }));
    }
  }

  private enqueue(task: () => Promise<void> | void) {
    this.queue = this.queue
      .then(() => (this.ended ? undefined : task()))
      .catch((error) => {
        console.error('Signaling failed', error);
        this.fail('Could not establish the call.');
      });
  }

  private async handle(message: SignalMessage) {
    if (message.type === 'error') {
      this.handleError(message.payload);
      return;
    }
    if (message.type === 'partner-left') {
      this.early = this.early.filter(
        (early) => 'senderId' in early && early.senderId !== message.senderId
      );
      if (message.senderId !== this.state.match?.partner.signal_id) return;
      if (this.answered) this.end('partner-left');
      else this.backToSearching();
      return;
    }
    if (!this.state.match) {
      // The caller was faster than our next poll
      this.early.push(message);
      if (message.type === 'offer') this.poll();
      return;
    }
    if (message.senderId !== this.state.match.partner.signal_id) return;

    switch (message.type) {
      case 'offer':
        await this.acceptOffer(message.payload);
        break;
      case 'answer':
        if (this.pc?.signalingState !== 'have-local-offer') return;
        this.markAnswered();
        await this.pc.setRemoteDescription(message.payload);
        await this.addPendingCandidates();
        break;
      case 'ice-candidate':
        if (this.pc?.remoteDescription) await this.pc.addIceCandidate(message.payload);
        else this.pendingCandidates.push(message.payload);
        break;
    }
  }

  private handleError(code: string) {
    console.warn('Signaling error:', code);
    // When the partner is gone, partner-left follows, so only a lost match needs handling here
    if (code !== 'not-matched' || !this.state.match) return;
    if (!this.answered) this.backToSearching();
    else if (this.state.status === 'connecting') this.end('partner-left');
  }

  // --- Matching ---

  private backToSearching() {
    if (this.ended) return;
    clearTimeout(this.answerTimer);
    this.closePeerConnection();
    this.answered = false;
    this.pendingCandidates = [];
    this.update({ status: 'searching', match: null, remoteStream: null });
    this.schedulePoll(0);
  }

  private schedulePoll(delay: number) {
    clearTimeout(this.pollTimer);
    this.pollTimer = setTimeout(() => this.poll(), delay);
  }

  private async poll() {
    if (this.ended || this.polling || this.state.match) return;
    clearTimeout(this.pollTimer);
    this.polling = true;
    try {
      const match = await requestMatch(this.searchId);
      this.failedPolls = 0;
      if (match) this.enqueue(() => this.startConnecting(match));
    } catch (error) {
      // 409: the server has not registered our new socket yet
      const notConnectedYet = error instanceof ApiError && error.status === 409;
      if (!notConnectedYet && ++this.failedPolls >= MAX_FAILED_POLLS) {
        this.fail('The server is not responding.');
      }
    } finally {
      this.polling = false;
      if (!this.ended) this.schedulePoll(POLL_INTERVAL_MS);
    }
  }

  private async startConnecting(match: Match) {
    if (this.state.match) return;
    clearTimeout(this.pollTimer);
    this.update({ status: 'connecting', match });
    this.answerTimer = setTimeout(
      () => this.enqueue(() => this.backToSearching()),
      ANSWER_TIMEOUT_MS
    );
    if (match.caller) {
      const pc = this.createPeerConnection(match.partner.signal_id);
      await pc.setLocalDescription(await pc.createOffer());
      this.send('offer', match.partner.signal_id, pc.localDescription);
    }
    const early = this.early;
    this.early = [];
    for (const message of early) await this.handle(message);
  }

  // --- WebRTC ---

  private createPeerConnection(partnerId: string): RTCPeerConnection {
    this.closePeerConnection();
    const pc = new RTCPeerConnection({ iceServers: this.iceServers });
    this.pc = pc;
    const { localStream } = this.state;
    localStream?.getTracks().forEach((track) => pc.addTrack(track, localStream));
    pc.ontrack = ({ streams }) => this.update({ remoteStream: streams[0] });
    pc.onicecandidate = ({ candidate }) => {
      if (candidate) this.send('ice-candidate', partnerId, candidate);
    };
    pc.onconnectionstatechange = () => {
      if (pc !== this.pc) return;
      if (pc.connectionState === 'connected') this.update({ status: 'in-call' });
      if (pc.connectionState === 'failed') {
        this.fail('The video connection failed. Your networks may not allow a direct call.');
      }
    };
    return pc;
  }

  private async acceptOffer(offer: RTCSessionDescriptionInit) {
    const match = this.state.match;
    if (!match || match.caller) return;
    const partnerId = match.partner.signal_id;
    const pc = this.createPeerConnection(partnerId);
    await pc.setRemoteDescription(offer);
    await this.addPendingCandidates();
    const answer = await pc.createAnswer();
    // The answer starts the call on the server, so it must go out before our candidates
    this.send('answer', partnerId, answer);
    this.markAnswered();
    await pc.setLocalDescription(answer);
  }

  private async addPendingCandidates() {
    const candidates = this.pendingCandidates;
    this.pendingCandidates = [];
    for (const candidate of candidates) await this.pc?.addIceCandidate(candidate);
  }

  private markAnswered() {
    this.answered = true;
    clearTimeout(this.answerTimer);
  }

  private closePeerConnection() {
    this.pc?.close();
    this.pc = null;
  }
}

function stopStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}

async function getMedia(): Promise<MediaStream> {
  // Browsers hide mediaDevices on pages that are neither HTTPS nor localhost
  if (!navigator.mediaDevices) {
    throw new Error('Video calls need HTTPS or localhost.');
  }
  try {
    return await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
  } catch {
    throw new Error(
      'Could not access your camera and microphone. Please allow them in your browser settings.'
    );
  }
}

function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(
      resolve,
      (error) =>
        reject(
          new Error(
            error.code === error.PERMISSION_DENIED
              ? 'To find a partner, this app needs your location. Please allow it in your browser settings.'
              : 'We could not determine your location. Please try again.'
          )
        ),
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 0 }
    )
  );
}
