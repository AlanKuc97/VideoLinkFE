import { Loader2, Tag } from 'lucide-react';
import type { Interest } from '@/lib/types';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { InterestPill } from './InterestPill';

interface InterestsCardProps {
  interests: Interest[] | null;
  selected: string[];
  loadError: string | null;
  onToggle: (id: string) => void;
  onRetry: () => void;
}

export function InterestsCard({
  interests,
  selected,
  loadError,
  onToggle,
  onRetry,
}: InterestsCardProps) {
  return (
    <Card className="p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold text-white">
            <Tag className="h-5 w-5 text-brand-pink" aria-hidden="true" />
            Your Interests
          </h3>
          <p className="mt-0.5 text-xs text-brand-lavender">
            People who share them are matched with you first
          </p>
        </div>
        {interests && <Badge className="shrink-0">{selected.length} selected</Badge>}
      </div>

      {loadError && (
        <div className="flex flex-wrap items-center justify-between gap-3" role="alert">
          <p className="text-sm text-brand-coral">{loadError}</p>
          <Button variant="outline" size="sm" onClick={onRetry}>
            Retry
          </Button>
        </div>
      )}
      {!interests && !loadError && (
        <Loader2 className="h-6 w-6 animate-spin text-brand-pink" aria-label="Loading interests" />
      )}
      {interests && (
        <div className="flex flex-wrap gap-2.5">
          {interests.map(({ id, name }) => (
            <InterestPill
              key={id}
              name={name}
              selected={selected.includes(id)}
              onToggle={() => onToggle(id)}
            />
          ))}
        </div>
      )}
    </Card>
  );
}
