'use client';

import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { CallSession, CallState, IDLE_STATE } from '@/lib/callSession';
import { getMedia, stopStream } from '@/lib/media';

export type CameraStatus = 'starting' | 'ready' | 'error';

interface CallContextType extends CallState {
  /** Our camera and microphone: open while the protected pages are, between calls too. */
  localStream: MediaStream | null;
  cameraStatus: CameraStatus;
  cameraError: string | null;
  /** Asks for the camera again after it failed. */
  retryCamera: () => void;
  micOff: boolean;
  cameraOff: boolean;
  toggleMic: () => void;
  toggleCamera: () => void;
  radiusKm: number;
  setRadiusKm: (radiusKm: number) => void;
  /** Starts a new search; needs the camera to be ready. */
  findPartner: () => void;
  /** Cancels the search or hangs up, and returns to idle. */
  leave: () => void;
}

const CallContext = createContext<CallContextType | undefined>(undefined);

/**
 * Lives in the protected layout, so the session and the camera survive moving between its pages.
 * Each search gets a new session that borrows the camera; the camera is released when the
 * protected pages unmount (logout, or closing the tab).
 */
export const CallProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<CallState>(IDLE_STATE);
  const [radiusKm, setRadiusKm] = useState(10);
  const session = useRef<CallSession | null>(null);

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>('starting');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [micOff, setMicOff] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const stream = useRef<MediaStream | null>(null);
  /** Counts camera requests, so a late answer to an abandoned one is dropped. */
  const cameraRequest = useRef(0);
  const mutedState = useRef({ micOff, cameraOff });
  mutedState.current = { micOff, cameraOff };

  const releaseCamera = useCallback(() => {
    cameraRequest.current++;
    stopStream(stream.current);
    stream.current = null;
    setLocalStream(null);
  }, []);

  const openCamera = useCallback(async () => {
    releaseCamera();
    const request = cameraRequest.current;
    setCameraStatus('starting');
    setCameraError(null);
    try {
      const media = await getMedia();
      if (request !== cameraRequest.current) return stopStream(media);
      media.getAudioTracks().forEach((track) => (track.enabled = !mutedState.current.micOff));
      media.getVideoTracks().forEach((track) => (track.enabled = !mutedState.current.cameraOff));
      stream.current = media;
      setLocalStream(media);
      setCameraStatus('ready');
    } catch (error) {
      if (request !== cameraRequest.current) return;
      setCameraStatus('error');
      setCameraError(error instanceof Error ? error.message : 'Could not start the camera.');
    }
  }, [releaseCamera]);

  const toggleMic = useCallback(() => {
    const off = !mutedState.current.micOff;
    stream.current?.getAudioTracks().forEach((track) => (track.enabled = !off));
    setMicOff(off);
  }, []);

  const toggleCamera = useCallback(() => {
    const off = !mutedState.current.cameraOff;
    stream.current?.getVideoTracks().forEach((track) => (track.enabled = !off));
    setCameraOff(off);
  }, []);

  const leave = useCallback(() => {
    session.current?.dispose();
    session.current = null;
    setState(IDLE_STATE);
  }, []);

  const findPartner = useCallback(() => {
    if (!stream.current) return;
    leave();
    session.current = new CallSession(setState);
    session.current.start(radiusKm, stream.current);
  }, [leave, radiusKm]);

  useEffect(() => {
    openCamera();
    return () => {
      session.current?.dispose();
      releaseCamera();
    };
  }, [openCamera, releaseCamera]);

  const value = useMemo(
    () => ({
      ...state,
      localStream,
      cameraStatus,
      cameraError,
      retryCamera: openCamera,
      micOff,
      cameraOff,
      toggleMic,
      toggleCamera,
      radiusKm,
      setRadiusKm,
      findPartner,
      leave,
    }),
    [
      state,
      localStream,
      cameraStatus,
      cameraError,
      openCamera,
      micOff,
      cameraOff,
      toggleMic,
      toggleCamera,
      radiusKm,
      findPartner,
      leave,
    ]
  );

  return <CallContext.Provider value={value}>{children}</CallContext.Provider>;
};

export const useCall = () => {
  const context = useContext(CallContext);
  if (context === undefined) {
    throw new Error('useCall must be used within a CallProvider');
  }
  return context;
};
