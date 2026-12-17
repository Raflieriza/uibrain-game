import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  BookOpen,
  Crown,
  Medal,
  Play,
  Settings,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  DIFFICULTY_OPTIONS,
  MODE_BY_KEY,
  MODE_OPTIONS,
  type AudioSettings,
  type DifficultyKey,
  type LeaderboardEntry,
  type ThemeKey,
} from "../../types/game";
import { playClick } from "../../utils/sound";
import { GameButton } from "../game/GameButton";
import { MascotEmblem } from "../game/MascotEmblem";
import { RibbonBanner } from "../game/RibbonBanner";

interface MainMenuScreenProps {
  boards: Record<string, LeaderboardEntry[]>;
  audio: AudioSettings;
  onToggleMute: () => void;
  onStart: () => void;
  onOptions: () => void;
  onGallery: () => void;
}

export function MainMenuScreen({
  boards,
  audio,
  onToggleMute,
  onStart,
  onOptions,
  onGallery,
}: MainMenuScreenProps) {
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [lbTheme, setLbTheme] = useState<ThemeKey>("LECTURER");
  const [lbDiff, setLbDiff] = useState<DifficultyKey>("EASY");

  const activeBoardKey = `${lbTheme}:${lbDiff}`;
  const activeEntries = boards[activeBoardKey] ?? [];
  const activeModeMeta = MODE_BY_KEY[lbTheme];
  const activeDiffMeta = DIFFICULTY_OPTIONS[lbDiff];

  useEffect(() => {
    if (!showLeaderboard) return;
    document.body.classList.add("px-modal-open");
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowLeaderboard(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("px-modal-open");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [showLeaderboard]);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      aria-label="UIBrain Main Menu"
      className="px-home-screen flex min-h-[100svh] w-full flex-col overflow-x-clip overflow-y-auto lg:grid lg:h-full lg:min-h-[100svh] lg:grid-cols-[minmax(0,1fr)_min(440px,38vw)] lg:overflow-hidden"
    >
      {/* Mobile: natural-height art. Desktop: fills the left pane. */}
      <div className="px-home-art relative w-full shrink-0 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] lg:flex lg:h-full lg:min-h-0 lg:items-end lg:justify-center lg:overflow-hidden lg:px-0 lg:pt-0">
        <img
          src="/images/ui/home-characters.png"
          alt="UIBrain characters gathered around a memory card table"
          width={1024}
          height={768}
          fetchPriority="high"
          draggable={false}
          className="h-auto w-full object-contain lg:h-full lg:object-cover lg:object-bottom"
        />
      </div>

      <aside className="px-home-menu relative z-10 flex w-full flex-col items-center px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2 lg:h-full lg:justify-between lg:overflow-hidden lg:border-l-[4px] lg:border-[#0a0c2e] lg:bg-[#0e1142]/24 lg:px-8 lg:py-8 lg:pb-8 lg:pt-8 lg:shadow-[inset_3px_0_0_rgba(255,255,255,0.58),-6px_0_24px_rgba(4,3,26,0.28)] lg:backdrop-blur-[3px]">
        <div className="relative z-10 flex w-full max-w-[340px] flex-col items-center lg:max-w-[300px] lg:flex-1 lg:justify-center">
          <MascotEmblem className="mb-3 h-[120px] w-[120px] lg:mb-3 lg:h-64 lg:w-64" />

          <nav
            aria-label="Main game menu"
            className="flex w-full flex-col gap-[14px]"
          >
            <GameButton
              variant="teal"
              size="lg"
              onClick={onStart}
              className="px-home-menu-btn w-full"
            >
              <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              START
            </GameButton>

            <GameButton
              variant="blue"
              size="lg"
              onClick={onOptions}
              className="px-home-menu-btn w-full"
            >
              <Settings className="h-5 w-5" aria-hidden="true" />
              OPTIONS
            </GameButton>

            <GameButton
              variant="lavender"
              size="lg"
              onClick={onGallery}
              className="px-home-menu-btn w-full"
            >
              <BookOpen className="h-5 w-5" aria-hidden="true" />
              GALLERY
            </GameButton>
          </nav>

          <div className="mt-4 flex w-full items-center gap-3 max-lg:gap-[12px] lg:hidden">
            <GameButton
              variant="teal"
              size="sm"
              onClick={() => setShowLeaderboard(true)}
              className="min-w-0 flex-1"
            >
              <Trophy className="h-4 w-4" aria-hidden="true" />
              HALL OF FAME
            </GameButton>

            <GameButton
              variant={audio.muted ? "rose" : "teal"}
              size="icon"
              onClick={onToggleMute}
              aria-label={audio.muted ? "Unmute audio" : "Mute audio"}
              aria-pressed={audio.muted}
            >
              {audio.muted ? (
                <VolumeX className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-5 w-5" aria-hidden="true" />
              )}
            </GameButton>
          </div>
        </div>

        <div className="relative z-10 mt-5 hidden w-full max-w-[288px] items-center justify-between gap-3 lg:flex">
          <GameButton
            variant="teal"
            size="sm"
            onClick={() => setShowLeaderboard(true)}
            className="min-w-0 flex-1"
          >
            <Trophy className="h-4 w-4" aria-hidden="true" />
            HALL OF FAME
          </GameButton>

          <GameButton
            variant={audio.muted ? "rose" : "teal"}
            size="icon"
            onClick={onToggleMute}
            aria-label={audio.muted ? "Unmute audio" : "Mute audio"}
            aria-pressed={audio.muted}
          >
            {audio.muted ? (
              <VolumeX className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Volume2 className="h-5 w-5" aria-hidden="true" />
            )}
          </GameButton>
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
                transition={{ type: "spring", stiffness: 280, damping: 24 }}
                onClick={(e) => e.stopPropagation()}
                className="px-panel px-panel-cyan mx-auto w-full max-w-xl p-4 max-md:p-5 sm:p-6"
              >
                <RibbonBanner size="sm" className="-mt-2 mb-4">
                  <h2 id="menu-lb-title" className="text-xs text-[#1d4f4c]">
                    HALL OF FAME
                  </h2>
                </RibbonBanner>

                <div className="mb-3 flex flex-col gap-2">
                  <div
                    className="grid grid-cols-3 gap-2 max-md:grid-cols-1 max-md:gap-1.5"
                    role="tablist"
                    aria-label="Filter Hall of Fame category"
                  >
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
                              ? "border-[#b8f4eb] bg-[#7ee0d2] text-[#1d4f4c] shadow-[3px_3px_0_#04031a]"
                              : "border-[#5a66c9]/50 bg-[#0d1245] text-[#c9c3e6] hover:border-[#7ee0d2]"
                          }`}
                        >
                          {mode.title}
                        </button>
                      );
                    })}
                  </div>

                  <div
                    className="grid grid-cols-3 gap-2 max-md:grid-cols-1 max-md:gap-1.5"
                    role="tablist"
                    aria-label="Filter Hall of Fame difficulty"
                  >
                    {(["EASY", "MEDIUM", "HARD"] as DifficultyKey[]).map(
                      (diffKey) => {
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
                                ? "border-[#b8c6fa] bg-[#94a8f3] text-[#25326b] shadow-[3px_3px_0_#04031a]"
                                : "border-[#5a66c9]/40 bg-[#0b1038] text-[#b5cff9] hover:border-[#94a8f3]"
                            }`}
                          >
                            {diff.label} ({diff.gridLabel})
                          </button>
                        );
                      },
                    )}
                  </div>
                </div>

                {activeEntries.length === 0 ? (
                  <div className="border-[2px] border-[#5a66c9]/40 bg-[#0b1038]/80 px-4 py-8 text-center">
                    <Trophy
                      className="mx-auto mb-2 h-8 w-8 text-[#7ee0d2]/60"
                      aria-hidden="true"
                    />
                    <p className="font-body text-xs font-bold text-[#e8e6fa]">
                      No scores yet for {activeModeMeta.title} (
                      {activeDiffMeta.label} {activeDiffMeta.gridLabel}).
                    </p>
                    <p className="mt-1 font-body text-[11px] text-[#b5cff9]">
                      Hit START to set the first record in this category!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {activeEntries.map((entry, idx) => {
                      const isFirst = entry.rank === 1;
                      const isSecond = entry.rank === 2;
                      const isThird = entry.rank === 3;
                      const badgeClass = isFirst
                        ? "bg-[#7ee0d2] text-[#1d4f4c] border-[#c8fbf3]"
                        : isSecond
                          ? "bg-[#94a8f3] text-[#25326b] border-[#d7e0fd]"
                          : isThird
                            ? "bg-[#b893ea] text-[#361b61] border-[#eadcfb]"
                            : "bg-[#241c63] text-[#f8f7fc] border-[#6f59c9]";
                      const rowBorder = isFirst
                        ? "border-[#7ee0d2] bg-[#102d38] shadow-[0_0_16px_rgba(126,224,210,0.22)]"
                        : isSecond
                          ? "border-[#94a8f3]/80 bg-[#121958]"
                          : isThird
                            ? "border-[#b893ea]/70 bg-[#1c154a]"
                            : "border-[#5a66c9]/50 bg-[#0d1245]";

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
                                {entry.studentId ? (
                                  <span className="ml-1.5 font-mono-num text-[11px] font-semibold text-[#b5cff9]">
                                    ({entry.studentId})
                                  </span>
                                ) : null}
                              </p>
                              <p className="truncate font-body text-[11px] text-[#c9c3e6]">
                                {entry.studyProgram} · {entry.formattedTime} ·{" "}
                                {entry.moves} moves
                              </p>
                            </div>
                          </div>
                          <div className="ml-3 shrink-0 text-right">
                            <p
                              className={`font-mono-num text-lg font-extrabold leading-none ${
                                isFirst ? "text-[#7ee0d2]" : "text-[#94a8f3]"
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
                  <GameButton
                    variant="rose"
                    size="sm"
                    onClick={() => setShowLeaderboard(false)}
                  >
                    CLOSE
                  </GameButton>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </motion.section>
  );
}
