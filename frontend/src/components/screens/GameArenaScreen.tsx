import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  DIFFICULTY_OPTIONS,
  MODE_OPTIONS,
  estimateScore,
  formatDuration,
  type AudioSettings,
  type CardItem,
  type DeckCard,
  type DifficultyKey,
  type GameResult,
  type ThemeKey,
} from '../../types/game';
import {
  playCardFlip,
  playCardMatch,
  playCardMismatch,
  playClick,
  playTimeUp,
  playVictory,
} from '../../utils/sound';
import { CosmicProgressBar } from '../cosmic/CosmicProgressBar';
import { MatchRevealOverlay } from '../cosmic/MatchRevealOverlay';
import { MemoryCard } from '../cosmic/MemoryCard';
import { MythicBadge } from '../cosmic/MythicBadge';
import { OrnateBanner } from '../cosmic/OrnateBanner';
import { OrnateButton } from '../cosmic/OrnateButton';
import { SettingsPanel } from '../cosmic/SettingsPanel';

interface GameArenaScreenProps {
  cards: CardItem[];
  theme: ThemeKey;
  difficulty: DifficultyKey;
  audio: AudioSettings;
  skipMatchReveal: boolean;
  onToggleMute: () => void;
  onUpdateAudio: (next: AudioSettings) => void;
  onToggleSkipReveal: () => void;
  onGoHome: () => void;
  onWin: (result: GameResult) => void;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDeck(allCards: CardItem[], theme: ThemeKey, pairs: number): DeckCard[] {
  const pool = allCards.filter((c) => c.theme === theme);
  const customFrontPool = pool.filter((c) => Boolean(c.imageCard));
  const sourcePool =
    theme === 'LECTURER' && customFrontPool.length >= pairs ? customFrontPool : pool;
  const chosen = shuffleArray(sourcePool).slice(0, pairs);
  const doubled: DeckCard[] = [];

  chosen.forEach((card) => {
    doubled.push({ ...card, pairKey: card.id, uid: `${card.id}-a` });
    doubled.push({ ...card, pairKey: card.id, uid: `${card.id}-b` });
  });

  return shuffleArray(doubled);
}

export function GameArenaScreen({
  cards,
  theme,
  difficulty,
  audio,
  skipMatchReveal,
  onToggleMute,
  onUpdateAudio,
  onToggleSkipReveal,
  onGoHome,
  onWin,
}: GameArenaScreenProps) {
  const diffMeta = DIFFICULTY_OPTIONS[difficulty];
  const modeMeta = MODE_OPTIONS.find((m) => m.key === theme) ?? MODE_OPTIONS[0];

  const [roundId, setRoundId] = useState(1);
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [mismatchedUids, setMismatchedUids] = useState<string[]>([]);
  const [matchedPairKeys, setMatchedPairKeys] = useState<number[]>([]);
  const [streak, setStreak] = useState(0);
  const [isChecking, setIsChecking] = useState(false);
  const [moves, setMoves] = useState(0);
  const [timeLeft, setTimeLeft] = useState(diffMeta.timeLimitSec);
  const [paused, setPaused] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [timeUp, setTimeUp] = useState(false);

  const [revealedMatchCard, setRevealedMatchCard] = useState<CardItem | null>(null);
  const [pendingWinResult, setPendingWinResult] = useState<GameResult | null>(null);
  const [winPopupResult, setWinPopupResult] = useState<GameResult | null>(null);

  const mismatchTimerRef = useRef<number | null>(null);
  const seamlessWinTimerRef = useRef<number | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const deck = useMemo(
    () => buildDeck(cards, theme, diffMeta.pairs),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cards, theme, diffMeta.pairs, roundId]
  );

  useEffect(() => {
    return () => {
      if (mismatchTimerRef.current) window.clearTimeout(mismatchTimerRef.current);
      if (seamlessWinTimerRef.current) window.clearTimeout(seamlessWinTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (inInput || revealedMatchCard) return;

      if (e.key === 'Escape' && showSettings) {
        setShowSettings(false);
        return;
      }

      if (e.key === 'Escape' && paused && !timeUp) {
        setPaused(false);
        return;
      }

      if (e.key.toLowerCase() === 'p' && !timeUp && !showSettings) {
        e.preventDefault();
        playClick();
        setPaused((prev) => !prev);
        return;
      }

      if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        onToggleMute();
        return;
      }

      if (!paused && !showSettings && !timeUp && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        const container = gridRef.current;
        if (!container) return;
        const buttons = Array.from(container.querySelectorAll<HTMLButtonElement>('button'));
        const currentIdx = buttons.findIndex((btn) => btn === document.activeElement);
        if (currentIdx === -1) return;

        const cols = diffMeta.cols;

        let nextIdx = currentIdx;
        if (e.key === 'ArrowRight') nextIdx = Math.min(buttons.length - 1, currentIdx + 1);
        if (e.key === 'ArrowLeft') nextIdx = Math.max(0, currentIdx - 1);
        if (e.key === 'ArrowDown') nextIdx = Math.min(buttons.length - 1, currentIdx + cols);
        if (e.key === 'ArrowUp') nextIdx = Math.max(0, currentIdx - cols);

        if (nextIdx !== currentIdx) {
          e.preventDefault();
          buttons[nextIdx]?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paused, showSettings, timeUp, revealedMatchCard, onToggleMute, difficulty, diffMeta.cols]);

  const allMatched = deck.length > 0 && matchedPairKeys.length === diffMeta.pairs;

  // Pause timer whenever paused, adjusting settings, resolving mismatch, or viewing a match reveal.
  const isTimerPaused =
    paused ||
    showSettings ||
    timeUp ||
    allMatched ||
    isChecking ||
    Boolean(revealedMatchCard) ||
    deck.length === 0;

  useEffect(() => {
    if (isTimerPaused) return;

    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setTimeUp(true);
          playTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isTimerPaused]);

  const handleRestart = useCallback(() => {
    if (mismatchTimerRef.current) window.clearTimeout(mismatchTimerRef.current);
    if (seamlessWinTimerRef.current) window.clearTimeout(seamlessWinTimerRef.current);
    playClick();
    setFlippedUids([]);
    setMismatchedUids([]);
    setMatchedPairKeys([]);
    setStreak(0);
    setIsChecking(false);
    setMoves(0);
    setTimeLeft(diffMeta.timeLimitSec);
    setPaused(false);
    setShowSettings(false);
    setTimeUp(false);
    setRevealedMatchCard(null);
    setPendingWinResult(null);
    setWinPopupResult(null);
    setRoundId((prev) => prev + 1);
  }, [diffMeta.timeLimitSec]);

  const handleDismissMatchReveal = useCallback(() => {
    setRevealedMatchCard(null);
    if (pendingWinResult) {
      const result = pendingWinResult;
      setPendingWinResult(null);
      playVictory();
      setWinPopupResult(result);
    }
  }, [pendingWinResult]);

  const handleFlipCard = useCallback(
    (card: DeckCard) => {
      if (paused || showSettings || timeUp || isChecking || allMatched || revealedMatchCard) return;
      if (flippedUids.includes(card.uid) || matchedPairKeys.includes(card.pairKey)) return;

      playCardFlip();
      const nextFlipped = [...flippedUids, card.uid];
      setFlippedUids(nextFlipped);

      if (nextFlipped.length < 2) return;

      setIsChecking(true);
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      const firstCard = deck.find((item) => item.uid === nextFlipped[0]);
      if (!firstCard) {
        setFlippedUids([]);
        setIsChecking(false);
        return;
      }

      if (firstCard.pairKey === card.pairKey) {
        const nextMatched = [...matchedPairKeys, card.pairKey];
        const nextStreak = streak + 1;
        setMatchedPairKeys(nextMatched);
        setStreak(nextStreak);
        setFlippedUids([]);
        setMismatchedUids([]);
        setIsChecking(false);
        playCardMatch();

        const isWin = nextMatched.length === diffMeta.pairs;
        const winResult: GameResult | null = isWin
          ? {
              theme,
              difficulty,
              moves: nextMoves,
              elapsedSeconds: Math.max(1, diffMeta.timeLimitSec - timeLeft),
              estimatedScore: estimateScore(
                nextMoves,
                Math.max(1, diffMeta.timeLimitSec - timeLeft),
                difficulty
              ),
              unlockedIds: nextMatched,
            }
          : null;

        if (skipMatchReveal) {
          if (winResult) {
            seamlessWinTimerRef.current = window.setTimeout(() => {
              playVictory();
              setWinPopupResult(winResult);
            }, 280);
          }
          return;
        }

        setRevealedMatchCard(card);
        if (winResult) {
          setPendingWinResult(winResult);
        }
      } else {
        // Mismatch lingers for 800ms so the player can memorize card positions before flip-back.
        setStreak(0);
        setMismatchedUids(nextFlipped);
        mismatchTimerRef.current = window.setTimeout(() => {
          playCardMismatch();
          setFlippedUids([]);
          setMismatchedUids([]);
          setIsChecking(false);
        }, 800);
      }
    },
    [
      paused,
      showSettings,
      timeUp,
      isChecking,
      allMatched,
      revealedMatchCard,
      flippedUids,
      matchedPairKeys,
      streak,
      moves,
      deck,
      diffMeta.pairs,
      diffMeta.timeLimitSec,
      timeLeft,
      difficulty,
      theme,
      skipMatchReveal,
      onWin,
    ]
  );

  const timePct = Math.max(0, Math.min(100, (timeLeft / diffMeta.timeLimitSec) * 100));

  const gridLayoutClass =
    difficulty === 'EASY'
      ? 'grid-cols-3 max-w-[min(860px,82vh)]'
      : difficulty === 'MEDIUM'
        ? 'grid-cols-4 max-w-[min(980px,78vh)]'
        : 'grid-cols-4 max-w-[min(840px,75vh)]';

  const cardAspectClass =
    difficulty === 'HARD' ? 'aspect-[4/3.1]' : 'aspect-[3/3.35]';

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="relative mx-auto flex h-[100dvh] w-full max-w-[1760px] flex-col items-center justify-between overflow-hidden px-16 py-5"
    >
      <h1 className="sr-only">UIBrain Game Arena</h1>

      <header className="grid w-full grid-cols-[minmax(320px,1fr)_minmax(440px,640px)_minmax(240px,1fr)] items-center gap-6">
        <div className="justify-self-start">
          <div className="inline-flex items-stretch overflow-hidden border-[3px] border-[#b8c6fa]/85 bg-[#100d38]/95 shadow-[4px_4px_0_#04031a]">
            <div className="border-r-2 border-white/15 px-4 py-2">
              <span className="block font-body text-[10px] font-bold tracking-wider text-[#b5cff9] uppercase">
                Mode
              </span>
              <span className="font-pixel-soft text-lg font-bold text-[#7ee0d2]">
                {modeMeta.shortTitle} · {diffMeta.label}
              </span>
            </div>
            <div className="border-r-2 border-white/15 px-4 py-2 text-center">
              <span className="block font-body text-[10px] font-bold tracking-wider text-[#b5cff9] uppercase">
                Pairs
              </span>
              <span className="font-mono-num text-lg font-extrabold text-[#f8f7fc]">
                {matchedPairKeys.length}/{diffMeta.pairs}
              </span>
            </div>
            <div className="px-4 py-2 text-center">
              <span className="block font-body text-[10px] font-bold tracking-wider text-[#b5cff9] uppercase">
                Moves
              </span>
              <span className="font-mono-num text-lg font-extrabold text-[#f8f7fc]">
                {moves}
              </span>
            </div>
          </div>
        </div>

        <div className="w-full">
          <CosmicProgressBar
            percent={timePct}
            mode="linear"
            urgent={timeLeft <= 12}
            paused={isTimerPaused}
            centerLabel={formatDuration(timeLeft)}
            role="timer"
            ariaLabel={`Time remaining ${formatDuration(timeLeft)}`}
          />
        </div>

        <div className="flex items-center justify-end gap-3 justify-self-end">
          <AnimatePresence>
            {streak >= 2 && (
              <motion.span
                key={streak}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              >
                <MythicBadge tone="gold">{streak}x Streak!</MythicBadge>
              </motion.span>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={() => {
              playClick();
              setPaused(true);
            }}
            aria-label="Pause game (P)"
            className="px-9slice px-9slice-blue font-arcade inline-flex min-h-[44px] items-center gap-2 px-5 py-1.5 text-[24px] uppercase tracking-[0.08em] text-[#25326b] [text-shadow:0_2px_0_rgba(221,229,255,0.62)]"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" width={18} height={18} fill="currentColor">
              <rect x="6" y="5" width="4" height="14" />
              <rect x="14" y="5" width="4" height="14" />
            </svg>
            PAUSE
          </button>
        </div>
      </header>

      <div className="flex w-full flex-1 items-center justify-center py-2">
        {deck.length === 0 ? (
          <div className="cosmic-read-panel max-w-md p-6 text-center">
            <p className="font-body text-sm font-bold text-[#f8f7fc]">
              No cards available for {modeMeta.title} yet.
            </p>
            <div className="mt-4">
              <OrnateButton variant="ice" size="sm" onClick={onGoHome}>
                Menu
              </OrnateButton>
            </div>
          </div>
        ) : (
          <div
            ref={gridRef}
            key={roundId}
            className={`grid w-full gap-3 ${gridLayoutClass}`}
          >
            {deck.map((card, index) => (
              <div key={card.uid} className={cardAspectClass}>
                <MemoryCard
                  card={card}
                  index={index}
                  isFlipped={flippedUids.includes(card.uid)}
                  isMatched={matchedPairKeys.includes(card.pairKey)}
                  isMismatched={mismatchedUids.includes(card.uid)}
                  isCompact={difficulty === 'HARD'}
                  onFlip={handleFlipCard}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {revealedMatchCard && (
          <MatchRevealOverlay
            card={revealedMatchCard}
            isFinalMatch={Boolean(pendingWinResult)}
            streak={streak}
            onContinue={handleDismissMatchReveal}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {paused && !timeUp && !revealedMatchCard && !winPopupResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="arena-dialog-title"
            className="px-overlay-scrim fixed inset-0 z-40 flex items-center justify-center overflow-y-auto p-5"
          >
            <motion.div
              initial={{ scale: 0.94, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 10 }}
              className="cosmic-read-panel w-full max-w-sm p-6 text-center"
            >
              <h2 id="arena-dialog-title" className="font-display text-base text-[#7ee0d2]">
                GAME PAUSED
              </h2>
              <p className="mt-2 font-body text-sm text-[#e8e6fa]">
                Press Resume or Escape to get back into the game.
              </p>

              <div className="mt-6 flex flex-col items-center gap-3">
                <OrnateButton
                  variant="ice"
                  size="md"
                  onClick={() => setPaused(false)}
                  className="w-full"
                >
                  RESUME
                </OrnateButton>

                <OrnateButton variant="blue" size="md" onClick={handleRestart} className="w-full">
                  RESTART LEVEL
                </OrnateButton>

                <OrnateButton
                  variant="lavender"
                  size="md"
                  onClick={() => {
                    setPaused(false);
                    setShowSettings(true);
                  }}
                  className="w-full"
                >
                  OPTIONS
                </OrnateButton>

                <OrnateButton variant="rose" size="md" onClick={onGoHome} className="w-full">
                  MAIN MENU
                </OrnateButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen dark + blurred TIME'S UP overlay with split artwork framing center typography */}
      <AnimatePresence>
        {timeUp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="arena-gameover-title"
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#06041a]/82 p-8 backdrop-blur-md"
          >
            <motion.img
              src="/images/ui/game-over-witch.png"
              alt=""
              aria-hidden="true"
              initial={{ opacity: 0, x: -40, y: -15 }}
              animate={{ opacity: 1, x: 0, y: [0, -8, 0] }}
              transition={{
                opacity: { duration: 0.35 },
                x: { type: 'spring', stiffness: 180, damping: 20 },
                y: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
              }}
              draggable={false}
              className="pixelated pointer-events-none absolute left-[4%] top-[8%] h-[36vh] w-auto select-none object-contain drop-shadow-[0_12px_28px_rgba(4,3,26,0.75)]"
            />
            <motion.img
              src="/images/ui/game-over-demon.png"
              alt=""
              aria-hidden="true"
              initial={{ opacity: 0, x: -40, y: 15 }}
              animate={{ opacity: 1, x: 0, y: [0, 7, 0] }}
              transition={{
                opacity: { duration: 0.35 },
                x: { type: 'spring', stiffness: 180, damping: 20 },
                y: { duration: 4.1, repeat: Infinity, ease: 'easeInOut' },
              }}
              draggable={false}
              className="pixelated pointer-events-none absolute bottom-[6%] left-[5%] h-[39vh] w-auto select-none object-contain drop-shadow-[0_12px_28px_rgba(4,3,26,0.75)]"
            />
            <motion.img
              src="/images/ui/game-over-elf.png"
              alt=""
              aria-hidden="true"
              initial={{ opacity: 0, x: 40, scale: 0.92 }}
              animate={{ opacity: 1, x: 0, y: [0, -10, 0], scale: 1 }}
              transition={{
                opacity: { duration: 0.35 },
                x: { type: 'spring', stiffness: 180, damping: 20 },
                y: { duration: 3.8, repeat: Infinity, ease: 'easeInOut' },
              }}
              draggable={false}
              className="pixelated pointer-events-none absolute right-[4%] top-1/2 h-[48vh] w-auto -translate-y-1/2 select-none object-contain drop-shadow-[0_12px_28px_rgba(4,3,26,0.75)]"
            />

            <motion.div
              initial={{ scale: 0.9, y: 14, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 20 }}
              className="relative z-10 flex max-w-xl flex-col items-center text-center"
            >
              <h2
                id="arena-gameover-title"
                className="font-arcade text-[96px] uppercase leading-none tracking-[0.08em] text-[#fda4af]"
                style={{
                  textShadow:
                    '0 6px 0 #2b0714, 0 -3px 0 #2b0714, -3px 0 0 #2b0714, 3px 0 0 #2b0714, 0 12px 32px rgba(251,113,133,0.45)',
                }}
              >
                TIME&apos;S UP!
              </h2>

              <p className="mt-4 rounded-sm border-2 border-[#fda4af]/60 bg-[#180b29]/90 px-5 py-2 font-body text-lg font-extrabold text-[#ffe4e8] shadow-[4px_4px_0_#04031a]">
                You matched {matchedPairKeys.length} out of {diffMeta.pairs} pairs. Try again!
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <OrnateButton variant="blue" size="lg" onClick={handleRestart}>
                  RESTART LEVEL
                </OrnateButton>
                <OrnateButton variant="rose" size="lg" onClick={onGoHome}>
                  MAIN MENU
                </OrnateButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen dark + blurred YOU WIN popup framing center typography with split artwork */}
      <AnimatePresence>
        {winPopupResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="arena-win-popup-title"
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#06041a]/82 p-8 backdrop-blur-md"
          >
            <motion.img
              src="/images/ui/you-win-left.png"
              alt=""
              aria-hidden="true"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0, y: [0, -8, 0] }}
              transition={{
                opacity: { duration: 0.3 },
                x: { type: 'spring', stiffness: 180, damping: 20 },
                y: { duration: 3.8, repeat: Infinity, ease: 'easeInOut' },
              }}
              draggable={false}
              className="pixelated pointer-events-none absolute left-[2%] top-1/2 h-[72vh] max-h-[660px] w-auto -translate-y-1/2 select-none object-contain drop-shadow-[0_14px_30px_rgba(4,3,26,0.72)]"
            />
            <motion.img
              src="/images/ui/you-win-right.png"
              alt=""
              aria-hidden="true"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0, y: [0, 8, 0] }}
              transition={{
                opacity: { duration: 0.3 },
                x: { type: 'spring', stiffness: 180, damping: 20 },
                y: { duration: 4.0, repeat: Infinity, ease: 'easeInOut' },
              }}
              draggable={false}
              className="pixelated pointer-events-none absolute right-[2%] top-1/2 h-[72vh] max-h-[660px] w-auto -translate-y-1/2 select-none object-contain drop-shadow-[0_14px_30px_rgba(4,3,26,0.72)]"
            />

            <motion.div
              initial={{ scale: 0.88, y: 16, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 230, damping: 18 }}
              className="relative z-10 flex max-w-lg flex-col items-center text-center"
            >
              <MythicBadge tone="cyan">
                <span className="uppercase">
                  {modeMeta.shortTitle} · {diffMeta.label} {diffMeta.gridLabel}
                </span>
              </MythicBadge>

              <h2
                id="arena-win-popup-title"
                className="mt-4 font-arcade text-[104px] uppercase leading-none tracking-[0.08em] text-[#7ee0d2]"
                style={{
                  textShadow:
                    '0 6px 0 #0a2e2c, 0 -3px 0 #0a2e2c, -3px 0 0 #0a2e2c, 3px 0 0 #0a2e2c, 0 14px 36px rgba(126,224,210,0.48)',
                }}
              >
                YOU WIN!
              </h2>

              <p className="mt-4 rounded-sm border-2 border-[#7ee0d2]/70 bg-[#0b252e]/90 px-5 py-2 font-mono-num text-base font-extrabold text-[#c8fbf3] shadow-[4px_4px_0_#04031a]">
                {formatDuration(winPopupResult.elapsedSeconds)} · {winPopupResult.moves} moves ·{' '}
                {winPopupResult.estimatedScore} PTS
              </p>

              <div className="mt-8">
                <OrnateButton
                  variant="ice"
                  size="lg"
                  onClick={() => {
                    const finished = winPopupResult;
                    setWinPopupResult(null);
                    onWin(finished);
                  }}
                >
                  CONTINUE
                </OrnateButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {createPortal(
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSettings(false)}
              role="dialog"
              aria-modal="true"
              aria-labelledby="arena-settings-title"
              className="px-overlay-scrim fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto p-5"
            >
              <motion.div
                initial={{ scale: 0.94, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 8 }}
                transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                onClick={(e) => e.stopPropagation()}
                className="cosmic-read-panel px-panel-cyan w-full max-w-xl p-6"
              >
                <OrnateBanner variant="ice" size="sm" className="-mt-2 mb-4">
                  <h2 id="arena-settings-title" className="text-xs text-[#1d4f4c]">
                    SETTINGS (TIMER PAUSED)
                  </h2>
                </OrnateBanner>

                <SettingsPanel
                  audio={audio}
                  skipMatchReveal={skipMatchReveal}
                  onUpdateAudio={onUpdateAudio}
                  onToggleSkipReveal={onToggleSkipReveal}
                />

                <div className="mt-6 flex justify-center">
                  <OrnateButton
                    variant="ice"
                    size="md"
                    onClick={() => setShowSettings(false)}
                  >
                    RESUME GAME
                  </OrnateButton>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </motion.section>
  );
}
