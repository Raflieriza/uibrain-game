import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Crown,
  Medal,
  Play,
  Settings,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DIFFICULTY_OPTIONS,
  MODE_OPTIONS,
  type AudioSettings,
  type CardItem,
  type DifficultyKey,
  type LeaderboardEntry,
  type ThemeKey,
} from '../../types/game';
import { playClick } from '../../utils/sound';
import { OrnateBanner } from '../cosmic/OrnateBanner';
import { OrnateButton } from '../cosmic/OrnateButton';
import { UIBrainEmblem } from '../cosmic/UIBrainEmblem';
import { Button } from '../ui/button';
import { Gradient } from '../ui/gradient';

interface MainMenuScreenProps {
  cards: CardItem[];
  boards: Record<string, LeaderboardEntry[]>;
  totalGamesPlayed: number;
  audio: AudioSettings;
  onToggleMute: () => void;
  onStart: () => void;
  onOptions: () => void;
  onGallery: () => void;
}

const MENU_GRADIENT_COLORS = [
  '#0d108a',
  '#ffffff',
  '#7df7e0',
  '#a874f9',
  '#f4b5ff',
  '#0d108a',
];

const RIGHT_PANEL_FALLBACK =
  'linear-gradient(180deg, #0d108a 0%, #3b35b8 48%, #9b7cf2 82%, #e9d5ff 100%)';

export function MainMenuScreen({
  cards,
  boards,
  totalGamesPlayed,
  audio,
  onToggleMute,
  onStart,
  onOptions,
  onGallery,
}: MainMenuScreenProps) {
  const shouldReduceMotion = useReducedMotion();
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [lbTheme, setLbTheme] = useState<ThemeKey>('DOSEN');
  const [lbDiff, setLbDiff] = useState<DifficultyKey>('EASY');

  const activeBoardKey = `${lbTheme}:${lbDiff}`;
  const activeEntries = boards[activeBoardKey] ?? [];
  const activeModeMeta = MODE_OPTIONS.find((m) => m.key === lbTheme) ?? MODE_OPTIONS[0];
  const activeDiffMeta = DIFFICULTY_OPTIONS[lbDiff];

  useEffect(() => {
    if (!showLeaderboard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowLeaderboard(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showLeaderboard]);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      aria-label="Menu utama UIBrain"
      className="grid h-[100dvh] w-full grid-cols-[minmax(0,1fr)_minmax(340px,29vw)] overflow-hidden"
    >
      <div className="relative h-full w-full overflow-hidden bg-[#191430]">
        <motion.img
          src="/images/ui/home-characters.png"
          alt="Karakter UIBrain berkumpul di meja dengan deretan kartu memori"
          width={1024}
          height={768}
          fetchPriority="high"
          draggable={false}
          animate={shouldReduceMotion ? undefined : { scale: [1, 1.035, 1] }}
          transition={
            shouldReduceMotion
              ? undefined
              : { duration: 14, repeat: Infinity, ease: 'easeInOut' }
          }
          className="h-full w-full object-cover object-center"
        />

        {/* Soft gradient seam blends the left artwork smoothly into the animated right menu rail. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-28 bg-gradient-to-l from-[#0d108a]/85 to-transparent"
        />

        {/* Bottom-left arcade status plaque */}
        <div className="pointer-events-none absolute bottom-6 left-7 flex items-center gap-3.5 border-[3px] border-[#0a081e] bg-[#120e44]/92 px-4 py-3 shadow-[5px_5px_0_#070518]">
          <Sparkles className="h-5 w-5 shrink-0 text-[#fde68a]" aria-hidden="true" />
          <div className="leading-tight">
            <p className="font-pixel text-[10px] tracking-wider text-[#99f6e4]">
              UNIVERSITAS INTERNASIONAL BATAM
            </p>
            <p className="mt-1 font-body text-xs font-extrabold text-[#f8f7fc]">
              {cards.length} Kartu Kampus · {totalGamesPlayed} Sesi Dimainkan
            </p>
          </div>
        </div>
      </div>

      <aside className="relative flex flex-col items-center justify-between overflow-hidden bg-[#0d108a] px-8 py-8">
        <Gradient
          colors={MENU_GRADIENT_COLORS}
          angle={165}
          scale={1.55}
          warp={1.35}
          detail={0.65}
          flow={0.65}
          speed={0.75}
          softness={1}
          contrast={1.1}
          intensity={1.95}
          grain={0.07}
          fallback={RIGHT_PANEL_FALLBACK}
          className="pointer-events-none absolute inset-0 bg-[#0d108a] dark:bg-[#0d108a]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(13,16,138,0.45) 0%, rgba(16,18,120,0.22) 55%, rgba(20,16,80,0.35) 100%)',
          }}
        />

        <div className="relative z-10 flex w-full max-w-[276px] flex-1 flex-col items-center justify-center">
          <UIBrainEmblem size="md" className="mb-2" />

          <p className="mb-6 rounded border-2 border-[#0a081e] bg-[#120f48]/85 px-3 py-1.5 text-center font-body text-xs font-extrabold tracking-wide text-[#f8f7fc] shadow-[3px_3px_0_#0a081e]">
            Temukan Pasangannya, Kenali Kampusmu
          </p>

          <nav aria-label="Menu utama permainan" className="flex w-full flex-col gap-3.5">
            <Button
              variant="green"
              size="lg"
              onClick={() => {
                playClick();
                onStart();
              }}
              className="w-full"
            >
              <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              START
            </Button>

            <Button
              variant="amber"
              size="lg"
              onClick={() => {
                playClick();
                onOptions();
              }}
              className="w-full"
            >
              <Settings className="h-5 w-5" aria-hidden="true" />
              OPTIONS
            </Button>

            <Button
              variant="aqua"
              size="lg"
              onClick={() => {
                playClick();
                onGallery();
              }}
              className="w-full"
            >
              <BookOpen className="h-5 w-5" aria-hidden="true" />
              GALLERY
            </Button>
          </nav>
        </div>

        <div className="relative z-10 mt-5 flex w-full max-w-[276px] items-center justify-between gap-3">
          <Button
            variant="amber"
            size="sm"
            onClick={() => {
              playClick();
              setShowLeaderboard(true);
            }}
            className="flex-1"
          >
            <Trophy className="h-4 w-4" aria-hidden="true" />
            TOP 5
          </Button>

          <Button
            variant={audio.muted ? 'coral' : 'aqua'}
            size="icon"
            onClick={() => {
              playClick();
              onToggleMute();
            }}
            aria-label={audio.muted ? 'Aktifkan suara' : 'Matikan suara'}
            aria-pressed={audio.muted}
          >
            {audio.muted ? (
              <VolumeX className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Volume2 className="h-5 w-5" aria-hidden="true" />
            )}
          </Button>
        </div>
      </aside>

      {createPortal(
        <AnimatePresence>
          {showLeaderboard && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLeaderboard(false)}
              role="dialog"
              aria-modal="true"
              aria-labelledby="menu-lb-title"
              className="px-overlay-scrim fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto p-4"
            >
              <motion.div
                initial={{ scale: 0.95, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.96, y: 8 }}
                transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                onClick={(e) => e.stopPropagation()}
                className="cosmic-read-panel px-panel-gold w-full max-w-xl p-6"
              >
                <OrnateBanner variant="gold" size="sm" className="-mt-2 mb-4">
                  <h2 id="menu-lb-title" className="text-xs text-[#241304]">
                    TOP 5 HALL OF FAME
                  </h2>
                </OrnateBanner>

                <div className="mb-3 flex flex-col gap-2">
                  <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="Filter tema papan skor">
                    {MODE_OPTIONS.map((mode) => {
                      const active = lbTheme === mode.key;
                      return (
                        <button
                          key={mode.key}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            playClick();
                            setLbTheme(mode.key);
                          }}
                          className={`border-[2px] px-2.5 py-2 font-body text-xs font-extrabold transition-colors ${
                            active
                              ? 'border-[#fde68a] bg-[#2a1f6e] text-[#fde68a] shadow-[3px_3px_0_#04031a]'
                              : 'border-[#5a66c9]/50 bg-[#0d1245] text-[#c9c3e6] hover:border-[#99f6e4]'
                          }`}
                        >
                          {mode.shortTitle}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="Filter kesulitan papan skor">
                    {(['EASY', 'MEDIUM', 'HARD'] as DifficultyKey[]).map((diffKey) => {
                      const diff = DIFFICULTY_OPTIONS[diffKey];
                      const active = lbDiff === diffKey;
                      return (
                        <button
                          key={diffKey}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            playClick();
                            setLbDiff(diffKey);
                          }}
                          className={`border-[2px] px-2.5 py-1.5 font-pixel-soft text-sm tracking-wide transition-colors ${
                            active
                              ? 'border-[#5eead4] bg-[#134e4a] text-[#99f6e4] shadow-[3px_3px_0_#04031a]'
                              : 'border-[#5a66c9]/40 bg-[#0b1038] text-[#b5cff9] hover:border-[#5eead4]/70'
                          }`}
                        >
                          {diff.label} ({diff.gridLabel})
                        </button>
                      );
                    })}
                  </div>
                </div>

                {activeEntries.length === 0 ? (
                  <div className="border-[2px] border-[#5a66c9]/40 bg-[#0b1038]/80 px-4 py-8 text-center">
                    <Trophy className="mx-auto mb-2 h-8 w-8 text-[#fde68a]/50" aria-hidden="true" />
                    <p className="font-body text-xs font-bold text-[#e8e6fa]">
                      Belum ada skor untuk {activeModeMeta.shortTitle} ({activeDiffMeta.label} {activeDiffMeta.gridLabel}).
                    </p>
                    <p className="mt-1 font-body text-[11px] text-[#b5cff9]">
                      Tekan START untuk mencatat rekor pertama di kategori ini.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {activeEntries.map((entry, idx) => {
                      const isFirst = entry.rank === 1;
                      const isSecond = entry.rank === 2;
                      const isThird = entry.rank === 3;
                      const badgeClass = isFirst
                        ? 'bg-[#f6d365] text-[#241304] border-[#fff8c5]'
                        : isSecond
                          ? 'bg-[#b5cff9] text-[#0c1452] border-[#e0edff]'
                          : isThird
                            ? 'bg-[#f4b5ff] text-[#221048] border-[#fae8ff]'
                            : 'bg-[#241c63] text-[#f8f7fc] border-[#6f59c9]';
                      const rowBorder = isFirst
                        ? 'border-[#f6d365] bg-gradient-to-r from-[#2c1f5e] via-[#1c1a58] to-[#261a44] shadow-[0_0_16px_rgba(246,211,101,0.25)]'
                        : isSecond
                          ? 'border-[#b5cff9]/80 bg-[#121958]'
                          : isThird
                            ? 'border-[#e8bcf5]/70 bg-[#181552]'
                            : 'border-[#5a66c9]/50 bg-[#0d1245]';

                      return (
                        <motion.div
                          key={entry.id}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.04 }}
                          className={`flex items-center justify-between border-[2px] px-3.5 py-2.5 text-xs shadow-[3px_3px_0_#04031a] ${rowBorder}`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center border-[2px] font-mono-num text-sm font-extrabold ${badgeClass}`}
                            >
                              {isFirst ? (
                                <Crown className="h-4 w-4" aria-hidden="true" />
                              ) : isSecond ? (
                                <Medal className="h-4 w-4" aria-hidden="true" />
                              ) : isThird ? (
                                <Award className="h-4 w-4" aria-hidden="true" />
                              ) : (
                                entry.rank
                              )}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-body text-sm font-extrabold text-[#f8f7fc]">
                                {entry.playerName}
                                {entry.npm ? (
                                  <span className="ml-1.5 font-mono-num text-[11px] font-semibold text-[#b5cff9]">
                                    ({entry.npm})
                                  </span>
                                ) : null}
                              </p>
                              <p className="truncate font-body text-[11px] text-[#c9c3e6]">
                                {entry.programStudi || 'Mahasiswa UIB'} · {entry.formattedTime} ·{' '}
                                {entry.moves} langkah
                              </p>
                            </div>
                          </div>
                          <div className="ml-3 shrink-0 text-right">
                            <p
                              className={`font-mono-num text-lg font-extrabold leading-none ${
                                isFirst ? 'text-[#fde68a]' : 'text-[#5eead4]'
                              }`}
                            >
                              {entry.scorePoints}
                            </p>
                            <p className="mt-0.5 font-pixel-soft text-[11px] tracking-wider text-[#b5cff9]">
                              PTS
                            </p>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-5 flex justify-center">
                  <OrnateButton variant="rose" size="sm" onClick={() => setShowLeaderboard(false)}>
                    TUTUP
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
