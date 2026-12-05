'use client';

import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface VideoPlayerProps {
  stream: MediaStream | null;
  isMuted?: boolean;
  /** Mirrors the picture, as people expect of their own camera. */
  mirrored?: boolean;
  className?: string;
}

/** Plays a media stream; what to show without one is up to the caller. */
export function VideoPlayer({ stream, isMuted = false, mirrored = false, className }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted={isMuted}
      className={cn(
        'h-full w-full object-cover transition-opacity duration-300',
        stream ? 'opacity-100' : 'opacity-0',
        mirrored && '-scale-x-100',
        className
      )}
    />
  );
}
