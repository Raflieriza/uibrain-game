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
  const [floatingPts, setFloatingPts] = useState<{ id: number; points: number; streak: number } | null>(null);

  const mismatchTimerRef = useRef<number | null>(null);
  const seamlessWinTimerRef = useRef<number | null>(null);
  const floatingPtsTimerRef = useRef<number | null>(null);
  const flippedUidsRef = useRef<string[]>([]);
  const checkingRef = useRef(false);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const deck = useMemo(
    () => buildDeck(cards, theme, diffMeta.pairs),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cards, theme, diffMeta.pairs, roundId]
  );

  useEffect(() => {
    const urls = new Set<string>();
    deck.forEach((card) => {
      urls.add(card.imageCard || card.imagePixel);
      if (card.imageReal) urls.add(card.imageReal);
    });
    urls.forEach((src) => {
      const img = new Image();
      img.decoding = 'sync';
      img.src = src;
      img.decode?.().catch(() => {});
    });
  }, [deck]);

  useEffect(() => {
    return () => {
      if (mismatchTimerRef.current) window.clearTimeout(mismatchTimerRef.current);
      if (seamlessWinTimerRef.current) window.clearTimeout(seamlessWinTimerRef.current);
      if (floatingPtsTimerRef.current) window.clearTimeout(floatingPtsTimerRef.current);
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

      if (e.key.toLowerCase() === 'p' && !timeUp && !showSettings && !winPopupResult) {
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

      if (!paused && !showSettings && !timeUp && !winPopupResult && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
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
  }, [paused, showSettings, timeUp, winPopupResult, revealedMatchCard, onToggleMute, difficulty, diffMeta.cols]);

  const allMatched = deck.length > 0 && matchedPairKeys.length === diffMeta.pairs;

  // Pause timer whenever paused, adjusting options, resolving mismatch, or viewing a match reveal.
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
    if (floatingPtsTimerRef.current) window.clearTimeout(floatingPtsTimerRef.current);
    playClick();
    flippedUidsRef.current = [];
    checkingRef.current = false;
    setFlippedUids([]);
    setMismatchedUids([]);
    setMatchedPairKeys([]);
    setStreak(0);
    setFloatingPts(null);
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
      if (paused || showSettings || timeUp || checkingRef.current || isChecking || allMatched || revealedMatchCard) return;
      if (flippedUidsRef.current.includes(card.uid) || matchedPairKeys.includes(card.pairKey)) return;

      playCardFlip();
      const nextFlipped = [...flippedUidsRef.current, card.uid];
      flippedUidsRef.current = nextFlipped;
      setFlippedUids(nextFlipped);

      if (nextFlipped.length < 2) return;

      checkingRef.current = true;
      setIsChecking(true);
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      const firstCard = deck.find((item) => item.uid === nextFlipped[0]);
      if (!firstCard) {
        flippedUidsRef.current = [];
        checkingRef.current = false;
        setFlippedUids([]);
        setIsChecking(false);
        return;
      }

      if (firstCard.pairKey === card.pairKey) {
        const nextMatched = [...matchedPairKeys, card.pairKey];
        const nextStreak = streak + 1;
        setMatchedPairKeys(nextMatched);
        setStreak(nextStreak);
        flippedUidsRef.current = [];
        checkingRef.current = false;
        setFlippedUids([]);
        setMismatchedUids([]);
        setIsChecking(false);
        playCardMatch();

        const pairShare = Math.round(diffMeta.baseScore / diffMeta.pairs);
        setFloatingPts({ id: Date.now(), points: pairShare, streak: nextStreak });
        if (floatingPtsTimerRef.current) window.clearTimeout(floatingPtsTimerRef.current);
        floatingPtsTimerRef.current = window.setTimeout(() => {
          setFloatingPts(null);
        }, 1250);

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
          flippedUidsRef.current = [];
          checkingRef.current = false;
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
      matchedPairKeys,
      streak,
      moves,
      deck,
      diffMeta.pairs,
      diffMeta.baseScore,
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
      ? 'grid-cols-3 max-w-[min(360px,62vh)] sm:max-w-[min(560px,64vh)] lg:max-w-[min(820px,64vh)]'
      : difficulty === 'MEDIUM'
        ? 'grid-cols-4 max-w-[min(430px,56vh)] sm:max-w-[min(660px,62vh)] lg:max-w-[min(920px,62vh)]'
        : 'grid-cols-4 max-w-[min(420px,50vh)] sm:max-w-[min(600px,58vh)] lg:max-w-[min(780px,58vh)]';

  const cardAspectClass = 'aspect-[3/4]';

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="relative mx-auto flex h-full w-full max-w-[1760px] flex-col items-center justify-between overflow-hidden px-3 py-3 sm:px-6 sm:py-4 lg:px-8 lg:py-4 xl:px-16 xl:py-5"
    >
      <h1 className="sr-only">UIBrain Game Arena</h1>

      <header className="flex w-full flex-wrap items-center justify-between gap-2.5 lg:grid lg:grid-cols-[auto_minmax(260px,540px)_auto] lg:gap-5 xl:grid-cols-[minmax(320px,1fr)_minmax(440px,640px)_minmax(240px,1fr)] xl:gap-6">
        <div className="relative order-1 lg:justify-self-start">
          <div className="inline-flex items-stretch overflow-hidden border-[2px] border-[#b8c6fa]/85 bg-[#100d38]/95 shadow-[3px_3px_0_#04031a] sm:border-[3px] sm:shadow-[4px_4px_0_#04031a]">
            <div className="border-r-2 border-white/15 px-2.5 py-1.5 sm:px-4 sm:py-2">
              <span className="block font-body text-[9px] font-bold tracking-wider text-[#b5cff9] uppercase sm:text-[10px]">
                Mode
              </span>
              <span className="whitespace-nowrap font-pixel-soft text-sm font-bold text-[#7ee0d2] sm:text-lg">
                {modeMeta.title} · {diffMeta.label}
              </span>
            </div>
            <div className="border-r-2 border-white/15 px-2.5 py-1.5 text-center sm:px-4 sm:py-2">
              <span className="block font-body text-[9px] font-bold tracking-wider text-[#b5cff9] uppercase sm:text-[10px]">
                Pairs
              </span>
              <span className="font-mono-num text-sm font-extrabold text-[#f8f7fc] sm:text-lg">
                {matchedPairKeys.length}/{diffMeta.pairs}
              </span>
            </div>
            <div className="px-2.5 py-1.5 text-center sm:px-4 sm:py-2">
              <span className="block font-body text-[9px] font-bold tracking-wider text-[#b5cff9] uppercase sm:text-[10px]">
                Moves
              </span>
              <span className="font-mono-num text-sm font-extrabold text-[#f8f7fc] sm:text-lg">
                {moves}
              </span>
            </div>
          </div>

          <AnimatePresence>
            {floatingPts && (
              <motion.div
                key={floatingPts.id}
                initial={{ opacity: 0, y: 12, scale: 0.75 }}
                animate={{ opacity: [0, 1, 1, 0], y: [12, 0, -4, -10], scale: [0.75, 1.12, 1, 0.95] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.15, ease: 'easeOut' }}
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-10 left-1/2 z-[60] -translate-x-1/2 whitespace-nowrap border-2 border-[#0a0c2e] bg-[#7ee0d2] px-2.5 py-0.5 font-arcade text-[20px] leading-none tracking-wider text-[#1d4f4c] shadow-[3px_3px_0_#04031a]"
              >
                +{floatingPts.points} PTS
                {floatingPts.streak >= 2 ? ` · ${floatingPts.streak}x` : ''}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="order-3 w-full lg:order-2">
          <TimerBar
            percent={timePct}
            urgent={timeLeft <= 12}
            paused={isTimerPaused}
            label={formatDuration(timeLeft)}
            ariaLabel={`Time remaining ${formatDuration(timeLeft)}`}
          />
        </div>

        <div className="order-2 flex items-center justify-end gap-2 sm:gap-3 lg:order-3 lg:justify-self-end">
          <AnimatePresence mode="popLayout">
            {streak >= 2 && (
              <motion.span
                key={`streak-${streak}`}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: [0.7, 1.18, 1] }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.36, times: [0, 0.45, 1], ease: 'easeOut' }}
                className="relative hidden sm:inline-flex"
              >
                <GameBadge tone="gold">{streak}x Streak!</GameBadge>
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                  <motion.span
                    initial={{ x: '-140%' }}
                    animate={{ x: '220%' }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    className="block h-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/55 to-transparent"
                  />
                </span>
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
            className="px-bevel px-bevel-blue font-arcade inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-1.5 text-[19px] uppercase tracking-[0.08em] text-[#25326b] [text-shadow:0_2px_0_rgba(221,229,255,0.62)] sm:gap-2 sm:px-5 sm:text-[24px]"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" width={16} height={16} fill="currentColor" className="sm:h-[18px] sm:w-[18px]">
              <rect x="6" y="5" width="4" height="14" />
              <rect x="14" y="5" width="4" height="14" />
            </svg>
            PAUSE
          </button>
        </div>
      </header>

      <div className="flex w-full flex-1 items-center justify-center py-2">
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
            className={`grid w-full gap-2 sm:gap-3.5 lg:gap-4 ${gridLayoutClass}`}
          >
            {deck.map((card, index) => (
              <div key={card.uid} className={cardAspectClass}>
                <MemoryCard
                  card={card}
                  index={index}
                  cols={diffMeta.cols}
                  totalCards={deck.length}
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
                GAME MENU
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
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#06041a]/82 p-4 backdrop-blur-md sm:p-8"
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
              className="pixelated pointer-events-none absolute left-[1%] top-[2%] z-[2] h-[23vh] w-auto select-none object-contain opacity-90 drop-shadow-[0_12px_28px_rgba(4,3,26,0.75)] sm:left-[4%] sm:top-[8%] sm:h-[26vh] lg:h-[30vh] lg:opacity-100"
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
              className="pixelated pointer-events-none absolute bottom-[1%] left-[-2%] z-[1] h-[29vh] w-auto select-none object-contain opacity-85 drop-shadow-[0_12px_28px_rgba(4,3,26,0.75)] sm:bottom-[4%] sm:left-[3%] sm:h-[38vh] lg:h-[54vh] lg:opacity-100"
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
              className="pixelated pointer-events-none absolute right-[-2%] top-[3%] z-[2] h-[26vh] w-auto select-none object-contain opacity-90 drop-shadow-[0_12px_28px_rgba(4,3,26,0.75)] sm:right-[4%] sm:top-1/2 sm:h-[30vh] sm:-translate-y-1/2 lg:h-[38vh] lg:opacity-100"
            />

            <motion.div
              initial={{ scale: 0.9, y: 14, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 20 }}
              className="relative z-20 flex w-full max-w-xl flex-col items-center text-center"
            >
              <h2
                id="arena-gameover-title"
                className="font-arcade text-[52px] uppercase leading-none tracking-[0.08em] text-[#fda4af] sm:text-[76px] lg:text-[96px]"
                style={{
                  textShadow:
                    '0 6px 0 #2b0714, 0 -3px 0 #2b0714, -3px 0 0 #2b0714, 3px 0 0 #2b0714, 0 12px 32px rgba(251,113,133,0.45)',
                }}
              >
                TIME&apos;S UP!
              </h2>

              <p className="mt-4 rounded-sm border-2 border-[#fda4af]/60 bg-[#180b29]/90 px-4 py-2 font-body text-sm font-extrabold text-[#ffe4e8] shadow-[4px_4px_0_#04031a] sm:px-5 sm:text-lg">
                You matched {matchedPairKeys.length} out of {diffMeta.pairs} pairs. Try again!
              </p>

              <div className="mt-6 flex w-full max-w-xs flex-col items-center justify-center gap-3 sm:mt-8 sm:max-w-none sm:flex-row sm:flex-wrap sm:gap-4">
                <GameButton variant="blue" size="lg" onClick={handleRestart}>
                  RESTART LEVEL
                </GameButton>
                <GameButton variant="rose" size="lg" onClick={onGoHome}>
                  MAIN MENU
                </GameButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen dark + blurred YOU WIN popup framing center typography with 4 corner sprites */}
      <AnimatePresence>
        {winPopupResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="arena-win-popup-title"
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#06041a]/82 p-4 backdrop-blur-md sm:p-8"
          >
            <motion.img
              src="/images/ui/you-win-top-left.png"
              alt=""
              aria-hidden="true"
              width={512}
              height={512}
              initial={{ opacity: 0, x: -36, y: -12 }}
              animate={{ opacity: 1, x: 0, y: [0, -8, 0] }}
              transition={{
                opacity: { duration: 0.3 },
                x: { type: 'spring', stiffness: 180, damping: 20 },
                y: { duration: 3.8, repeat: Infinity, ease: 'easeInOut' },
              }}
              draggable={false}
              className="pixelated pointer-events-none absolute left-[-4%] top-[1%] z-[2] h-[25vh] max-h-[420px] w-auto select-none object-contain opacity-90 drop-shadow-[0_14px_30px_rgba(4,3,26,0.72)] sm:left-[-2%] sm:top-[2%] sm:h-[44vh] lg:h-[52vh] lg:opacity-100"
            />
            <motion.img
              src="/images/ui/you-win-bottom-left.png"
              alt=""
              aria-hidden="true"
              width={512}
              height={512}
              initial={{ opacity: 0, x: -36, y: 12 }}
              animate={{ opacity: 1, x: 0, y: [0, 7, 0] }}
              transition={{
                opacity: { duration: 0.3 },
                x: { type: 'spring', stiffness: 180, damping: 20 },
                y: { duration: 4.1, repeat: Infinity, ease: 'easeInOut' },
              }}
              draggable={false}
              className="pixelated pointer-events-none absolute bottom-[1%] left-[-3%] z-[1] h-[25vh] max-h-[420px] w-auto select-none object-contain opacity-90 drop-shadow-[0_14px_30px_rgba(4,3,26,0.72)] sm:bottom-[2%] sm:left-[0%] sm:h-[44vh] lg:h-[52vh] lg:opacity-100"
            />
            <motion.img
              src="/images/ui/you-win-top-right.png"
              alt=""
              aria-hidden="true"
              width={512}
              height={512}
              initial={{ opacity: 0, x: 36, y: -12 }}
              animate={{ opacity: 1, x: 0, y: [0, -7, 0] }}
              transition={{
                opacity: { duration: 0.3 },
                x: { type: 'spring', stiffness: 180, damping: 20 },
                y: { duration: 3.9, repeat: Infinity, ease: 'easeInOut' },
              }}
              draggable={false}
              className="pixelated pointer-events-none absolute right-[-4%] top-[0%] z-[2] h-[27vh] max-h-[460px] w-auto select-none object-contain opacity-90 drop-shadow-[0_14px_30px_rgba(4,3,26,0.72)] sm:right-[-2%] sm:h-[48vh] lg:h-[56vh] lg:opacity-100"
            />
            <motion.img
              src="/images/ui/you-win-bottom-right.png"
              alt=""
              aria-hidden="true"
              width={512}
              height={512}
              initial={{ opacity: 0, x: 36, y: 12 }}
              animate={{ opacity: 1, x: 0, y: [0, 8, 0] }}
              transition={{
                opacity: { duration: 0.3 },
                x: { type: 'spring', stiffness: 180, damping: 20 },
                y: { duration: 4.0, repeat: Infinity, ease: 'easeInOut' },
              }}
              draggable={false}
              className="pixelated pointer-events-none absolute bottom-[0%] right-[-3%] z-[1] h-[27vh] max-h-[460px] w-auto select-none object-contain opacity-90 drop-shadow-[0_14px_30px_rgba(4,3,26,0.72)] sm:right-[0%] sm:h-[48vh] lg:h-[56vh] lg:opacity-100"
            />

            <motion.div
              initial={{ scale: 0.88, y: 16, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 230, damping: 18 }}
              className="relative z-20 flex w-full max-w-lg flex-col items-center text-center"
            >
              <GameBadge tone="teal">
                <span className="uppercase">
                  {modeMeta.title} · {diffMeta.label} {diffMeta.gridLabel}
                </span>
              </GameBadge>

              <h2
                id="arena-win-popup-title"
                className="mt-3 font-arcade text-[54px] uppercase leading-none tracking-[0.08em] text-[#7ee0d2] sm:mt-4 sm:text-[82px] lg:text-[104px]"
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

              <div className="mt-5 w-full max-w-xs sm:mt-8">
                <GameButton
                  variant="teal"
                  size="lg"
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
              aria-labelledby="arena-options-title"
              className="px-overlay-scrim fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto p-3 sm:p-5"
            >
              <motion.div
                initial={{ scale: 0.94, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 8 }}
                transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                onClick={(e) => e.stopPropagation()}
                className="px-panel px-panel-cyan my-auto w-full max-w-xl p-4 sm:p-6"
              >
                <RibbonBanner size="sm" className="-mt-2 mb-4">
                  <h2 id="arena-options-title" className="text-xs text-[#1d4f4c]">
                    OPTIONS
                  </h2>
                </RibbonBanner>

                <SettingsPanel
                  audio={audio}
                  skipMatchReveal={skipMatchReveal}
                  onUpdateAudio={onUpdateAudio}
                  onToggleSkipReveal={onToggleSkipReveal}
                />

                <div className="mt-6 flex justify-center">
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
