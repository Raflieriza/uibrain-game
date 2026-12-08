/**
 * Kartu memori 3D pixel mythic (CSS 3D + Framer Motion).
 */
import { useState } from 'react';
import { motion } from 'framer-motion';
import type { DeckCard } from '../../types/game';

interface MemoryCardProps {
  card: DeckCard;
  index: number;
  isFlipped: boolean;
  isMatched: boolean;
  isMismatched?: boolean;
  isCompact?: boolean;
  onFlip: (card: DeckCard) => void;
}

export function MemoryCard({
  card,
  index,
  isFlipped,
  isMatched,
  isMismatched = false,
  isCompact = false,
  onFlip,
}: MemoryCardProps) {
  const [imgError, setImgError] = useState(false);
  const revealed = isFlipped || isMatched;

  const faceBorder = isMismatched
    ? 'border-[#fb7185] shadow-[4px_4px_0_#3a1020]'
    : isMatched
      ? 'border-[#2dd4bf] shadow-[4px_4px_0_#05352f]'
      : 'border-[#f8f7fc] shadow-[4px_4px_0_#04031a]';

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, rotateY: -40, scale: 0.9 }}
      animate={{
        opacity: 1,
        y: 0,
        rotateY: 0,
        scale: isMatched ? [1, 1.05, 1] : 1,
        x: isMismatched ? [0, -6, 6, -4, 4, 0] : 0,
      }}
      transition={{
        opacity: { delay: index * 0.04, duration: 0.28 },
        y: { delay: index * 0.04, type: 'spring', stiffness: 200, damping: 20 },
        rotateY: { delay: index * 0.04, type: 'spring', stiffness: 200, damping: 20 },
        scale: isMatched
          ? { duration: 0.34, ease: 'easeOut' }
          : { delay: index * 0.04, type: 'spring', stiffness: 200, damping: 20 },
        x: isMismatched ? { delay: 0.2, duration: 0.36, ease: 'easeInOut' } : { duration: 0.12 },
      }}
      className="perspective-1000 h-full w-full"
    >
      <motion.button
        type="button"
        onClick={() => onFlip(card)}
        disabled={revealed}
        whileHover={revealed ? undefined : { y: -4 }}
        whileTap={revealed ? undefined : { scale: 0.97 }}
        animate={{ rotateY: revealed ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className={`preserve-3d relative h-full w-full ${
          revealed ? '' : 'hover:brightness-110'
        }`}
        aria-label={
          revealed ? `${card.title}, ${card.category}` : `Kartu tertutup nomor ${index + 1}`
        }
      >
        {/* BELAKANG */}
        <div
          className={`backface-hidden absolute inset-0 overflow-hidden border-[3px] border-[#c4b5fd] bg-[#12103a] shadow-[4px_4px_0_#04031a] px-corners ${
            revealed ? '' : ''
          }`}
        >
          <img
            src="/images/ui/card-back.svg"
            alt=""
            aria-hidden="true"
            draggable={false}
            width={240}
            height={320}
            className="pixelated h-full w-full object-cover"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[5px] border-2 border-[#5eead4]/35"
          />
        </div>

        {/* DEPAN */}
        <div
          className={`backface-hidden rotate-y-180 absolute inset-0 flex flex-col overflow-hidden border-[3px] bg-[#100c36] px-corners ${faceBorder}`}
        >
          <div className="relative flex-1 overflow-hidden bg-[#100c36]">
            {!imgError ? (
              <img
                src={card.imagePixel}
                alt={card.title}
                width={264}
                height={264}
                draggable={false}
                onError={() => setImgError(true)}
                className="pixelated h-full w-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#1b1242] p-2 text-center text-xs font-bold text-[#99f6e4]">
                {card.title}
              </div>
            )}

            {isMatched && (
              <span
                aria-hidden="true"
                className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center border-2 border-[#0b363a] bg-[#2dd4bf] text-[#091c22] shadow-[2px_2px_0_#05352f]"
              >
                <svg viewBox="0 0 16 16" width={12} height={12} fill="none">
                  <path
                    d="M3 8 L6 11 L13 4"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="square"
                  />
                </svg>
              </span>
            )}

            {isMismatched && (
              <span
                aria-hidden="true"
                className="absolute left-1.5 top-1.5 h-2 w-2 bg-[#fb7185] shadow-[6px_0_0_#fb7185,0_6px_0_#fb7185,6px_6px_0_#fb7185]"
              />
            )}
          </div>

          <div
            className={`border-t-[3px] border-[#6f59c9] bg-[#12103a] px-1.5 text-center ${
              isCompact ? 'py-1' : 'py-1.5'
            }`}
          >
            <p className="truncate font-pixel-soft text-sm text-[#f8f7fc] sm:text-base">
              {card.title}
            </p>
          </div>
        </div>
      </motion.button>
    </motion.div>
  );
}
