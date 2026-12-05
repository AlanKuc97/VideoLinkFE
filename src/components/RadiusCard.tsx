import { MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from './ui/card';
import { Slider } from './ui/slider';
import { RadiusRadar } from './RadiusRadar';

const PRESETS_KM = [5, 15, 50, 100];
const TICKS_KM = [1, 25, 50, 100];

interface RadiusCardProps {
  radiusKm: number;
  onChange: (radiusKm: number) => void;
}

export function RadiusCard({ radiusKm, onChange }: RadiusCardProps) {
  return (
    <Card className="p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold text-white">
            <MapPin className="h-5 w-5 text-brand-orange" aria-hidden="true" />
            Match Radius
          </h3>
          <p className="mt-0.5 text-xs text-brand-lavender">
            Maximum distance for people you match with
          </p>
        </div>
        <p className="text-right" aria-live="polite">
          <span className="bg-gradient-to-r from-brand-orange to-brand-yellow bg-clip-text text-3xl font-extrabold text-transparent">
            {radiusKm}
          </span>
          <span className="ml-0.5 text-sm font-bold text-brand-orange">km</span>
        </p>
      </div>

      <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
        <div className="flex items-center justify-center sm:col-span-4">
          <RadiusRadar radiusKm={radiusKm} />
        </div>
        <div className="space-y-4 sm:col-span-8">
          <div>
            <Slider
              thumbLabel="Match radius in km"
              min={1}
              max={100}
              step={1}
              value={[radiusKm]}
              onValueChange={([value]) => onChange(value)}
            />
            <div className="mt-2 flex justify-between text-[11px] font-medium text-brand-lavender/70">
              {TICKS_KM.map((km) => (
                <span key={km}>{km} km</span>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESETS_KM.map((km) => (
              <button
                key={km}
                type="button"
                aria-pressed={km === radiusKm}
                onClick={() => onChange(km)}
                className={cn(
                  'rounded-xl border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  km === radiusKm
                    ? 'border-brand-orange bg-brand-orange/20 text-brand-yellow'
                    : 'border-brand-purple/60 bg-brand-base/60 text-brand-lavender hover:border-brand-orange hover:text-white'
                )}
              >
                {km} km
              </button>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
