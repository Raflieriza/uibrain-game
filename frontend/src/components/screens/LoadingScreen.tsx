import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { SHADCN_FALLBACK_BG, SHADCN_GRADIENT_COLORS } from '../cosmic/CosmicBackground';
import { UIBrainEmblem } from '../cosmic/UIBrainEmblem';
import { Gradient } from '../ui/gradient';

interface LoadingScreenProps {
  onComplete: () => void;
}

const TOTAL_SEGMENTS = 12;

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const shouldReduceMotion = useReducedMotion();
  const [progress, setProgress] = useState(shouldReduceMotion ? 100 : 0);

  useEffect(() => {
    // Warm up the next screen chunks & hero assets in parallel with the loading bar.
    import('./SelectModeScreen');
    import('./DifficultyScreen');
    [
      '/images/ui/window-lecturers.png',
      '/images/ui/window-locations.png',
      '/images/ui/window-clubs.png',
      '/images/ui/match-glow-rays.png',
      '/images/ui/difficulty-characters.png',
    ].forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    if (shouldReduceMotion) {
      const quickTimer = window.setTimeout(onComplete, 250);
      return () => window.clearTimeout(quickTimer);
    }

    const start = performance.now();
    const durationMs = 1850;
    let rafId = 0;
    let fallbackId = 0;
    let doneTimeout = 0;
    let finished = false;

    const update = (now: number) => {
      if (finished) return;
      const t = Math.min(1, (now - start) / durationMs);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      setProgress(eased * 100);

      if (t >= 1) {
        finished = true;
        window.cancelAnimationFrame(rafId);
        window.clearInterval(fallbackId);
        doneTimeout = window.setTimeout(onComplete, 240);
      }
    };

    const rafLoop = (now: number) => {
      update(now);
      if (!finished) rafId = window.requestAnimationFrame(rafLoop);
    };

    rafId = window.requestAnimationFrame(rafLoop);
    fallbackId = window.setInterval(() => update(performance.now()), 50);

    return () => {
      finished = true;
      window.cancelAnimationFrame(rafId);
      window.clearInterval(fallbackId);
      window.clearTimeout(doneTimeout);
    };
  }, [onComplete, shouldReduceMotion]);

  const pct = Math.max(0, Math.min(100, progress));
  const litSegments = Math.min(TOTAL_SEGMENTS, Math.round((pct / 100) * TOTAL_SEGMENTS));

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      aria-label="Loading UIBrain"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#040864] px-6 py-8"
    >
      <Gradient
        colors={SHADCN_GRADIENT_COLORS}
        angle={135}
        scale={1.85}
        warp={1.55}
        detail={0.75}
        flow={0.75}
        speed={0.85}
        softness={1}
        contrast={1.15}
        intensity={2}
        grain={0.07}
        quality={0.75}
        fallback={SHADCN_FALLBACK_BG}
        className="pointer-events-none absolute inset-0 bg-[#11188a] dark:bg-[#11188a]"
      />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#050842]/10" />

      <div className="relative z-10 flex w-full max-w-xl flex-col items-center">
        <UIBrainEmblem size="2xl" className="mb-5" />

        <p
          className="mb-4 font-pixel text-base tracking-[0.2em] text-white drop-shadow-[0_3px_0_#090722]"
          role="status"
          aria-live="polite"
        >
          LOADING...
        </p>

        <div
          role="progressbar"
          aria-label="Loading UIBrain"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pct)}
          className="relative aspect-[720/66] w-[460px] select-none drop-shadow-[0_4px_0_rgba(4,3,26,0.45)]"
        >
          {/* Interior track clipped cleanly inside the thin rounded pixel capsule shell */}
          <div className="absolute bottom-[16%] left-[2.8%] right-[2.8%] top-[16%] grid grid-cols-12 gap-1 overflow-hidden rounded-full bg-[#13194e]/95 p-1">
            {Array.from({ length: TOTAL_SEGMENTS }).map((_, idx) => {
              const isLit = idx < litSegments;
              const isReaching = idx === litSegments && litSegments < TOTAL_SEGMENTS;
              const isHead = idx === Math.max(0, litSegments - 1) && litSegments > 0;

              return (
                <div
                  key={idx}
                  className="relative h-full w-full overflow-hidden transition-all duration-100"
                  style={{
                    borderTopLeftRadius: idx === 0 ? '9999px' : '2px',
                    borderBottomLeftRadius: idx === 0 ? '9999px' : '2px',
                    borderTopRightRadius: idx === TOTAL_SEGMENTS - 1 ? '9999px' : '2px',
                    borderBottomRightRadius: idx === TOTAL_SEGMENTS - 1 ? '9999px' : '2px',
                    backgroundColor: isLit ? '#7ee0d2' : isReaching ? '#2b3678' : '#1b2259',
                    boxShadow: isLit
                      ? 'inset 0 2px 0 #c8fbf3, inset 0 -2px 0 #49aa9f'
                      : 'inset 0 1px 0 rgba(255,255,255,0.08)',
                  }}
                >
                  {isHead && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 animate-pulse bg-white/45"
                    />
                  )}
                </div>
              );
            })}
          </div>

          <img
            src="/images/ui/loading-bar-shell.png"
            alt=""
            aria-hidden="true"
            width={720}
            height={66}
            draggable={false}
            className="pixelated pointer-events-none relative z-20 h-full w-full object-fill"
          />
        </div>
      </div>
    </motion.section>
  );
}
