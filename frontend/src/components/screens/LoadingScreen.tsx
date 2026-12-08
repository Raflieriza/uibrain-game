/**
 * Screen 2 - Loading UIBrain (tampilan baru + logika progress yang sama).
 */
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import UIBrainLoading from './UIBrainLoading';

interface LoadingScreenProps {
  onComplete: () => void;
}

const MASCOT_SRC = '/images/ui/mascot-loop-test.png';
const BACKGROUND_SRC = '/images/ui/loading-temple-background.jpg';
const BACKGROUND_PORTRAIT_SRC = '/images/ui/loading-temple-background-portrait.jpg';
const PLATFORM_SRC = '/images/ui/loading-platform.png';

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const durationMs = 1200;
    let rafId = 0;
    let intervalId = 0;
    let doneTimeout = 0;
    let finished = false;

    const update = (now: number) => {
      if (finished) return;
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased * 100);

      if (t >= 1) {
        finished = true;
        window.cancelAnimationFrame(rafId);
        window.clearInterval(intervalId);
        doneTimeout = window.setTimeout(onComplete, 180);
      }
    };

    const rafLoop = (now: number) => {
      update(now);
      if (!finished) rafId = window.requestAnimationFrame(rafLoop);
    };

    // rAF untuk frame halus; interval sebagai cadangan saat tab hidden (rAF di-throttle)
    rafId = window.requestAnimationFrame(rafLoop);
    intervalId = window.setInterval(() => update(performance.now()), 50);

    return () => {
      finished = true;
      window.cancelAnimationFrame(rafId);
      window.clearInterval(intervalId);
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
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28 }}
      className="min-h-screen w-full"
    >
      <UIBrainLoading
        progress={progress}
        status={statusText}
        mascotSrc={MASCOT_SRC}
        backgroundSrc={BACKGROUND_SRC}
        backgroundPortraitSrc={BACKGROUND_PORTRAIT_SRC}
        platformSrc={PLATFORM_SRC}
      />
    </motion.div>
  );
}
