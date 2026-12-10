import { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface UIBrainEmblemProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-40 w-40',
  md: 'h-48 w-48',
  lg: 'h-64 w-64',
} as const;

export function UIBrainEmblem({ size = 'md', className }: UIBrainEmblemProps) {
  const uid = useId();
  const shouldReduceMotion = useReducedMotion();
  const topArcId = `${uid}-top-arc`;
  const bottomArcId = `${uid}-bottom-arc`;

  return (
    <motion.div
      animate={shouldReduceMotion ? undefined : { y: [0, -5, 0] }}
      transition={
        shouldReduceMotion
          ? undefined
          : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
      }
      className={cn(
        'relative flex shrink-0 select-none items-center justify-center',
        SIZE_CLASSES[size],
        className
      )}
    >
      {/* Offset slightly top-left to compensate for asymmetrical sprite padding in mascot-loop-test.png. */}
      <img
        src="/images/ui/mascot-loop-test.png"
        alt="Maskot UIBrain"
        width={368}
        height={368}
        fetchPriority="high"
        draggable={false}
        className="relative z-10 h-[72%] w-[72%] -translate-x-[2.5%] -translate-y-[3.5%] object-contain"
      />

      <svg
        viewBox="0 0 260 260"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
      >
        <defs>
          <path id={topArcId} d="M 46 82 A 92 92 0 0 1 114 36" />
          <path id={bottomArcId} d="M 54 188 A 90 90 0 0 0 206 188" />
        </defs>

        <motion.g
          animate={shouldReduceMotion ? undefined : { y: [0, -3, 0], rotate: [-1.5, 1.5, -1.5] }}
          transition={
            shouldReduceMotion
              ? undefined
              : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
          }
          style={{ transformOrigin: '80px 58px' }}
        >
          <text
            fill="#ffffff"
            stroke="#0a0c2e"
            strokeWidth="4"
            paintOrder="stroke"
            fontFamily="'Press Start 2P', monospace"
            fontSize="17"
            letterSpacing="4"
          >
            <textPath href={`#${topArcId}`} startOffset="50%" textAnchor="middle">
              UI
            </textPath>
          </text>
        </motion.g>

        <motion.g
          animate={shouldReduceMotion ? undefined : { y: [0, 3, 0], scale: [1, 1.03, 1] }}
          transition={
            shouldReduceMotion
              ? undefined
              : { duration: 2.6, delay: 0.25, repeat: Infinity, ease: 'easeInOut' }
          }
          style={{ transformOrigin: '130px 214px' }}
        >
          <text
            fill="#ffffff"
            stroke="#0a0c2e"
            strokeWidth="4"
            paintOrder="stroke"
            fontFamily="'Press Start 2P', monospace"
            fontSize="18"
            letterSpacing="5"
          >
            <textPath href={`#${bottomArcId}`} startOffset="50%" textAnchor="middle">
              BRAIN
            </textPath>
          </text>
        </motion.g>
      </svg>
    </motion.div>
  );
}
