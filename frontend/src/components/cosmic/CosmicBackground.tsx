/**
 * Latar Belakang Aurora Kosmik sesuai Figma Frames 7-12.
 */
interface CosmicBackgroundProps {
  variant?: 'default' | 'loading' | 'menu';
}

export function CosmicBackground({ variant = 'default' }: CosmicBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden figma-aurora-bg"
    >
      {/* Kilau bintang putih besar khas Loading Screen (Frame 8) */}
      {variant === 'loading' && (
        <svg
          viewBox="0 0 100 100"
          width={96}
          height={96}
          className="absolute right-[10%] top-[18%] text-white/85 drop-shadow-[0_0_24px_rgba(255,255,255,0.9)]"
        >
          <path
            d="M50 4 L58 42 L96 50 L58 58 L50 96 L42 58 L4 50 L42 42 Z"
            fill="currentColor"
          />
        </svg>
      )}
    </div>
  );
}
