/**
 * Screen 5 - Game Arena (Referensi Figma Frame 11) + Match Reveal Float Showcase.
 * - Atas tengah: Timer bar kapsul kosmik + HUD status & lencana combo beruntun
 * - Tengah: Grid simetris kartu 3D pixel art (2x3, 3x4, atau 4x4) dengan ukuran pas viewport
 * - Saat kartu cocok: efek pop + kedua kartu melayang ke tengah (Kiri: Pixel Art, Kanan: Foto Asli UIB)
 * - Saat kartu salah: getar horizontal & bingkai merah muda selama 1000ms sebelum tertutup kembali
 * - Pojok kanan bawah: 2 tombol bulat Sound & Pause
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  DIFFICULTY_OPTIONS,
  MODE_OPTIONS,
  estimateScore,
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
import { OrnateButton } from '../cosmic/OrnateButton';

interface GameArenaScreenProps {
  cards: CardItem[];
  theme: ThemeKey;
  difficulty: DifficultyKey;
  audio: AudioSettings;
  onToggleMute: () => void;
  onOpenOptions: () => void;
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

function formatSeconds(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function GameArenaScreen({
  cards,
  theme,
  difficulty,
  audio,
  onToggleMute,
  onOpenOptions,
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
  const [timeUp, setTimeUp] = useState(false);

  // State khusus Match Reveal Overlay (kiri pixel art, kanan foto asli + deskripsi)
  const [revealedMatchCard, setRevealedMatchCard] = useState<CardItem | null>(null);
  const [pendingWinResult, setPendingWinResult] = useState<GameResult | null>(null);

  const mismatchTimerRef = useRef<number | null>(null);

  const deck = useMemo(
    () => buildDeck(cards, theme, diffMeta.pairs),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cards, theme, diffMeta.pairs, roundId]
  );

  useEffect(() => {
    return () => {
      if (mismatchTimerRef.current) window.clearTimeout(mismatchTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && paused && !timeUp && !revealedMatchCard) {
        setPaused(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paused, timeUp, revealedMatchCard]);

  const allMatched = deck.length > 0 && matchedPairKeys.length === diffMeta.pairs;

  // Timer otomatis berhenti sementara pemain membaca Match Reveal Overlay atau saat jeda
  useEffect(() => {
    if (paused || timeUp || allMatched || Boolean(revealedMatchCard) || deck.length === 0) return;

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
  }, [paused, timeUp, allMatched, revealedMatchCard, deck.length]);

  const handleRestart = useCallback(() => {
    if (mismatchTimerRef.current) window.clearTimeout(mismatchTimerRef.current);
    playClick();
    setFlippedUids([]);
    setMismatchedUids([]);
    setMatchedPairKeys([]);
    setStreak(0);
    setIsChecking(false);
    setMoves(0);
    setTimeLeft(diffMeta.timeLimitSec);
    setPaused(false);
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
      if (paused || timeUp || isChecking || allMatched || revealedMatchCard) return;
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

        // Tampilkan Match Reveal Float Overlay (kiri Pixel Art, kanan Foto Asli + deskripsi)
        setRevealedMatchCard(card);

        if (nextMatched.length === diffMeta.pairs) {
          const elapsed = Math.max(1, diffMeta.timeLimitSec - timeLeft);
          const score = estimateScore(nextMoves, elapsed, difficulty);
          setPendingWinResult({
            theme,
            difficulty,
            moves: nextMoves,
            elapsedSeconds: elapsed,
            estimatedScore: score,
            unlockedIds: nextMatched,
          });
        }
      } else {
        // Tandai mismatch untuk efek getar horizontal + jeda tutup otomatis 1000ms
        setStreak(0);
        setMismatchedUids(nextFlipped);
        mismatchTimerRef.current = window.setTimeout(() => {
          playCardMismatch();
          setFlippedUids([]);
          setMismatchedUids([]);
          setIsChecking(false);
        }, 1000);
      }
    },
    [
      paused,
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
    ]
  );

  const timePct = Math.max(0, Math.min(100, (timeLeft / diffMeta.timeLimitSec) * 100));

  // Skala lebar grid agar papan 2x3, 3x4, dan 4x4 pas di dalam viewport desktop 1280x800
  const gridLayoutClass =
    difficulty === 'EASY'
      ? 'grid-cols-2 sm:grid-cols-3 max-w-[540px]'
      : difficulty === 'MEDIUM'
        ? 'grid-cols-3 sm:grid-cols-4 max-w-[660px]'
        : 'grid-cols-4 max-w-[550px]';

  const cardAspectClass =
    difficulty === 'HARD' ? 'aspect-[3/3.25] sm:aspect-[3/3.3]' : 'aspect-[3/3.6]';

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="relative mx-auto flex min-h-screen w-full max-w-5xl flex-col items-center justify-between px-4 py-4 sm:px-8 sm:py-6"
    >
      <h1 className="sr-only">Arena Permainan UIBrain</h1>

      {/* BAGIAN ATAS: Timer Bar Kapsul Kosmik-Mitis di Tengah (Frame 11) */}
      <header className="flex w-full flex-col items-center gap-2">
        <div className="w-full max-w-md">
          <CosmicProgressBar
            percent={timePct}
            mode="linear"
            urgent={timeLeft <= 12}
            centerLabel={formatSeconds(timeLeft)}
            role="timer"
            ariaLabel={`Sisa waktu ${formatSeconds(timeLeft)}`}
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 rounded-xl border border-[#7c5cff]/40 bg-[#100c36]/88 px-4 py-1.5 text-xs font-semibold text-[#f8f7fc]">
          <span className="text-[#99f6e4]">
            {modeMeta.shortTitle} ({diffMeta.label} {diffMeta.gridLabel})
          </span>
          <span className="font-mono-num">
            Pasangan: {matchedPairKeys.length}/{diffMeta.pairs}
          </span>
          <span className="font-mono-num">Langkah: {moves}</span>
          <AnimatePresence>
            {streak >= 2 && (
              <motion.span
                key={streak}
                initial={{ opacity: 0, scale: 0.75 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.75 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                className="rounded-md bg-[#f6d365] px-2 py-0.5 font-mono-num text-[11px] font-extrabold text-[#120b2e]"
              >
                {streak}x Beruntun!
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* BAGIAN TENGAH: Grid Kartu Memory Match 3D */}
      <div className="my-auto flex w-full items-center justify-center py-3">
        {deck.length === 0 ? (
          <div className="cosmic-read-panel max-w-md rounded-2xl p-6 text-center">
            <p className="text-sm font-bold text-[#f8f7fc]">
              Kartu kategori {modeMeta.title} belum tersedia di basis data.
            </p>
            <div className="mt-4">
              <OrnateButton variant="ice" size="sm" onClick={onGoHome}>
                Menu
              </OrnateButton>
            </div>
          </div>
        ) : (
          <div key={roundId} className={`grid w-full gap-2.5 sm:gap-3.5 ${gridLayoutClass}`}>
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

      {/* POJOK KANAN BAWAH DALAM ALUR DOKUMEN: Teks + 2 Tombol Bulat Sound & Pause (Frame 11) */}
      <footer className="mt-1 flex w-full items-center justify-between gap-4">
        <p className="rounded-xl border border-[#7c5cff]/35 bg-[#100c36]/82 px-3 py-1.5 text-left text-xs font-semibold text-[#f8f7fc]">
          Cocokkan pasangan kartu untuk melihat perbandingan pixel &amp; foto asli UIB.
        </p>

        <div className="flex shrink-0 items-center gap-3">
          <motion.button
            type="button"
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.94 }}
            onClick={onToggleMute}
            aria-label={audio.muted ? 'Aktifkan suara permainan' : 'Matikan suara permainan'}
            aria-pressed={audio.muted}
            className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#f8f7fc] bg-[#161042] text-[#99f6e4] shadow-md transition-colors hover:border-[#99f6e4] hover:bg-[#241954]"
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
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              playClick();
              setPaused(true);
            }}
            aria-label="Buka menu jeda permainan"
            className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#f8f7fc] bg-[#161042] text-[#f8f7fc] shadow-md transition-colors hover:border-[#fde68a] hover:bg-[#241954]"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" width={20} height={20} fill="currentColor">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          </motion.button>
        </div>
      </footer>

      {/* OVERLAY MATCH REVEAL: Kiri Pixel Art, Kanan Foto Asli UIB + Deskripsi */}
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

      {/* OVERLAY PAUSE & WAKTU HABIS */}
      <AnimatePresence>
        {(paused || timeUp) && !revealedMatchCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="arena-dialog-title"
            className="fixed inset-0 z-40 flex items-center justify-center bg-[#090624]/82 p-5 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 10 }}
              className="cosmic-read-panel w-full max-w-sm rounded-2xl p-6 text-center"
            >
              <h2 id="arena-dialog-title" className="font-display text-lg text-[#fde68a]">
                {timeUp ? 'WAKTU HABIS!' : 'GAME DIJEDA'}
              </h2>
              <p className="mt-2 text-sm text-[#e8e6fa]">
                {timeUp
                  ? `Kamu mencocokkan ${matchedPairKeys.length} dari ${diffMeta.pairs} pasangan. Coba ulangi lagi.`
                  : 'Tekan Lanjutkan atau tombol Escape untuk kembali bermain.'}
              </p>

              <div className="mt-6 flex flex-col items-center gap-3">
                {!timeUp && (
                  <OrnateButton
                    variant="ice"
                    size="md"
                    onClick={() => setPaused(false)}
                    className="w-full"
                  >
                    LANJUTKAN
                  </OrnateButton>
                )}

                <OrnateButton variant="gold" size="md" onClick={handleRestart} className="w-full">
                  ULANGI LEVEL
                </OrnateButton>

                {!timeUp && (
                  <OrnateButton
                    variant="lavender"
                    size="md"
                    onClick={onOpenOptions}
                    className="w-full"
                  >
                    OPTIONS
                  </OrnateButton>
                )}

                <OrnateButton variant="cosmic" size="md" onClick={onGoHome} className="w-full">
                  MENU UTAMA
                </OrnateButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
