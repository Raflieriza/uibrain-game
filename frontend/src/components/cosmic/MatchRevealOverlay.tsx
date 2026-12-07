/**
 * Match Reveal Float Overlay (Fitur Khusus UIBrain).
 * Saat pemain berhasil mencocokkan sepasang kartu di arena:
 *   - Kedua kartu melayang ke tengah layar dengan fan-out 3D yang mulus
 *   - Kiri: versi Pixel Art (card.imagePixel)
 *   - Kanan: versi Foto Asli Kampus UIB (card.imageReal)
 *   - Bawah: nama, kategori, dan deskripsi lengkap kartu untuk edukasi pengunjung EXPO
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090624]/84 p-4 backdrop-blur-sm sm:p-6"
    >
      <div className="flex w-full max-w-3xl flex-col items-center gap-3.5 sm:gap-5">
        {/* Banner Status Cocok + Indikator Combo Beruntun */}
        <motion.div
          initial={{ y: -16, scale: 0.94, opacity: 0 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 240, damping: 20 }}
          className="flex w-full flex-col items-center gap-1.5"
        >
          <OrnateBanner variant="cosmic" size="sm">
            <span className="font-display text-[11px] text-[#fde68a] sm:text-xs">
              PASANGAN COCOK!
            </span>
          </OrnateBanner>

          {streak >= 2 && (
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1, type: 'spring', stiffness: 280, damping: 18 }}
              className="rounded-full border border-[#f6d365] bg-[#2a1d4d] px-3 py-0.5 font-mono-num text-[11px] font-extrabold text-[#fde68a]"
            >
              {streak}x Beruntun!
            </motion.span>
          )}
        </motion.div>

        {/* Dua Kartu Melayang Bersampingan: Kiri Pixel Art, Kanan Foto Asli */}
        <div className="perspective-1000 relative grid w-full max-w-2xl grid-cols-2 gap-3 sm:gap-7">
          {/* KIRI: GAMBAR PIXEL ART */}
          <motion.figure
            initial={{ x: -48, y: 24, rotateY: -22, rotate: -6, opacity: 0, scale: 0.86 }}
            animate={{ x: 0, y: 0, rotateY: 0, rotate: -1.5, opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 19 }}
            className="flex flex-col overflow-hidden rounded-2xl border-2 border-[#c4b5fd] bg-[#140e3d] shadow-[0_18px_36px_rgba(6,4,24,0.72)]"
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
            <figcaption className="border-t border-[#6f59c9]/50 bg-[#100c36] px-3 py-2 text-center text-[11px] font-extrabold tracking-wider text-[#e8bcf5] uppercase">
              Versi Pixel Art
            </figcaption>
          </motion.figure>

          {/* Lencana Perbandingan di Celah Tengah (Desktop/Tablet) */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.15, type: 'spring', stiffness: 280, damping: 20 }}
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 z-10 hidden -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#f6d365] bg-[#120e3d] px-2.5 py-1.5 font-mono-num text-[10px] font-extrabold tracking-wider text-[#fde68a] shadow-[0_8px_20px_rgba(6,4,24,0.8)] sm:flex"
          >
            PIXEL ⇄ ASLI
          </motion.div>

          {/* KANAN: FOTO ASLI UIB */}
          <motion.figure
            initial={{ x: 48, y: 24, rotateY: 22, rotate: 6, opacity: 0, scale: 0.86 }}
            animate={{ x: 0, y: 0, rotateY: 0, rotate: 1.5, opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 19, delay: 0.06 }}
            className="flex flex-col overflow-hidden rounded-2xl border-2 border-[#2dd4bf] bg-[#140e3d] shadow-[0_18px_36px_rgba(6,4,24,0.72)]"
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
            <figcaption className="border-t border-[#2dd4bf]/50 bg-[#100c36] px-3 py-2 text-center text-[11px] font-extrabold tracking-wider text-[#99f6e4] uppercase">
              Foto Asli UIB
            </figcaption>
          </motion.figure>
        </div>

        {/* Deskripsi Edukasi Kartu */}
        <motion.div
          initial={{ y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.12, duration: 0.25 }}
          className="cosmic-read-panel w-full max-w-2xl rounded-2xl p-4 text-center sm:p-5"
        >
          <p className="text-xs font-bold tracking-wider text-[#99f6e4] uppercase">
            {card.category}
          </p>
          <h2 id="match-reveal-title" className="mt-1 text-lg font-extrabold text-[#f8f7fc] sm:text-xl">
            {card.title}
          </h2>
          <p className="mt-0.5 text-xs font-semibold text-[#fde68a]">{card.subtitle}</p>
          <p className="mx-auto mt-2.5 max-w-xl text-xs leading-relaxed text-[#e8e6fa] sm:text-sm">
            {card.description}
          </p>

          <div className="mt-4">
            <OrnateButton variant="gold" size="md" onClick={onContinue}>
              {isFinalMatch ? 'LIHAT HASIL' : 'LANJUTKAN'}
            </OrnateButton>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
