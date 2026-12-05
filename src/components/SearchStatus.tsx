import { AlertTriangle, Loader2, Video } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { RadarPulse } from './RadarPulse';

interface SearchingProps {
  preparing: boolean;
  radiusKm: number;
  interestNames: string[];
  onCancel: () => void;
}

/** Shown from pressing "Find a Match" until someone is found. */
export function Searching({ preparing, radiusKm, interestNames, onCancel }: SearchingProps) {
  return (
    <div className="mx-auto max-w-lg animate-fade-slide-up py-8 text-center sm:py-14">
      <div className="mb-10">
        <RadarPulse>
          {preparing ? (
            <Loader2 className="h-10 w-10 animate-spin" aria-hidden="true" />
          ) : (
            <Video className="h-10 w-10 animate-pulse" aria-hidden="true" />
          )}
        </RadarPulse>
      </div>
      <h2 className="mb-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl" aria-live="polite">
        {preparing ? 'Getting your location...' : 'Finding your match...'}
      </h2>
      <p className="mb-6 text-sm text-brand-lavender">
        Looking for someone{' '}
        <span className="font-bold text-brand-orange">within {radiusKm} km</span>
        {interestNames.length > 0 ? ', people who share your interests first.' : '.'}
      </p>
      <div className="mb-8 flex flex-wrap justify-center gap-2">
        {(interestNames.length > 0 ? interestNames : ['Any interest']).map((name) => (
          <Badge key={name} variant="secondary">
            {name}
          </Badge>
        ))}
      </div>
      <Button variant="secondary" onClick={onCancel}>
        Cancel Search
      </Button>
    </div>
  );
}

/** The search or call failed; going back returns to the setup screen. */
export function SearchError({ error, onBack }: { error: string | null; onBack: () => void }) {
  return (
    <Card className="mx-auto max-w-md animate-fade-slide-up p-8 text-center">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-brand-purple/60 bg-brand-base/80">
        <AlertTriangle className="h-7 w-7 text-brand-coral" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-extrabold text-white">Something went wrong</h2>
      <p className="mt-2 text-sm text-brand-lavender" role="alert">
        {error}
      </p>
      <Button className="mt-6" onClick={onBack}>
        Try Again
      </Button>
    </Card>
  );
}
