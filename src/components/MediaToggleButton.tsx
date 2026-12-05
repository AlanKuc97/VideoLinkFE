import { Mic, MicOff, Video, VideoOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';

interface MediaToggleButtonProps {
  kind: 'microphone' | 'camera';
  off: boolean;
  onToggle: () => void;
  disabled?: boolean;
  className?: string;
}

const LABELS = {
  microphone: { on: 'Mute', off: 'Unmute' },
  camera: { on: 'Turn camera off', off: 'Turn camera on' },
};

/** Switches the microphone or camera; a coral ring marks it as off. */
export function MediaToggleButton({
  kind,
  off,
  onToggle,
  disabled,
  className,
}: MediaToggleButtonProps) {
  const Icon =
    kind === 'microphone' ? (off ? MicOff : Mic) : off ? VideoOff : Video;
  const label = LABELS[kind][off ? 'off' : 'on'];
  return (
    <Button
      type="button"
      variant="control"
      size="icon"
      onClick={onToggle}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(off && 'text-brand-coral ring-2 ring-brand-coral', className)}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
}
