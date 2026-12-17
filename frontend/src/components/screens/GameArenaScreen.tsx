import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  DIFFICULTY_OPTIONS,
  MODE_BY_KEY,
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
import { GameBadge } from '../game/GameBadge';
import { GameButton } from '../game/GameButton';
import { MatchRevealModal } from '../game/MatchRevealModal';
import { MemoryCard } from '../game/MemoryCard';
import { RibbonBanner } from '../game/RibbonBanner';
import { SettingsPanel } from '../game/SettingsPanel';
import { TimerBar } from '../game/TimerBar';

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
  const modeMeta = MODE_BY_KEY[theme];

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

  const overlayOpen =
    paused || showSettings || Boolean(revealedMatchCard) || timeUp || Boolean(winPopupResult);

  useEffect(() => {
    if (!overlayOpen) return;
    document.body.classList.add('px-modal-open');
    return () => {
      document.body.classList.remove('px-modal-open');
    };
  }, [overlayOpen]);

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
    ]
  );

  const timePct = Math.max(0, Math.min(100, (timeLeft / diffMeta.timeLimitSec) * 100));

  const gridLayoutClass =
    difficulty === 'EASY'
      ? 'grid-cols-3 w-full max-w-[min(820px,70vh)] max-md:max-w-none'
      : difficulty === 'MEDIUM'
        ? 'grid-cols-4 max-md:grid-cols-3 w-full max-w-[min(920px,68vh)] max-md:max-w-none'
        : 'grid-cols-4 w-full max-w-[min(780px,64vh)] max-md:max-w-none';

  const cardAspectClass = 'aspect-[3/4]';

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="relative mx-auto flex h-[100dvh] h-[100svh] w-full max-w-[1760px] flex-col items-center justify-between overflow-x-clip overflow-y-auto px-4 py-3 lg:overflow-hidden lg:px-16 lg:py-5"
    >
      <h1 className="sr-only">UIBrain Game Arena</h1>

      <header className="grid w-full grid-cols-1 items-center gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(280px,640px)_minmax(0,1fr)] lg:gap-6">
        <div className="flex w-full items-center justify-between gap-3 lg:justify-self-start">
          <div className="inline-flex min-w-0 flex-1 items-stretch overflow-hidden border-[3px] border-[#b8c6fa]/85 bg-[#100d38]/95 shadow-[4px_4px_0_#04031a] lg:flex-none">
            <div className="min-w-0 border-r-2 border-white/15 px-2.5 py-2 sm:px-4">
              <span className="block font-body text-[10px] font-bold tracking-wider text-[#b5cff9] uppercase">
                Mode
              </span>
              <span className="block truncate font-pixel-soft text-base font-bold text-[#7ee0d2] sm:text-lg">
                {modeMeta.title} · {diffMeta.label}
              </span>
            </div>
            <div className="border-r-2 border-white/15 px-2.5 py-2 text-center sm:px-4">
              <span className="block font-body text-[10px] font-bold tracking-wider text-[#b5cff9] uppercase">
                Pairs
              </span>
              <span className="font-mono-num text-base font-extrabold text-[#f8f7fc] sm:text-lg">
                {matchedPairKeys.length}/{diffMeta.pairs}
              </span>
            </div>
            <div className="px-2.5 py-2 text-center sm:px-4">
              <span className="block font-body text-[10px] font-bold tracking-wider text-[#b5cff9] uppercase">
                Moves
              </span>
              <span className="font-mono-num text-base font-extrabold text-[#f8f7fc] sm:text-lg">
                {moves}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playClick();
              setPaused(true);
            }}
            aria-label="Pause game (P)"
            className="px-bevel px-bevel-blue font-arcade inline-flex min-h-[44px] shrink-0 items-center gap-2 px-4 py-1.5 text-[22px] uppercase tracking-[0.08em] text-[#25326b] lg:hidden [text-shadow:0_2px_0_rgba(221,229,255,0.62)]"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" width={18} height={18} fill="currentColor">
              <rect x="6" y="5" width="4" height="14" />
              <rect x="14" y="5" width="4" height="14" />
            </svg>
            PAUSE
          </button>
        </div>

        <div className="w-full">
          <TimerBar
            percent={timePct}
            urgent={timeLeft <= 12}
            paused={isTimerPaused}
            label={formatDuration(timeLeft)}
            ariaLabel={`Time remaining ${formatDuration(timeLeft)}`}
          />
        </div>

        <div className="flex w-full items-center justify-center gap-3 lg:w-auto lg:justify-end lg:justify-self-end">
          <AnimatePresence>
            {streak >= 2 && (
              <motion.span
                key={streak}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              >
                <GameBadge tone="gold">{streak}x Streak!</GameBadge>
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
            className="px-bevel px-bevel-blue font-arcade hidden min-h-[44px] items-center gap-2 px-5 py-1.5 text-[24px] uppercase tracking-[0.08em] text-[#25326b] lg:inline-flex [text-shadow:0_2px_0_rgba(221,229,255,0.62)]"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" width={18} height={18} fill="currentColor">
              <rect x="6" y="5" width="4" height="14" />
              <rect x="14" y="5" width="4" height="14" />
            </svg>
            PAUSE
          </button>
        </div>
      </header>

      <div className="flex w-full min-h-0 flex-1 items-start justify-center overflow-y-auto py-2 lg:items-center lg:overflow-visible">
        {deck.length === 0 ? (
          <div className="px-panel max-w-md p-6 text-center">
            <p className="font-body text-sm font-bold text-[#f8f7fc]">
              No cards available for {modeMeta.title} yet.
            </p>
            <div className="mt-4">
              <GameButton variant="teal" size="sm" onClick={onGoHome}>
                Menu
              </GameButton>
            </div>
          </div>
        ) : (
          <div
            ref={gridRef}
            key={roundId}
            className={`grid w-full gap-2 sm:gap-3 lg:gap-5 ${gridLayoutClass}`}
          >
            {deck.map((card, index) => (
              <div key={card.uid} className={cardAspectClass}>
                <MemoryCard
                  card={card}
                  index={index}
                  isFlipped={flippedUids.includes(card.uid)}
                  isMatched={matchedPairKeys.includes(card.pairKey)}
                  isMismatched={mismatchedUids.includes(card.uid)}
                  onFlip={handleFlipCard}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {revealedMatchCard && (
          <MatchRevealModal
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
              className="px-panel w-full max-w-sm p-6 text-center"
            >
              <h2 id="arena-dialog-title" className="font-display text-base text-[#7ee0d2]">
                GAME PAUSED
              </h2>
              <p className="mt-2 font-body text-sm text-[#e8e6fa]">
                Press Resume or Escape to get back into the game.
              </p>

              <div className="mt-6 flex flex-col items-center gap-3">
                <GameButton
                  variant="teal"
                  size="md"
                  onClick={() => setPaused(false)}
                  className="w-full"
                >
                  RESUME
                </GameButton>

                <GameButton variant="blue" size="md" onClick={handleRestart} className="w-full">
                  RESTART LEVEL
                </GameButton>

                <GameButton
                  variant="lavender"
                  size="md"
                  onClick={() => {
                    setPaused(false);
                    setShowSettings(true);
                  }}
                  className="w-full"
                >
                  OPTIONS
                </GameButton>

                <GameButton variant="rose" size="md" onClick={onGoHome} className="w-full">
                  MAIN MENU
                </GameButton>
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
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overflow-x-clip bg-[#06041a]/82 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:p-8"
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
              className="pixelated pointer-events-none absolute left-[2%] top-[6%] z-[1] h-[18vh] w-auto select-none object-contain drop-shadow-[0_12px_28px_rgba(4,3,26,0.75)] sm:left-[7%] sm:top-[10%] sm:h-[34vh]"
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
              className="pixelated pointer-events-none absolute bottom-[1%] left-[1%] z-[2] h-[36vh] w-auto select-none object-contain drop-shadow-[0_12px_28px_rgba(4,3,26,0.75)] sm:left-[5%] sm:h-[76vh]"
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
              className="pixelated pointer-events-none absolute right-[2%] top-[8%] z-[1] h-[20vh] w-auto select-none object-contain drop-shadow-[0_12px_28px_rgba(4,3,26,0.75)] sm:right-[12%] sm:top-[22%] sm:h-[48vh]"
            />

            <motion.div
              initial={{ scale: 0.9, y: 14, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 20 }}
              className="relative z-10 flex w-full max-w-xl flex-col items-center px-2 text-center"
            >
              <h2
                id="arena-gameover-title"
                className="font-arcade text-[48px] uppercase leading-none tracking-[0.08em] text-[#fda4af] sm:text-[72px] lg:text-[96px]"
                style={{
                  textShadow:
                    '0 6px 0 #2b0714, 0 -3px 0 #2b0714, -3px 0 0 #2b0714, 3px 0 0 #2b0714, 0 12px 32px rgba(251,113,133,0.45)',
                }}
              >
                TIME&apos;S UP!
              </h2>

              <p className="mt-4 rounded-sm border-2 border-[#fda4af]/60 bg-[#180b29]/90 px-4 py-2 font-body text-base font-extrabold text-[#ffe4e8] shadow-[4px_4px_0_#04031a] sm:px-5 sm:text-lg">
                You matched {matchedPairKeys.length} out of {diffMeta.pairs} pairs. Try again!
              </p>

              <div className="mt-8 flex w-full max-w-sm flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <GameButton variant="blue" size="lg" onClick={handleRestart} className="w-full sm:w-auto">
                  RESTART LEVEL
                </GameButton>
                <GameButton variant="rose" size="lg" onClick={onGoHome} className="w-full sm:w-auto">
                  MAIN MENU
                </GameButton>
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
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overflow-x-clip bg-[#06041a]/82 p-4 backdrop-blur-md sm:p-0"
          >
            <motion.img
              src="/images/ui/you-win-top-left.png"
              alt=""
              aria-hidden="true"
              initial={{ opacity: 0, x: -36, y: -12 }}
              animate={{ opacity: 1, x: 0, y: [0, -8, 0] }}
              transition={{
                opacity: { duration: 0.3 },
                x: { type: 'spring', stiffness: 180, damping: 20 },
                y: { duration: 3.8, repeat: Infinity, ease: 'easeInOut' },
              }}
              draggable={false}
              className="pixelated pointer-events-none absolute left-0 top-[2%] z-[2] hidden h-[28vh] w-auto select-none object-contain drop-shadow-[0_14px_30px_rgba(4,3,26,0.72)] sm:left-[-3%] sm:block sm:h-[62vh]"
            />
            <motion.img
              src="/images/ui/you-win-bottom-left.png"
              alt=""
              aria-hidden="true"
              initial={{ opacity: 0, x: -36, y: 12 }}
              animate={{ opacity: 1, x: 0, y: [0, 7, 0] }}
              transition={{
                opacity: { duration: 0.3 },
                x: { type: 'spring', stiffness: 180, damping: 20 },
                y: { duration: 4.1, repeat: Infinity, ease: 'easeInOut' },
              }}
              draggable={false}
              className="pixelated pointer-events-none absolute left-0 top-[42%] z-[1] hidden h-[28vh] w-auto select-none object-contain drop-shadow-[0_14px_30px_rgba(4,3,26,0.72)] sm:left-[-1%] sm:block sm:h-[64vh]"
            />
            <motion.img
              src="/images/ui/you-win-top-right.png"
              alt=""
              aria-hidden="true"
              initial={{ opacity: 0, x: 36, y: -12 }}
              animate={{ opacity: 1, x: 0, y: [0, -7, 0] }}
              transition={{
                opacity: { duration: 0.3 },
                x: { type: 'spring', stiffness: 180, damping: 20 },
                y: { duration: 3.9, repeat: Infinity, ease: 'easeInOut' },
              }}
              draggable={false}
              className="pixelated pointer-events-none absolute right-0 top-[-2%] z-[2] hidden h-[28vh] w-auto select-none object-contain drop-shadow-[0_14px_30px_rgba(4,3,26,0.72)] sm:right-[-3%] sm:block sm:h-[72vh]"
            />
            <motion.img
              src="/images/ui/you-win-bottom-right.png"
              alt=""
              aria-hidden="true"
              initial={{ opacity: 0, x: 36, y: 12 }}
              animate={{ opacity: 1, x: 0, y: [0, 8, 0] }}
              transition={{
                opacity: { duration: 0.3 },
                x: { type: 'spring', stiffness: 180, damping: 20 },
                y: { duration: 4.0, repeat: Infinity, ease: 'easeInOut' },
              }}
              draggable={false}
              className="pixelated pointer-events-none absolute right-0 top-[36%] z-[1] hidden h-[28vh] w-auto select-none object-contain drop-shadow-[0_14px_30px_rgba(4,3,26,0.72)] sm:right-[-1%] sm:block sm:h-[72vh]"
            />

            <div className="relative z-20 flex min-h-full w-full items-center justify-center px-3 py-6">
              <motion.div
                initial={{ scale: 0.88, y: 16, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 230, damping: 18 }}
                className="flex w-full max-w-lg flex-col items-center text-center sm:ml-6"
              >
                <GameBadge tone="teal">
                  <span className="uppercase">
                    {modeMeta.title} · {diffMeta.label} {diffMeta.gridLabel}
                  </span>
                </GameBadge>

                <h2
                  id="arena-win-popup-title"
                  className="mt-4 font-arcade text-[52px] uppercase leading-none tracking-[0.08em] text-[#7ee0d2] sm:text-[80px] lg:text-[104px]"
                  style={{
                    textShadow:
                      '0 6px 0 #0a2e2c, 0 -3px 0 #0a2e2c, -3px 0 0 #0a2e2c, 3px 0 0 #0a2e2c, 0 14px 36px rgba(126,224,210,0.48)',
                  }}
                >
                  YOU WIN!
                </h2>

                <p className="mt-4 rounded-sm border-2 border-[#7ee0d2]/70 bg-[#0b252e]/90 px-4 py-2 font-mono-num text-sm font-extrabold text-[#c8fbf3] shadow-[4px_4px_0_#04031a] sm:px-5 sm:text-base">
                  {formatDuration(winPopupResult.elapsedSeconds)} · {winPopupResult.moves} moves ·{' '}
                  {winPopupResult.estimatedScore} PTS
                </p>

                <div className="mt-8 w-full max-w-xs sm:w-auto sm:max-w-none">
                  <GameButton
                    variant="teal"
                    size="lg"
                    className="w-full"
                    onClick={() => {
                      const finished = winPopupResult;
                      setWinPopupResult(null);
                      onWin(finished);
                    }}
                  >
                    CONTINUE
                  </GameButton>
                </div>
              </motion.div>
            </div>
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
              className="px-overlay-scrim fixed inset-0 z-[80] flex items-end justify-center overflow-y-auto p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:items-center sm:p-5"
            >
              <motion.div
                initial={{ scale: 0.94, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 8 }}
                transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                onClick={(e) => e.stopPropagation()}
                className="px-panel px-panel-cyan my-auto flex max-h-[min(92dvh,100%)] w-full max-w-xl flex-col overflow-hidden p-4 sm:p-6"
              >
                <RibbonBanner size="sm" className="-mt-2 mb-3 shrink-0 sm:mb-4">
                  <h2 id="arena-settings-title" className="text-xs text-[#1d4f4c]">
                    SETTINGS (TIMER PAUSED)
                  </h2>
                </RibbonBanner>

                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
                  <SettingsPanel
                    audio={audio}
                    skipMatchReveal={skipMatchReveal}
                    onUpdateAudio={onUpdateAudio}
                    onToggleSkipReveal={onToggleSkipReveal}
                  />
                </div>

                <div className="mt-4 flex shrink-0 justify-center sm:mt-6">
                  <GameButton
                    variant="teal"
                    size="md"
                    onClick={() => setShowSettings(false)}
                  >
                    RESUME GAME
                  </GameButton>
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
