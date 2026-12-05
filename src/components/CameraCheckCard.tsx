import { Loader2, Video, VideoOff } from 'lucide-react';
import type { ReactNode } from 'react';
import type { CameraStatus } from '@/context/CallContext';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { MediaToggleButton } from './MediaToggleButton';
import { VideoPlayer } from './VideoPlayer';

interface CameraCheckCardProps {
  stream: MediaStream | null;
  status: CameraStatus;
  error: string | null;
  micOff: boolean;
  cameraOff: boolean;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onRetry: () => void;
  onFind: () => void;
  isSaving: boolean;
}

const STATUS = {
  starting: { label: 'Starting', dot: 'bg-brand-lavender animate-pulse', text: 'text-brand-lavender' },
  ready: { label: 'Ready', dot: 'bg-brand-yellow shadow-glow', text: 'text-brand-yellow' },
  error: { label: 'Unavailable', dot: 'bg-brand-coral', text: 'text-brand-coral' },
};

/** Live preview of our camera, its toggles, and the button that starts the search. */
export function CameraCheckCard({
  stream,
  status,
  error,
  micOff,
  cameraOff,
  onToggleMic,
  onToggleCamera,
  onRetry,
  onFind,
  isSaving,
}: CameraCheckCardProps) {
  const badge = STATUS[status];
  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-base font-bold text-white">Camera &amp; Mic Check</h3>
        <span className={cn('flex items-center gap-1.5 text-xs font-medium', badge.text)}>
          <span className={cn('h-2 w-2 rounded-full', badge.dot)} aria-hidden="true" />
          {badge.label}
        </span>
      </div>

      <div className="relative mb-5 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border border-brand-purple/50 bg-brand-base">
        <VideoPlayer stream={stream} isMuted mirrored className="absolute inset-0" />
        {status === 'starting' && (
          <PreviewMessage icon={<Loader2 className="h-7 w-7 animate-spin text-brand-pink" />}>
            Starting your camera...
          </PreviewMessage>
        )}
        {status === 'error' && (
          <PreviewMessage icon={<VideoOff className="h-7 w-7 text-brand-coral" />}>
            <span role="alert">{error}</span>
            <Button variant="secondary" size="sm" className="mt-3" onClick={onRetry}>
              Try again
            </Button>
          </PreviewMessage>
        )}
        {status === 'ready' && cameraOff && (
          <PreviewMessage icon={<VideoOff className="h-7 w-7 text-brand-coral" />}>
            <span className="font-semibold text-white">Camera is off</span>
            <span className="mt-1 text-xs text-brand-lavender/70">
              Turn it on so your match can see you
            </span>
          </PreviewMessage>
        )}
        {status === 'ready' && (
          <div className="absolute bottom-3.5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3">
            <MediaToggleButton
              kind="microphone"
              off={micOff}
              onToggle={onToggleMic}
              className="rounded-full border border-brand-purple/70 bg-brand-violet/90 shadow-lg"
            />
            <MediaToggleButton
              kind="camera"
              off={cameraOff}
              onToggle={onToggleCamera}
              className="rounded-full border border-brand-purple/70 bg-brand-violet/90 shadow-lg"
            />
          </div>
        )}
      </div>

      <Button
        size="lg"
        className="w-full shadow-xl"
        onClick={onFind}
        disabled={status !== 'ready' || isSaving}
      >
        {isSaving ? <Loader2 className="animate-spin" /> : <Video />}
        Find a Match
      </Button>
      <p className="mt-3 text-center text-[11px] text-brand-lavender/70">
        Your location is only used to find people nearby. It is never shown to them.
      </p>
    </Card>
  );
}

function PreviewMessage({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-brand-base/95 px-6 text-center text-sm text-brand-lavender">
      <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full border border-brand-purple/60 bg-brand-violet/80">
        {icon}
      </div>
      {children}
    </div>
  );
}
