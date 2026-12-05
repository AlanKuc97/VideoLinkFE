const MAX_RADIUS_KM = 100;
const MIN_RING_PX = 24;
const MAX_RING_PX = 116;

/** A small radar whose inner ring grows with the search radius. */
export function RadiusRadar({ radiusKm }: { radiusKm: number }) {
  const ring = Math.round(
    MIN_RING_PX + (radiusKm / MAX_RADIUS_KM) * (MAX_RING_PX - MIN_RING_PX)
  );
  return (
    <div
      aria-hidden="true"
      className="relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border border-brand-purple/40 bg-brand-base/80"
    >
      <div className="absolute inset-x-0 h-px bg-brand-purple/25" />
      <div className="absolute inset-y-0 w-px bg-brand-purple/25" />
      <div className="absolute h-24 w-24 rounded-full border border-dashed border-brand-purple/40" />
      <div
        className="flex items-center justify-center rounded-full border-2 border-brand-orange bg-brand-orange/15 transition-all duration-150"
        style={{ width: ring, height: ring }}
      >
        <div className="h-3 w-3 rounded-full bg-brand-yellow shadow-[0_0_12px_#FFB458]" />
      </div>
    </div>
  );
}
