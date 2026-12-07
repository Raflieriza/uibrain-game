/**
 * CosmicProgressBar (Cosmic Mythical Capsule Bar untuk Loading Screen & Arena Timer).
 * - Mode `smooth`: langsung mengikuti rAF 60fps tanpa konflik transisi CSS.
 * - Mode `linear`: meluncur kontinu 1000ms linear antar detik timer.
 * - Dilengkapi shimmer diagonal mengalir, highlight kaca atas, dan permata ujung.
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

  const fillGradient = urgent
    ? 'linear-gradient(90deg, #881337 0%, #e11d48 52%, #fda4af 100%)'
    : 'linear-gradient(90deg, #3b1fa8 0%, #7c3aed 45%, #c084fc 80%, #f5d0fe 100%)';

  const glowColor = urgent
    ? 'rgba(244, 63, 94, 0.55)'
    : 'rgba(192, 132, 252, 0.55)';

  return (
    <div
      role={role}
      aria-label={ariaLabel}
      aria-valuemin={role === 'progressbar' ? 0 : undefined}
      aria-valuemax={role === 'progressbar' ? 100 : undefined}
      aria-valuenow={role === 'progressbar' ? Math.round(clamped) : undefined}
      className={`relative flex w-full items-center ${className}`}
    >
      {/* Ornamen Berlian Kiri */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        width={22}
        height={22}
        className="relative z-20 -mr-2.5 shrink-0 drop-shadow-[0_2px_6px_rgba(8,16,99,0.7)]"
      >
        <path
          d="M12 1 L22 12 L12 23 L2 12 Z"
          fill={urgent ? '#fda4af' : '#f6d365'}
          stroke="#ffffff"
          strokeWidth="1.6"
        />
        <path d="M12 6 L17 12 L12 18 L7 12 Z" fill="#160f47" />
      </svg>

      {/* Kapsul Trek Kosmik */}
      <div
        className="relative h-9 flex-1 overflow-hidden rounded-full border-2 border-[#f8f7fc]/90 bg-[#100c36] p-[4px]"
        style={{
          boxShadow: `0 6px 20px rgba(8, 12, 60, 0.65), 0 0 18px ${glowColor}, inset 0 2px 6px rgba(0,0,0,0.65)`,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 top-1 z-20 h-[2px] rounded-full bg-white/30"
        />

        <div
          className={`relative h-full overflow-hidden rounded-full ${
            mode === 'smooth'
              ? 'will-change-[width]'
              : 'transition-[width] duration-1000 ease-linear'
          }`}
          style={{
            width: `${Math.max(5, clamped)}%`,
            background: fillGradient,
          }}
        >
          <div
            aria-hidden="true"
            className="animate-bar-sheen absolute inset-0 opacity-35"
            style={{
              backgroundImage:
                'repeating-linear-gradient(-45deg, rgba(255,255,255,0.4) 0px, rgba(255,255,255,0.4) 9px, transparent 9px, transparent 18px)',
              backgroundSize: '36px 36px',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute right-0.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow-[0_0_12px_#ffffff]"
          />
        </div>

        {centerLabel && (
          <span className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
            <span className="rounded-md bg-[#0e0a33]/90 px-2.5 py-0.5 font-mono-num text-xs font-extrabold tracking-wider text-[#f8f7fc] shadow">
              {centerLabel}
            </span>
          </span>
        )}
      </div>

      {/* Ornamen Berlian Kanan */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        width={22}
        height={22}
        className="relative z-20 -ml-2.5 shrink-0 drop-shadow-[0_2px_6px_rgba(8,16,99,0.7)]"
      >
        <path
          d="M12 1 L22 12 L12 23 L2 12 Z"
          fill={urgent ? '#fda4af' : '#5eead4'}
          stroke="#ffffff"
          strokeWidth="1.6"
        />
        <path d="M12 6 L17 12 L12 18 L7 12 Z" fill="#160f47" />
      </svg>
    </div>
  );
}
