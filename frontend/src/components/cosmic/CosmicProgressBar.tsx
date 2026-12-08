/**
 * Progress / timer bar bersegmen pixel 12-bit.
 */
interface CosmicProgressBarProps {
  percent: number;
  mode?: 'smooth' | 'linear';
  urgent?: boolean;
  centerLabel?: string;
  ariaLabel: string;
  role?: 'progressbar' | 'timer';
  className?: string;
}

function PixelGem({ fill, urgent }: { fill: string; urgent?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      width={18}
      height={18}
      className="relative z-20 shrink-0"
    >
      <path
        d="M6 0 H10 V2 H12 V4 H14 V6 H16 V10 H14 V12 H12 V14 H10 V16 H6 V14 H4 V12 H2 V10 H0 V6 H2 V4 H4 V2 H6 Z"
        fill={urgent ? '#fda4af' : fill}
        stroke="#f8f7fc"
        strokeWidth="1"
      />
      <path d="M6 4 H10 V6 H12 V10 H10 V12 H6 V10 H4 V6 H6 Z" fill="#160f47" />
    </svg>
  );
}

export function CosmicProgressBar({
  percent,
  mode = 'linear',
  urgent = false,
  centerLabel,
  ariaLabel,
  role = 'progressbar',
  className = '',
}: CosmicProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent));

  return (
    <div
      role={role}
      aria-label={ariaLabel}
      aria-valuemin={role === 'progressbar' ? 0 : undefined}
      aria-valuemax={role === 'progressbar' ? 100 : undefined}
      aria-valuenow={role === 'progressbar' ? Math.round(clamped) : undefined}
      className={`relative flex w-full items-center gap-1 ${className}`}
    >
      <PixelGem fill="#f6d365" urgent={urgent} />

      <div className="px-progress-shell px-corners-sm">
        <div
          className={`px-progress-fill relative ${urgent ? 'is-urgent' : ''} ${
            mode === 'smooth'
              ? 'will-change-[width]'
              : 'transition-[width] duration-1000 ease-linear'
          }`}
          style={{ width: `${Math.max(6, clamped)}%` }}
        >
          <div
            aria-hidden="true"
            className="animate-bar-sheen absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                'repeating-linear-gradient(-45deg, rgba(255,255,255,0.35) 0 4px, transparent 4px 10px)',
              backgroundSize: '24px 24px',
            }}
          />
        </div>
        <div aria-hidden="true" className="px-progress-segments" />

        {centerLabel && (
          <span className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
            <span className="border-2 border-[#f8f7fc]/80 bg-[#0e0a33] px-2 py-0.5 font-mono-num text-sm font-bold tracking-wider text-[#f8f7fc] shadow-[2px_2px_0_#04031a]">
              {centerLabel}
            </span>
          </span>
        )}
      </div>

      <PixelGem fill="#5eead4" urgent={urgent} />
    </div>
  );
}
