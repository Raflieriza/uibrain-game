import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import type { CardItem, ThemeKey } from '../../types/game';
import { MythicBadge } from './MythicBadge';
import { OrnateBanner } from './OrnateBanner';
import { OrnateButton } from './OrnateButton';

interface MatchRevealOverlayProps {
  card: CardItem;
  isFinalMatch: boolean;
  streak?: number;
  onContinue: () => void;
}

type RevealStage = 'merge' | 'hype' | 'revealed';

const REAL_SPOTLIGHT_LABEL: Record<ThemeKey, string> = {
  DOSEN: 'PROFIL DOSEN UIB',
  FASILITAS: 'LOKASI ASLI UIB',
  ORGANISASI: 'ORGANISASI UIB',
};

const BURST_SPARKS = [
  { x: -220, y: -115, color: '#fff8c5', size: 14 },
  { x: 225, y: -110, color: '#5eead4', size: 14 },
  { x: -250, y: 18, color: '#f6d365', size: 12 },
  { x: 255, y: 22, color: '#e8bcf5', size: 12 },
  { x: -155, y: -165, color: '#ffffff', size: 16 },
  { x: 160, y: -160, color: '#fde68a', size: 16 },
  { x: -135, y: 135, color: '#5eead4', size: 12 },
  { x: 140, y: 135, color: '#f6d365', size: 12 },
  { x: 0, y: -185, color: '#fff8c5', size: 14 },
  { x: 0, y: 155, color: '#99f6e4', size: 12 },
];

export function MatchRevealOverlay({
  card,
  isFinalMatch,
  streak = 1,
  onContinue,
}: MatchRevealOverlayProps) {
  const prefersReduced = useReducedMotion();
  const [stage, setStage] = useState<RevealStage>(prefersReduced ? 'revealed' : 'merge');

  useEffect(() => {
    if (prefersReduced) {
      setStage('revealed');
      return;
    }

    setStage('merge');
    const tHype = window.setTimeout(() => setStage('hype'), 420);
    const tRevealed = window.setTimeout(() => setStage('revealed'), 1120);

    return () => {
      window.clearTimeout(tHype);
      window.clearTimeout(tRevealed);
    };
  }, [card.id, prefersReduced]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (stage !== 'revealed') {
          setStage('revealed');
        } else {
          onContinue();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, onContinue]);

  const isDosen = card.theme === 'DOSEN';
  const spotlightLabel = REAL_SPOTLIGHT_LABEL[card.theme] ?? 'FOTO ASLI UIB';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-reveal-title"
      className="px-overlay-scrim fixed inset-0 z-50 flex items-center justify-center p-6"
    >
      {/* Rotating 8-bit sunburst glow asset rendered behind matched cards */}
      <motion.img
        src="/images/ui/match-glow-rays.png"
        alt=""
        aria-hidden="true"
        width={480}
        height={480}
        draggable={false}
        animate={
          prefersReduced
            ? { opacity: 0.55, scale: 1 }
            : {
                rotate: 360,
                scale: stage === 'hype' ? 1.32 : 1.12,
                opacity: stage === 'hype' ? 0.98 : 0.72,
              }
        }
        transition={
          prefersReduced
            ? { duration: 0.2 }
            : {
                rotate: { duration: 14, repeat: Infinity, ease: 'linear' },
                scale: { duration: 0.32, ease: 'easeOut' },
                opacity: { duration: 0.25 },
              }
        }
        className="pixelated pointer-events-none fixed left-1/2 top-1/2 z-0 h-[580px] w-[580px] -translate-x-1/2 -translate-y-1/2 object-contain"
      />

      <div className="relative z-10 my-auto flex w-full max-w-4xl flex-col items-center gap-4">
        <motion.div
          initial={{ y: -8, scale: 0.96, opacity: 0 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 240, damping: 20 }}
          className="flex items-center justify-center gap-4"
        >
          <OrnateBanner variant="cosmic" size="sm" className="!m-0 !max-w-[260px]">
            <span className="text-xs text-[#fde68a]">PASANGAN COCOK!</span>
          </OrnateBanner>

          {streak >= 2 && (
            <motion.span initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}>
              <MythicBadge tone="gold">{streak}x Beruntun!</MythicBadge>
            </motion.span>
          )}
        </motion.div>

        {stage !== 'revealed' ? (
          <div className="relative flex h-[360px] w-full items-center justify-center">
            {stage === 'merge' && (
              <>
                <motion.div
                  initial={{ x: -210, scale: 0.92, opacity: 0.75 }}
                  animate={{ x: 0, scale: 1, opacity: 1 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute flex h-64 w-52 items-center justify-center border-[3px] border-[#c4b5fd] bg-[#140e3d] p-4 shadow-[6px_6px_0_#04031a]"
                >
                  <img
                    src={card.imagePixel}
                    alt=""
                    aria-hidden="true"
                    className="pixelated h-full w-full object-cover"
                  />
                </motion.div>

                <motion.div
                  initial={{ x: 210, scale: 0.92, opacity: 0.75 }}
                  animate={{ x: 0, scale: 1, opacity: 1 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute flex h-64 w-52 items-center justify-center border-[3px] border-[#5eead4] bg-[#140e3d] p-4 shadow-[6px_6px_0_#04031a]"
                >
                  <img
                    src={card.imagePixel}
                    alt=""
                    aria-hidden="true"
                    className="pixelated h-full w-full object-cover"
                  />
                </motion.div>
              </>
            )}

            {stage === 'hype' && (
              <div className="relative flex items-center justify-center">
                <motion.div
                  aria-hidden="true"
                  initial={{ scale: 0.85, opacity: 0.25 }}
                  animate={{ scale: [0.9, 1.38], opacity: [0.35, 0.95] }}
                  transition={{ duration: 0.68, ease: 'easeOut' }}
                  className="pointer-events-none absolute h-72 w-60 bg-[#fff8c5]/35 blur-2xl"
                />

                {/* Multi-axis impact vibration and swell before bursting open into dual cards. */}
                <motion.div
                  initial={{ scale: 1 }}
                  animate={{
                    x: [0, -14, 15, -18, 17, -13, 15, -16, 12, -8, 0],
                    y: [0, 9, -11, 12, -9, 10, -12, 8, -7, 4, 0],
                    scale: [1, 1.07, 1.03, 1.14, 1.09, 1.2, 1.15, 1.24, 1.32],
                  }}
                  transition={{ duration: 0.68, ease: 'easeInOut' }}
                  className="relative flex h-68 w-56 items-center justify-center overflow-hidden border-[4px] border-[#fde68a] bg-[#161046] p-3 shadow-[0_0_52px_rgba(255,250,205,0.85)]"
                >
                  <img
                    src={card.imagePixel}
                    alt=""
                    aria-hidden="true"
                    className="pixelated h-full w-full object-cover"
                  />
                  <motion.div
                    aria-hidden="true"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 0.22, 0.65, 1] }}
                    transition={{ duration: 0.66, times: [0, 0.35, 0.72, 1] }}
                    className="absolute inset-0 bg-white"
                  />
                </motion.div>
              </div>
            )}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 19 }}
            className="cosmic-read-panel px-panel-gold relative grid w-full grid-cols-[1.12fr_1fr] items-center gap-6 overflow-visible p-6"
          >
            {/* Shockwave flash and particles fire immediately when the white card splits into two */}
            {!prefersReduced && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
              >
                <motion.div
                  initial={{ scale: 0.35, opacity: 0.95 }}
                  animate={{ scale: 2.35, opacity: 0 }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                  className="h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border-[5px] border-[#fff8c5] bg-white/30"
                />
                {BURST_SPARKS.map((spark, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ x: 0, y: 0, scale: 1.4, opacity: 1 }}
                    animate={{ x: spark.x, y: spark.y, scale: 0, opacity: 0 }}
                    transition={{ duration: 0.68, ease: 'easeOut' }}
                    style={{
                      width: spark.size,
                      height: spark.size,
                      backgroundColor: spark.color,
                    }}
                    className="absolute left-0 top-0"
                  />
                ))}
              </div>
            )}

            <div className="relative grid w-full grid-cols-2 gap-4">
              <motion.figure
                initial={prefersReduced ? false : { x: 96, scale: 0.45, opacity: 0 }}
                animate={{ x: 0, scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 270, damping: 20 }}
                className="flex flex-col overflow-hidden border-[3px] border-[#c4b5fd] bg-[#140e3d] shadow-[5px_5px_0_#04031a]"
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
                <figcaption className="border-t-[3px] border-[#6f59c9] bg-[#100c36] px-2 py-1.5 text-center font-pixel-soft text-sm tracking-wider text-[#e8bcf5] uppercase">
                  Pixel Art
                </figcaption>
              </motion.figure>

              <span
                aria-hidden="true"
                className="px-9slice px-9slice-gold-dark pointer-events-none absolute left-1/2 top-[44%] z-20 inline-flex -translate-x-1/2 -translate-y-1/2 items-center px-2 py-0.5 font-mono-num text-xs font-extrabold text-[#fde68a]"
              >
                ⇄
              </span>

              <motion.figure
                initial={prefersReduced ? false : { x: -96, scale: 0.45, opacity: 0 }}
                animate={{ x: 0, scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 270, damping: 20 }}
                className={`relative flex flex-col overflow-hidden border-[4px] bg-[#140e3d] ${
                  isDosen
                    ? 'border-[#f6d365] shadow-[0_0_28px_rgba(246,211,101,0.52),5px_5px_0_#241304]'
                    : 'border-[#2dd4bf] shadow-[0_0_24px_rgba(45,212,191,0.38),5px_5px_0_#05352f]'
                }`}
              >
                <div className="relative aspect-square w-full overflow-hidden bg-[#0e092b]">
                  <motion.img
                    initial={prefersReduced ? false : { scale: 1.16, filter: 'brightness(1.85)' }}
                    animate={{ scale: 1, filter: 'brightness(1)' }}
                    transition={{ duration: 0.42, ease: 'easeOut' }}
                    src={card.imageReal}
                    alt={`${card.title} foto asli kampus UIB`}
                    width={400}
                    height={400}
                    className="h-full w-full object-cover object-top"
                  />

                  {/* Diagonal celebratory sheen sweep across the real photo on impact reveal */}
                  {!prefersReduced && (
                    <motion.div
                      aria-hidden="true"
                      initial={{ x: '-140%', opacity: 0.85 }}
                      animate={{ x: '220%', opacity: 0 }}
                      transition={{ duration: 0.78, delay: 0.14, ease: 'easeOut' }}
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/75 to-transparent"
                    />
                  )}

                  <span
                    className={`absolute left-2 top-2 inline-flex items-center gap-1 border-[2px] px-2 py-0.5 font-pixel text-[8px] uppercase shadow-[2px_2px_0_#04031a] ${
                      isDosen
                        ? 'border-[#fff8c5] bg-[#f6d365] text-[#241304]'
                        : 'border-[#99f6e4] bg-[#0f3f3c] text-[#99f6e4]'
                    }`}
                  >
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                    ASLI UIB
                  </span>
                </div>
                <figcaption
                  className={`border-t-[3px] bg-[#100c36] px-2 py-1.5 text-center font-pixel-soft text-sm tracking-wider uppercase ${
                    isDosen
                      ? 'border-[#f6d365] text-[#fde68a]'
                      : 'border-[#2dd4bf]/70 text-[#99f6e4]'
                  }`}
                >
                  {spotlightLabel}
                </figcaption>
              </motion.figure>
            </div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.08 }}
              className="flex flex-col items-start text-left"
            >
              <MythicBadge tone={isDosen ? 'gold' : 'cyan'}>
                <span className="uppercase">{card.category}</span>
              </MythicBadge>

              <h2
                id="match-reveal-title"
                className="mt-2.5 font-display text-base leading-relaxed text-[#f8f7fc]"
              >
                {card.title}
              </h2>

              <p className="mt-1 font-pixel-soft text-lg text-[#fde68a]">{card.subtitle}</p>

              <p className="mt-2 font-body text-sm leading-relaxed text-[#e8e6fa]">
                {card.description}
              </p>

              <div className="mt-4 flex w-full justify-start">
                <OrnateButton variant="green" size="md" onClick={onContinue}>
                  {isFinalMatch ? 'LIHAT HASIL' : 'LANJUTKAN'}
                </OrnateButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
