import type { ReactNode } from 'react';

const RINGS = [
  { color: 'border-brand-purple', delay: '0s' },
  { color: 'border-brand-magenta', delay: '0.7s' },
  { color: 'border-brand-pink', delay: '1.4s' },
  { color: 'border-brand-orange', delay: '2.1s' },
];

/** Rings rippling out from an icon, while the app is looking for someone. */
export function RadarPulse({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto flex h-44 w-44 items-center justify-center">
      {RINGS.map(({ color, delay }) => (
        <div
          key={delay}
          aria-hidden="true"
          className={`absolute inset-0 animate-radar-pulse rounded-full border-2 motion-reduce:animate-none ${color}`}
          style={{ animationDelay: delay }}
        />
      ))}
      <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full bg-brand-radar text-white shadow-2xl">
        {children}
      </div>
    </div>
  );
}
