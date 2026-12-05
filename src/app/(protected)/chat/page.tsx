'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronsRight, PhoneOff, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { MediaToggleButton } from '@/components/MediaToggleButton';
import { VideoPlayer } from '@/components/VideoPlayer';
import { useCall } from '@/context/CallContext';

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');

export default function ChatPage() {
  const {
    status,
    match,
    localStream,
    remoteStream,
    micOff,
    cameraOff,
    toggleMic,
    toggleCamera,
    findPartner,
    leave,
  } = useCall();
  const router = useRouter();

  // Everything but the call itself is shown on the home page
  const hasCall =
    status === 'connecting' || status === 'in-call' || status === 'partner-left';
  useEffect(() => {
    if (!hasCall) router.replace('/');
  }, [hasCall, router]);

  if (!hasCall) return null;

  const partnerName = match?.partner.name ?? 'Your partner';
  const shared = match?.shared_interest_count ?? 0;

  return (
    <div className="relative flex h-[74vh] min-h-[540px] max-h-[780px] animate-fade-slide-up flex-col justify-between overflow-hidden rounded-3xl border border-brand-purple/50 bg-brand-stage shadow-2xl">
      {/* The partner's initials, until their video arrives */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center select-none">
        <div className="absolute h-64 w-64 rounded-full bg-gradient-to-br from-brand-magenta to-brand-orange opacity-25 blur-3xl" />
        <div className="relative mb-4 h-32 w-32 rounded-full bg-brand-ring p-1.5 shadow-2xl sm:h-40 sm:w-40">
          <div className="flex h-full w-full items-center justify-center rounded-full bg-brand-violet/90">
            <span className="text-4xl font-extrabold text-white sm:text-5xl">
              {initialsOf(partnerName)}
            </span>
          </div>
        </div>
        {status === 'connecting' && (
          <p className="rounded-full border border-brand-purple/40 bg-brand-base/45 px-3 py-1 text-xs font-medium text-brand-lavender backdrop-blur-md">
            Connecting...
          </p>
        )}
      </div>
      {/* The partner's video comes first: the e2e tests look for it there */}
      <VideoPlayer stream={remoteStream} className="absolute inset-0" />

      <div className="relative z-10 flex flex-wrap items-start justify-between gap-3 bg-gradient-to-b from-brand-base/75 via-brand-base/30 to-transparent p-4 sm:p-5">
        <div className="space-y-2">
          <h2 className="text-lg font-extrabold text-white drop-shadow sm:text-xl">{partnerName}</h2>
          {shared > 0 && (
            <Badge variant="accent">
              <Star aria-hidden="true" />
              {shared} shared {shared === 1 ? 'interest' : 'interests'}
            </Badge>
          )}
        </div>
        {status === 'in-call' && <CallTimer />}
      </div>

      <div className="relative z-10 flex items-end justify-center p-4 sm:p-5">
        <div className="flex items-center gap-2 rounded-2xl border border-brand-purple/60 bg-brand-base/75 px-3 py-2.5 shadow-2xl backdrop-blur-xl sm:gap-3 sm:px-4">
          <MediaToggleButton kind="microphone" off={micOff} onToggle={toggleMic} />
          <MediaToggleButton kind="camera" off={cameraOff} onToggle={toggleCamera} />
          <div className="mx-0.5 h-7 w-px bg-brand-purple/50" aria-hidden="true" />
          <Button variant="next" onClick={findPartner} title="Find your next match">
            Next
            <ChevronsRight />
          </Button>
          <Button
            variant="destructive"
            size="icon"
            onClick={leave}
            aria-label="End call"
            title="End call"
          >
            <PhoneOff />
          </Button>
        </div>

        {/* Our own camera */}
        <div className="absolute bottom-24 right-3 h-32 w-24 overflow-hidden rounded-2xl border-2 border-brand-purple/70 bg-brand-base shadow-2xl sm:bottom-5 sm:right-5 sm:h-24 sm:w-36">
          <VideoPlayer stream={localStream} isMuted mirrored />
          {cameraOff && (
            <div className="absolute inset-0 flex items-center justify-center bg-brand-base text-[11px] font-medium text-brand-lavender/70">
              Camera off
            </div>
          )}
          <span className="absolute bottom-1.5 left-2 rounded bg-brand-base/60 px-1.5 py-0.5 text-[10px] font-semibold text-white/90">
            You
          </span>
        </div>
      </div>

      {status === 'partner-left' && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-brand-base/70 p-4 backdrop-blur-sm">
          <Card className="w-full max-w-sm animate-fade-slide-up p-6 text-center">
            <h2 className="text-xl font-extrabold text-white">{partnerName} left</h2>
            <p className="mt-1 text-sm text-brand-lavender">Ready for someone new?</p>
            <div className="mt-6 flex justify-center gap-3">
              <Button onClick={findPartner}>Find next</Button>
              <Button variant="secondary" onClick={leave}>
                Home
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

/** Time since the call connected; it starts when this mounts. */
function CallTimer() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(
      () => setSeconds(Math.floor((Date.now() - start) / 1000)),
      1000
    );
    return () => clearInterval(interval);
  }, []);
  const pad = (value: number) => String(value).padStart(2, '0');
  return (
    <div className="flex items-center gap-2 rounded-full border border-brand-purple/50 bg-brand-base/65 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
      <span className="h-2 w-2 animate-pulse rounded-full bg-brand-pink" aria-hidden="true" />
      <span aria-label="Call duration">
        {pad(Math.floor(seconds / 60))}:{pad(seconds % 60)}
      </span>
    </div>
  );
}
