/**
 * Logo & maskot UIBrain bergaya pixel mythic.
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
            stroke="rgba(196, 181, 253, 0.55)"
            strokeWidth="3"
            strokeDasharray="6 6"
          />
          <circle
            cx="110"
            cy="110"
            r="88"
            fill="none"
            stroke="rgba(94, 234, 212, 0.25)"
            strokeWidth="2"
            strokeDasharray="2 6"
          />

          <text
            fill="#f8f7fc"
            fontSize="15"
            fontFamily="'Press Start 2P', monospace"
            letterSpacing="6"
          >
            <textPath href={`#${uid}-top`} startOffset="50%" textAnchor="middle">
              UIB
            </textPath>
          </text>

          <text
            fill="#c4b5fd"
            fontSize="14"
            fontFamily="'Press Start 2P', monospace"
            letterSpacing="5"
          >
            <textPath href={`#${uid}-bottom`} startOffset="50%" textAnchor="middle">
              BRAIN
            </textPath>
          </text>
        </svg>
      )}

      <motion.div
        className="relative z-10 flex h-[68%] w-[68%] items-center justify-center border-[3px] border-[#e8bcf5] bg-[#12103a] shadow-[4px_4px_0_#04031a] px-corners"
        animate={{ y: [0, -3, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <img
          src="/images/ui/mascot-loop-test.png"
          alt="Animasi maskot UIBrain"
          width={dims.imgPx}
          height={dims.imgPx}
          fetchPriority={priority ? 'high' : 'auto'}
          draggable={false}
          className="pixelated h-[88%] w-[88%] object-contain"
        />
      </motion.div>
    </div>
  );
}
