'use client';

import { useEffect, useRef, useState } from 'react';
import { VideoControls } from '@/components/VideoControls';
import { VideoPlayer } from '@/components/VideoPlayer';
import { useToast } from '@/hooks/use-toast';
import { useRouter, useSearchParams } from 'next/navigation';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import type { SignalPayload } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { AuthTokenManager } from '@/lib/authTokenManager';

// Public STUN servers for NAT traversal.
const ICE_SERVERS = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

const WEBSOCKET_SIGNALING_URL =
  process.env.NEXT_PUBLIC_WEBSOCKET_URL + '/signaling';

export default function ChatPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const peerConnection = useRef<RTCPeerConnection | null>(null);
  const ws = useRef<WebSocket | null>(null);

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [hasMediaPermission, setHasMediaPermission] = useState(true);

  // The ID of our partner, which we use as the target for our WebSocket messages.
  const targetId = params.id;
  // Our own signal ID, which we use as the senderId in our messages.
  const mySignalId = searchParams.get('mySignalId');
  // Are we the one starting the call?
  const isInitiator = searchParams.get('initiator') === 'true';

  // Effect 1: Get user media
  useEffect(() => {
    const getMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        setLocalStream(stream);
      } catch (error) {
        console.error('Error accessing media devices.', error);
        setHasMediaPermission(false);
        toast({
          variant: 'destructive',
          title: 'Media Access Denied',
          description:
            'Could not access camera/microphone. Please enable permissions in your browser settings.',
        });
      }
    };
    getMedia();

    return () => {
      // Use a local variable for cleanup to avoid depending on state
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Effect 2: Setup WebRTC Peer Connection and WebSocket Signaling
  useEffect(() => {
    if (!localStream || !mySignalId || !targetId || !WEBSOCKET_SIGNALING_URL) {
      return; // Wait for everything to be ready
    }

    let isMounted = true;

    // --- WebSocket Setup ---
    const socket = new WebSocket(
      `${WEBSOCKET_SIGNALING_URL}?signalId=${mySignalId}&token=${AuthTokenManager.getAccessToken()}`
    );
    ws.current = socket;

    socket.onopen = () => {
      console.log('WebSocket connection established.');
      // If we are the initiator, we can now create and send the offer.
      if (isInitiator) {
        createAndSendOffer();
      }
    };

    socket.onmessage = (event) => {
      if (!isMounted) return;
      const data: SignalPayload = JSON.parse(event.data);
      handleSignalingData(data);
    };

    socket.onerror = (error) => {
      console.error('WebSocket Error:', error);
      toast({
        variant: 'destructive',
        title: 'Connection Error',
        description: 'Could not connect to the signaling server.',
      });
    };

    socket.onclose = () => {
      if (isMounted) {
        console.log('WebSocket connection closed.');
        // Optionally, handle reconnection or cleanup
      }
    };

    // --- Peer Connection Setup ---
    const pc = new RTCPeerConnection(ICE_SERVERS);
    peerConnection.current = pc;

    localStream.getTracks().forEach((track) => pc.addTrack(track, localStream));

    pc.ontrack = (event) => {
      if (isMounted) {
        setRemoteStream(event.streams[0]);
      }
    };

    pc.onicecandidate = (event) => {
      if (event.candidate && isMounted) {
        console.log('--- NEW ICE CANDIDATE --- Sending to peer');
        sendSignal({
          type: 'ice-candidate',
          senderId: mySignalId,
          targetId: targetId,
          payload: event.candidate,
        });
      }
    };

    const sendSignal = (data: SignalPayload) => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(data));
      }
    };

    const createAndSendOffer = async () => {
      if (pc.signalingState !== 'stable') return;
      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        console.log('--- OFFER CREATED --- Sending to peer');
        sendSignal({
          type: 'offer',
          senderId: mySignalId,
          targetId: targetId,
          payload: offer,
        });
      } catch (error) {
        console.error('Error creating offer:', error);
      }
    };

    const handleSignalingData = async (data: SignalPayload) => {
      if (!pc || pc.signalingState === 'closed') return;
      switch (data.type) {
        case 'offer':
          console.log('--- OFFER RECEIVED ---');
          await pc.setRemoteDescription(
            new RTCSessionDescription(data.payload as RTCSessionDescriptionInit)
          );
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          console.log('--- ANSWER CREATED --- Sending to peer');
          sendSignal({
            type: 'answer',
            senderId: mySignalId,
            targetId: targetId,
            payload: answer,
          });
          break;
        case 'answer':
          console.log('--- ANSWER RECEIVED ---');
          if (pc.signalingState !== 'stable') {
            await pc.setRemoteDescription(
              new RTCSessionDescription(
                data.payload as RTCSessionDescriptionInit
              )
            );
          }
          break;
        case 'ice-candidate':
          console.log('--- CANDIDATE RECEIVED ---');
          await pc.addIceCandidate(
            new RTCIceCandidate(data.payload as RTCIceCandidate)
          );
          break;
      }
    };

    // Cleanup function
    return () => {
      isMounted = false;
      if (socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
      if (pc.signalingState !== 'closed') {
        pc.close();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localStream]);

  const toggleMute = () => {
    if (localStream) {
      const enabled = !isMuted;
      localStream
        .getAudioTracks()
        .forEach((track) => (track.enabled = enabled));
      setIsMuted(!enabled);
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      const enabled = !isVideoOff;
      localStream
        .getVideoTracks()
        .forEach((track) => (track.enabled = enabled));
      setIsVideoOff(!enabled);
    }
  };

  const handleDisconnect = () => {
    if (peerConnection.current) {
      peerConnection.current.close();
    }
    if (ws.current) {
      ws.current.close();
    }
    router.push('/');
  };

  if (!mySignalId || !targetId) {
    return (
      <div className="container mx-auto p-4 h-[calc(100vh-4rem)] flex flex-col items-center justify-center">
        <Alert variant="destructive" className="max-w-md">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Connection Error</AlertTitle>
          <AlertDescription>
            Your signal ID or your partner's signal ID is missing. You cannot
            establish a connection.
            <Button onClick={() => router.push('/')} className="mt-4 w-full">
              Go Home
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 h-[calc(100vh-4rem)] flex flex-col">
      <div className="flex-1 relative w-full h-full">
        <VideoPlayer
          stream={remoteStream}
          isMuted={false}
          isPlaceholder={!remoteStream}
        />
        <div className="absolute bottom-4 right-4 z-10 w-1/4 max-w-xs">
          <VideoPlayer stream={localStream} isMuted={true} />
        </div>
        {!hasMediaPermission && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 z-30 p-4">
            <Alert variant="destructive" className="max-w-md">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Camera & Microphone Required</AlertTitle>
              <AlertDescription>
                This app needs access to your camera and microphone to start a
                video chat. Please grant permission in your browser&apos;s
                address bar. You may need to reload the page after granting
                permission.
              </AlertDescription>
            </Alert>
          </div>
        )}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20">
          <VideoControls
            isMuted={isMuted}
            isVideoOff={isVideoOff}
            onToggleMute={toggleMute}
            onToggleVideo={toggleVideo}
            onDisconnect={handleDisconnect}
          />
        </div>
      </div>
    </div>
  );
}
