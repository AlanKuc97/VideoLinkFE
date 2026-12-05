import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InterestPillProps {
  name: string;
  selected: boolean;
  onToggle: () => void;
}

/** A selectable interest; its pressed state is what assistive technology reports. */
export function InterestPill({ name, selected, onToggle }: InterestPillProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={cn(
        'flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        selected
          ? 'border-brand-pink bg-brand-magenta font-semibold text-white shadow-md shadow-brand-magenta/25 hover:brightness-110'
          : 'border-brand-purple/60 bg-brand-base/65 font-medium text-brand-lavender hover:border-brand-magenta hover:text-white'
      )}
    >
      {selected && (
        <Check className="h-3.5 w-3.5 text-brand-yellow" strokeWidth={3} aria-hidden="true" />
      )}
      {name}
    </button>
  );
}
