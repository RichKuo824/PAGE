interface SnowfallOverlayProps {
  enabled: boolean;
}

const FLAKES = Array.from({length: 34}, (_, i) => ({
  id: i,
  left: ((i * 29 + 7) % 98) + 1,
  size: i % 3 === 0 ? 8 : i % 2 === 0 ? 6 : 5,
  dur: 6.2 + (i % 5) * 1.15,
  delay: -(i % 7) * 1.1,
}));

export function SnowfallOverlay({enabled}: SnowfallOverlayProps) {
  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
    >
      {FLAKES.map((flake) => (
        <span
          key={flake.id}
          className="mc-snowflake absolute top-0 block border border-[#b9d9f0]/60 bg-white/90"
          style={
            {
              left: `${flake.left}%`,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              '--sn-dur': `${flake.dur}s`,
              '--sn-delay': `${flake.delay}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
