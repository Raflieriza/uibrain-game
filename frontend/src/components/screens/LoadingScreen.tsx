/**
 * Screen 2 - Loading Screen (Referensi Figma Frame 8).
 * Maskot otak UIBrain di tengah dengan progres 60fps mulus dan tahapan status singkat.
 */
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CosmicProgressBar } from '../cosmic/CosmicProgressBar';
import { UIBrainLogo } from '../cosmic/UIBrainLogo';

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const durationMs = 1200;
    let rafId = 0;
    let doneTimeout = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased * 100);

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        doneTimeout = window.setTimeout(onComplete, 180);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(doneTimeout);
    };
  }, [onComplete]);

  const statusText =
    progress < 45
      ? 'Menyiapkan kartu kampus UIB...'
      : progress < 88
        ? 'Menata konstelasi permainan...'
        : 'Siap dimainkan!';

  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="flex min-h-screen w-full flex-col items-center justify-center px-6 py-10"
    >
      <h1 className="sr-only">Memuat Permainan UIBrain</h1>

      <motion.div
        initial={{ scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 18 }}
      >
        <UIBrainLogo size="lg" priority />
      </motion.div>

      <div className="mt-10 w-full max-w-md space-y-3 text-center">
        <CosmicProgressBar
          percent={progress}
          mode="smooth"
          ariaLabel="Memuat arena permainan"
        />

        <div className="flex items-center justify-between px-2 text-xs font-bold text-[#f8f7fc] drop-shadow-[0_1px_4px_rgba(8,10,45,0.9)]">
          <span>{statusText}</span>
          <span className="font-mono-num text-[#99f6e4]">{Math.round(progress)}%</span>
        </div>
      </div>
    </motion.section>
  );
}
