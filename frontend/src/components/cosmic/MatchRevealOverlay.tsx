/**
 * Overlay pasangan cocok: panel pixel + foto asli tetap natural.
 */
import { useEffect } from 'react';
import { motion } from 'framer-motion';
import type { CardItem } from '../../types/game';
import { OrnateBanner } from './OrnateBanner';
import { OrnateButton } from './OrnateButton';

interface MatchRevealOverlayProps {
  card: CardItem;
  isFinalMatch: boolean;
  streak?: number;
  onContinue: () => void;
}

export function MatchRevealOverlay({
  card,
  isFinalMatch,
  streak = 1,
  onContinue,
}: MatchRevealOverlayProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onContinue();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onContinue]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-reveal-title"
      className="px-overlay-scrim fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 sm:p-6"
    >
      <div className="flex w-full max-w-3xl flex-col items-center gap-3.5 py-2 sm:gap-5">
        <motion.div
          initial={{ y: -12, scale: 0.96, opacity: 0 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 240, damping: 20 }}
          className="flex w-full flex-col items-center gap-1.5"
        >
          <OrnateBanner variant="cosmic" size="sm">
            <span className="text-[10px] text-[#fde68a] sm:text-xs">PASANGAN COCOK!</span>
          </OrnateBanner>

          {streak >= 2 && (
            <motion.span
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              className="px-badge px-badge-gold"
            >
              {streak}x Beruntun!
            </motion.span>
          )}
        </motion.div>

        <div className="perspective-1000 relative grid w-full max-w-2xl grid-cols-2 gap-3 sm:gap-6">
          <motion.figure
            initial={{ x: -40, y: 18, rotateY: -16, opacity: 0, scale: 0.9 }}
            animate={{ x: 0, y: 0, rotateY: 0, opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 19 }}
            className="flex flex-col overflow-hidden border-[3px] border-[#c4b5fd] bg-[#140e3d] shadow-[5px_5px_0_#04031a] px-corners"
          >
            <div className="aspect-square w-full overflow-hidden bg-[#0e092b]">
              <img
                src={card.imagePixel}
                alt={`${card.title} versi pixel art`}
                width={264}
                height={264}
                className="pixelated h-full w-full object-cover"
              />
            </div>
            <figcaption className="border-t-[3px] border-[#6f59c9] bg-[#100c36] px-3 py-2 text-center font-pixel-soft text-sm tracking-wider text-[#e8bcf5] uppercase">
              Pixel Art
            </figcaption>
          </motion.figure>

          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.12, type: 'spring', stiffness: 280, damping: 20 }}
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 z-10 hidden -translate-x-1/2 -translate-y-1/2 items-center justify-center border-[3px] border-[#f6d365] bg-[#120e3d] px-2 py-1 font-mono-num text-xs font-bold text-[#fde68a] shadow-[3px_3px_0_#04031a] sm:flex"
          >
            PIXEL ⇄ ASLI
          </motion.div>

          <motion.figure
            initial={{ x: 40, y: 18, rotateY: 16, opacity: 0, scale: 0.9 }}
            animate={{ x: 0, y: 0, rotateY: 0, opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 19, delay: 0.05 }}
            className="flex flex-col overflow-hidden border-[3px] border-[#2dd4bf] bg-[#140e3d] shadow-[5px_5px_0_#05352f] px-corners"
          >
            <div className="aspect-square w-full overflow-hidden bg-[#0e092b]">
              <img
                src={card.imageReal}
                alt={`${card.title} foto asli kampus UIB`}
                width={400}
                height={400}
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="border-t-[3px] border-[#2dd4bf]/60 bg-[#100c36] px-3 py-2 text-center font-pixel-soft text-sm tracking-wider text-[#99f6e4] uppercase">
              Foto Asli UIB
            </figcaption>
          </motion.figure>
        </div>

        <motion.div
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.22 }}
          className="cosmic-read-panel w-full max-w-2xl p-4 text-center sm:p-5"
        >
          <p className="px-badge px-badge-cyan text-[11px] uppercase">{card.category}</p>
          <h2 id="match-reveal-title" className="mt-2 font-display text-sm text-[#f8f7fc] sm:text-base">
            {card.title}
          </h2>
          <p className="mt-1 font-pixel-soft text-base text-[#fde68a]">{card.subtitle}</p>
          <p className="mx-auto mt-2.5 max-w-xl font-body text-sm leading-relaxed text-[#e8e6fa]">
            {card.description}
          </p>

          <div className="mt-4 flex justify-center">
            <OrnateButton variant="gold" size="md" onClick={onContinue}>
              {isFinalMatch ? 'LIHAT HASIL' : 'LANJUTKAN'}
            </OrnateButton>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
