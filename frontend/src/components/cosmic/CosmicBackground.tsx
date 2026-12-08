/**
 * Latar mythic cosmic pixel: aurora blok + bintang/bulan pixel.
 */
interface CosmicBackgroundProps {
  variant?: 'default' | 'loading' | 'menu';
}

const STARS = [
  { top: '8%', left: '12%', sm: false },
  { top: '14%', left: '78%', sm: true },
  { top: '22%', left: '42%', sm: true },
  { top: '18%', left: '88%', sm: false },
  { top: '36%', left: '6%', sm: true },
  { top: '48%', left: '92%', sm: true },
  { top: '62%', left: '18%', sm: false },
  { top: '70%', left: '70%', sm: true },
  { top: '82%', left: '40%', sm: true },
  { top: '28%', left: '58%', sm: true },
];

export function CosmicBackground({ variant = 'default' }: CosmicBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden figma-aurora-bg"
    >
      {/* Tekstur grid pixel lembut */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(248,247,252,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(248,247,252,0.5) 1px, transparent 1px)',
          backgroundSize: '16px 16px',
          imageRendering: 'pixelated',
        }}
      />

      {STARS.map((star, idx) => (
        <span
          key={idx}
          className={`px-star ${star.sm ? 'px-star-sm' : ''}`}
          style={{ top: star.top, left: star.left }}
        />
      ))}

      <span className="px-moon" style={{ top: '10%', right: '14%' }} />

      {variant === 'loading' && (
        <svg
          viewBox="0 0 24 24"
          width={64}
          height={64}
          className="absolute right-[12%] top-[16%] text-white drop-shadow-[3px_3px_0_#04031a]"
        >
          <path
            d="M10 0 H14 V4 H18 V6 H20 V10 H24 V14 H20 V18 H18 V20 H14 V24 H10 V20 H6 V18 H4 V14 H0 V10 H4 V6 H6 V4 H10 Z"
            fill="currentColor"
          />
        </svg>
      )}

      {variant === 'menu' && (
        <span
          className="px-star"
          style={{ bottom: '18%', left: '8%', width: 10, height: 10, opacity: 0.7 }}
        />
      )}
    </div>
  );
}
