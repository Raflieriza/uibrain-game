import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Settings } from 'lucide-react';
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
  const chosen = shuffleArray(pool).slice(0, pairs);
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
    setRoundId((prev) => prev + 1);
  }, [diffMeta.timeLimitSec]);

  const handleDismissMatchReveal = useCallback(() => {
    setRevealedMatchCard(null);
    if (pendingWinResult) {
      const result = pendingWinResult;
      setPendingWinResult(null);
      playVictory();
      onWin(result);
    }
  }, [pendingWinResult, onWin]);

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
              onWin(winResult);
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
      ? 'grid-cols-3 max-w-[580px]'
      : difficulty === 'MEDIUM'
        ? 'grid-cols-4 max-w-[700px]'
        : 'grid-cols-4 max-w-[560px]';

  const cardAspectClass =
    difficulty === 'HARD' ? 'aspect-[4/3.35]' : 'aspect-[3/3.45]';

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="relative mx-auto flex min-h-[100dvh] w-full max-w-[1440px] flex-col items-center justify-between px-14 py-6"
    >
      <h1 className="sr-only">Arena Permainan UIBrain</h1>

      <header className="flex w-full flex-col items-center gap-2">
        <div className="w-full max-w-xl">
          <CosmicProgressBar
            percent={timePct}
            mode="linear"
            urgent={timeLeft <= 12}
            centerLabel={
              paused || showSettings || isChecking || revealedMatchCard
                ? `${formatDuration(timeLeft)} (JEDA)`
                : formatDuration(timeLeft)
            }
            role="timer"
            ariaLabel={`Sisa waktu ${formatDuration(timeLeft)}`}
          />
        </div>

        <div className="px-hud font-body">
          <span className="text-[#99f6e4]">
            {modeMeta.shortTitle} ({diffMeta.label} {diffMeta.gridLabel})
          </span>
          <span className="font-mono-num">
            Pasangan: {matchedPairKeys.length}/{diffMeta.pairs}
          </span>
          <span className="font-mono-num">Langkah: {moves}</span>
          {timeLeft <= 12 && !timeUp && !allMatched && (
            <span className="font-pixel-soft text-xs text-[#fda4af] uppercase">
              Waktu Kritis
            </span>
          )}
          <AnimatePresence>
            {streak >= 2 && (
              <motion.span
                key={streak}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              >
                <MythicBadge tone="gold">{streak}x Beruntun!</MythicBadge>
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </header>

      <div className="my-auto flex w-full items-center justify-center py-3">
        {deck.length === 0 ? (
          <div className="cosmic-read-panel max-w-md p-6 text-center">
            <p className="font-body text-sm font-bold text-[#f8f7fc]">
              Kartu kategori {modeMeta.title} belum tersedia di basis data.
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

      <footer className="mt-1 flex w-full items-center justify-between gap-4">
        <p className="inline-flex items-center gap-2 font-body text-xs font-semibold text-[#e8e6fa] drop-shadow-[1px_2px_0_#04031a]">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 bg-[#5eead4]" />
          <span>
            Cocokkan pasangan kartu untuk melihat perbandingan pixel &amp; foto asli UIB.
            <span className="text-[#c4b5fd]"> (Pintasan P: Jeda, M: Suara)</span>
          </span>
        </p>

        <div className="flex shrink-0 items-center gap-3">
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ y: 3 }}
            onClick={onToggleMute}
            aria-label={audio.muted ? 'Aktifkan suara permainan' : 'Matikan suara permainan'}
            aria-pressed={audio.muted}
            className="px-icon-btn !bg-[#26c9ff] !text-[#062842]"
          >
            {audio.muted ? (
              <svg aria-hidden="true" viewBox="0 0 24 24" width={20} height={20} fill="none">
                <path
                  d="M11 5 L6 9 H2 V15 H6 L11 19 Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M16 9 L22 15 M22 9 L16 15"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 24 24" width={20} height={20} fill="none">
                <path
                  d="M11 5 L6 9 H2 V15 H6 L11 19 Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M15.5 8.5 C17 10 17 14 15.5 15.5 M18.5 6 C21.5 9 21.5 15 18.5 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ y: 2, x: 2 }}
            onClick={() => {
              playClick();
              setShowSettings(true);
            }}
            aria-label="Buka pengaturan permainan"
            className="px-icon-btn !bg-[#7c3aed] !text-[#f8f7fc]"
          >
            <Settings className="h-5 w-5" aria-hidden="true" />
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ y: 2, x: 2 }}
            onClick={() => {
              playClick();
              setPaused(true);
            }}
            aria-label="Buka menu jeda permainan"
            className="px-icon-btn"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" width={20} height={20} fill="currentColor">
              <rect x="6" y="5" width="4" height="14" />
              <rect x="14" y="5" width="4" height="14" />
            </svg>
          </motion.button>
        </div>
      </footer>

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
        {(paused || timeUp) && !revealedMatchCard && (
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
              className={`cosmic-read-panel w-full max-w-sm p-6 text-center ${timeUp ? 'px-panel-rose' : ''}`}
            >
              <h2 id="arena-dialog-title" className="font-display text-base text-[#fde68a]">
                {timeUp ? 'WAKTU HABIS!' : 'GAME DIJEDA'}
              </h2>
              <p className="mt-2 font-body text-sm text-[#e8e6fa]">
                {timeUp
                  ? `Kamu mencocokkan ${matchedPairKeys.length} dari ${diffMeta.pairs} pasangan. Coba ulangi lagi.`
                  : 'Tekan Lanjutkan atau tombol Escape untuk kembali bermain.'}
              </p>

              <div className="mt-6 flex flex-col items-center gap-3">
                {!timeUp && (
                  <OrnateButton
                    variant="green"
                    size="md"
                    onClick={() => setPaused(false)}
                    className="w-full"
                  >
                    LANJUTKAN
                  </OrnateButton>
                )}

                <OrnateButton variant="ice" size="md" onClick={handleRestart} className="w-full">
                  ULANGI LEVEL
                </OrnateButton>

                {!timeUp && (
                  <OrnateButton
                    variant="gold"
                    size="md"
                    onClick={() => {
                      playClick();
                      setPaused(false);
                      setShowSettings(true);
                    }}
                    className="w-full"
                  >
                    OPTIONS
                  </OrnateButton>
                )}

                <OrnateButton variant="rose" size="md" onClick={onGoHome} className="w-full">
                  MENU UTAMA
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
                <OrnateBanner variant="cosmic" size="sm" className="-mt-2 mb-4">
                  <h2 id="arena-settings-title" className="text-xs text-[#fde68a]">
                    PENGATURAN (TIMER DIJEDA)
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
                    variant="green"
                    size="md"
                    onClick={() => {
                      playClick();
                      setShowSettings(false);
                    }}
                  >
                    KEMBALI BERMAIN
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
