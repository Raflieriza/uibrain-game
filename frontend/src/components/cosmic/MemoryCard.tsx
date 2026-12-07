/**
 * Kartu Memori 3D GPU-Accelerated (CSS 3D Transforms + Framer Motion).
 * Sisi belakang mengimpor aset kartu terpisah (`/images/ui/card-back.svg`),
 * sedangkan sisi depan menampilkan aset Pixel Art kartu kampus (`card.imagePixel`).
 * Mendukung animasi flip 3D, getar salah (mismatch shake), dan pop cocok (match burst).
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

  return (
    <motion.div
      initial={{ opacity: 0, y: -28, rotateY: -50, rotateX: 14, scale: 0.86 }}
      animate={{
        opacity: 1,
        y: 0,
        rotateY: 0,
        rotateX: 0,
        scale: isMatched ? [1, 1.06, 1] : 1,
        x: isMismatched ? [0, -7, 7, -5, 5, -2, 0] : 0,
      }}
      transition={{
        opacity: { delay: index * 0.04, duration: 0.3 },
        y: { delay: index * 0.04, type: 'spring', stiffness: 190, damping: 20 },
        rotateY: { delay: index * 0.04, type: 'spring', stiffness: 190, damping: 20 },
        rotateX: { delay: index * 0.04, type: 'spring', stiffness: 190, damping: 20 },
        scale: isMatched
          ? { duration: 0.36, ease: 'easeOut' }
          : { delay: index * 0.04, type: 'spring', stiffness: 190, damping: 20 },
        x: isMismatched ? { delay: 0.22, duration: 0.38, ease: 'easeInOut' } : { duration: 0.15 },
      }}
      className="perspective-1000 h-full w-full"
    >
      <motion.button
        type="button"
        onClick={() => onFlip(card)}
        disabled={revealed}
        whileHover={revealed ? undefined : { y: -5, scale: 1.025 }}
        whileTap={revealed ? undefined : { scale: 0.96 }}
        animate={{ rotateY: revealed ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className={`preserve-3d relative h-full w-full rounded-xl ${
          revealed ? '' : 'hover:ring-2 hover:ring-[#e8bcf5]/75'
        }`}
        aria-label={
          revealed ? `${card.title}, ${card.category}` : `Kartu tertutup nomor ${index + 1}`
        }
      >
        {/* SISI BELAKANG KARTU (Diimpor langsung dari aset /images/ui/card-back.svg) */}
        <div className="backface-hidden absolute inset-0 overflow-hidden rounded-xl shadow-[0_8px_18px_rgba(9,6,34,0.52)]">
          <img
            src="/images/ui/card-back.svg"
            alt=""
            aria-hidden="true"
            draggable={false}
            width={240}
            height={320}
            className="h-full w-full object-cover"
          />
        </div>

        {/* SISI DEPAN KARTU (Pixel Art + Label Solid + Indikator Status) */}
        <div
          className={`backface-hidden rotate-y-180 absolute inset-0 flex flex-col overflow-hidden rounded-xl border-2 bg-[#100c36] transition-colors duration-200 ${
            isMismatched
              ? 'border-[#fb7185] shadow-[0_0_16px_rgba(251,113,133,0.5)]'
              : isMatched
                ? 'border-[#2dd4bf] shadow-[0_0_14px_rgba(45,212,191,0.5)]'
                : 'border-[#f8f7fc]'
          }`}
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

            {/* Lencana Centang Cocok (indikator non-warna agar status cocok langsung terbaca) */}
            {isMatched && (
              <span
                aria-hidden="true"
                className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#0b363a] bg-[#2dd4bf] text-[#091c22] shadow-sm"
              >
                <svg viewBox="0 0 16 16" width={12} height={12} fill="none">
                  <path
                    d="M3.5 8.5 L6.5 11.5 L12.5 4.5"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            )}
          </div>

          <div
            className={`border-t border-[#6f59c9]/40 bg-[#100c36] px-1.5 text-center ${
              isCompact ? 'py-1' : 'py-1.5'
            }`}
          >
            <p className="truncate text-[10px] font-extrabold text-[#f8f7fc] sm:text-xs">
              {card.title}
            </p>
          </div>
        </div>
      </motion.button>
    </motion.div>
  );
}
