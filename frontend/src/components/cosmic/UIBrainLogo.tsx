/**
 * Komponen Logo & Maskot UIBrain.
 * Menampilkan maskot otak kosmik merah muda (/images/ui/mascot.png)
 * dengan cincin orbit dan tipografi melengkung "UIB" / "BRAIN" sesuai Frame 7 dan Frame 8.
 */
import { motion } from 'framer-motion';

interface UIBrainLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showRing?: boolean;
  priority?: boolean;
}

const SIZE_MAP = {
  sm: { box: 'w-28 h-28', imgPx: 72 },
  md: { box: 'w-44 h-44 sm:w-48 sm:h-48', imgPx: 120 },
  lg: { box: 'w-52 h-52 sm:w-60 sm:h-60', imgPx: 148 },
};

export function UIBrainLogo({
  size = 'md',
  showRing = true,
  priority = false,
}: UIBrainLogoProps) {
  const uid = `uib-ring-${size}`;
  const dims = SIZE_MAP[size];

  return (
    <div className={`relative flex items-center justify-center ${dims.box}`}>
      {showRing && (
        <svg
          aria-hidden="true"
          viewBox="0 0 220 220"
          width={220}
          height={220}
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          <defs>
            <path id={`${uid}-top`} d="M 32,110 A 78,78 0 1,1 188,110" />
            <path id={`${uid}-bottom`} d="M 30,116 A 80,80 0 0,0 190,116" />
          </defs>

          <circle
            cx="110"
            cy="110"
            r="96"
            fill="none"
            stroke="rgba(196, 181, 253, 0.38)"
            strokeWidth="1.5"
            strokeDasharray="6 7"
          />

          <text
            fill="#f8f7fc"
            fontSize="16"
            fontWeight="700"
            letterSpacing="9"
            className="font-mono-num"
          >
            <textPath href={`#${uid}-top`} startOffset="50%" textAnchor="middle">
              UIB
            </textPath>
          </text>

          <text
            fill="#c4b5fd"
            fontSize="15"
            fontWeight="700"
            letterSpacing="8"
            className="font-mono-num"
          >
            <textPath href={`#${uid}-bottom`} startOffset="50%" textAnchor="middle">
              BRAIN
            </textPath>
          </text>
        </svg>
      )}

      {/* TEMPORARY TEST: Transparent animated PNG (APNG) mascot loop (hapus saat diminta) */}
      <img
        src="/images/ui/mascot-loop-test.png"
        alt="Animasi sementara maskot UIBrain"
        width={dims.imgPx}
        height={dims.imgPx}
        fetchPriority={priority ? 'high' : 'auto'}
        draggable={false}
        className="pixelated relative z-10 h-[62%] w-[62%] object-contain"
      />
    </div>
  );
}
