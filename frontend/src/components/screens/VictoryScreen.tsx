import { useEffect, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Award, Clock, Crown, Footprints, Medal, Trophy } from "lucide-react";
import {
  DIFFICULTY_OPTIONS,
  MODE_BY_KEY,
  formatDuration,
  type GameResult,
  type LeaderboardEntry,
  type ScoreSubmitResponse,
} from "../../types/game";
import { GameBadge } from "../game/GameBadge";
import { GameButton } from "../game/GameButton";
import { RibbonBanner } from "../game/RibbonBanner";

interface VictoryScreenProps {
  result: GameResult;
  boards: Record<string, LeaderboardEntry[]>;
  lastSavedScore: LeaderboardEntry | null;
  onScoreSaved?: (response: ScoreSubmitResponse) => void;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

const STAR_BURST = [
  { id: 1, x: -165, y: -58, color: "#f6d365", size: 12, delay: 0.02 },
  { id: 2, x: -120, y: -92, color: "#5eead4", size: 10, delay: 0.06 },
  { id: 3, x: -58, y: -102, color: "#e8bcf5", size: 10, delay: 0.04 },
  { id: 4, x: 0, y: -112, color: "#fde68a", size: 14, delay: 0.01 },
  { id: 5, x: 64, y: -100, color: "#5eead4", size: 10, delay: 0.05 },
  { id: 6, x: 125, y: -88, color: "#f6d365", size: 12, delay: 0.03 },
  { id: 7, x: 170, y: -52, color: "#b5cff9", size: 10, delay: 0.07 },
  { id: 8, x: -180, y: 12, color: "#e8bcf5", size: 8, delay: 0.09 },
  { id: 9, x: 182, y: 14, color: "#f6d365", size: 8, delay: 0.08 },
];

export function VictoryScreen({
  result,
  boards,
  lastSavedScore,
  onScoreSaved,
  onPlayAgain,
  onGoHome,
}: VictoryScreenProps) {
  const prefersReduced = useReducedMotion();
  const [playerName, setPlayerName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [studyProgram, setStudyProgram] = useState("Information Systems");
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const targetScore =
    saved && lastSavedScore
      ? lastSavedScore.scorePoints
      : result.estimatedScore;
  const [displayScore, setDisplayScore] = useState(
    prefersReduced ? targetScore : 0,
  );

  useEffect(() => {
    if (prefersReduced) {
      setDisplayScore(targetScore);
      return;
    }

    let rafId = 0;
    const duration = 680;
    const startVal = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(startVal + (targetScore - startVal) * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [targetScore, prefersReduced]);

  const modeMeta = MODE_BY_KEY[result.theme];
  const diffMeta = DIFFICULTY_OPTIONS[result.difficulty];
  const boardKey = `${result.theme}:${result.difficulty}`;
  const currentTopFive = boards[boardKey] ?? [];
  const higherCount = currentTopFive.filter(
    (entry) => entry.scorePoints > targetScore,
  ).length;
  const projectedRank = higherCount + 1;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedName = playerName.trim();
    if (!trimmedName) {
      setErrorMsg("Please enter your Player Name before saving your score.");
      return;
    }

    setErrorMsg("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerName: trimmedName,
          studentId: studentId.trim(),
          studyProgram: studyProgram.trim() || "Information Systems",
          theme: result.theme,
          difficulty: result.difficulty,
          moves: result.moves,
          timeSeconds: result.elapsedSeconds,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        const detail =
          typeof data?.detail === "string"
            ? data.detail
            : Array.isArray(data?.detail) && data.detail[0]?.msg
              ? String(data.detail[0].msg)
              : "Failed to save score to server. Please try again.";
        setErrorMsg(detail);
        setSubmitting(false);
        return;
      }

      onScoreSaved?.(data as ScoreSubmitResponse);
      setSaved(true);
      setSubmitting(false);
    } catch {
      setErrorMsg("Unable to reach server. Please try again shortly.");
      setSubmitting(false);
    }
  };

  const rankHint =
    !saved && projectedRank <= 5
      ? `Your score qualifies for Rank #${projectedRank}!`
      : "Enter a unique name to claim your rank on the Hall Of Fame.";

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      aria-label="View Result"
      className="px-victory mx-auto flex h-full min-h-[100svh] w-full max-w-[1760px] flex-col items-center justify-start overflow-x-clip overflow-y-auto overscroll-contain px-4 py-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))] sm:justify-center sm:px-8 sm:py-6 lg:px-16"
    >
      <div className="px-victory-banner relative flex w-full flex-col items-center text-center">
        {!prefersReduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2"
          >
            {STAR_BURST.map((star) => (
              <motion.svg
                key={star.id}
                viewBox="0 0 16 16"
                width={star.size}
                height={star.size}
                initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                animate={{
                  x: star.x,
                  y: star.y,
                  scale: [0, 1, 0],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 0.95,
                  delay: star.delay,
                  ease: "easeOut",
                }}
                className="absolute left-0 top-0"
              >
                <path
                  d="M6 0 H10 V2 H12 V4 H14 V6 H16 V10 H14 V12 H12 V14 H10 V16 H6 V14 H4 V12 H2 V10 H0 V6 H2 V4 H4 V2 H6 Z"
                  fill={star.color}
                />
              </motion.svg>
            ))}
          </div>
        )}

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 18 }}
          className="relative z-10 w-full"
        >
          <RibbonBanner size="md" className="px-victory-ribbon mx-auto">
            <h1 className="text-lg text-[#1d4f4c]">YOU WIN!</h1>
          </RibbonBanner>
        </motion.div>
      </div>

      <div className="px-victory-stats mt-4 grid w-full max-w-4xl grid-cols-3 gap-2 sm:gap-4 lg:gap-5">
        {[
          {
            label: "TIME",
            value: formatDuration(result.elapsedSeconds),
            bevel: "px-bevel-teal-dark",
            labelColor: "#a7f3d0",
            valueColor: "#7ee0d2",
            icon: <Clock className="h-4 w-4 text-[#7ee0d2] sm:h-5 sm:w-5" aria-hidden="true" />,
          },
          {
            label: "MOVES",
            value: String(result.moves),
            bevel: "px-bevel-indigo",
            labelColor: "#dbe4ff",
            valueColor: "#ffffff",
            icon: (
              <Footprints className="h-4 w-4 text-[#b8c6fa] sm:h-5 sm:w-5" aria-hidden="true" />
            ),
          },
          {
            label: "SCORE",
            value: String(displayScore),
            bevel: "px-bevel-gold-dark",
            labelColor: "#fef3c7",
            valueColor: "#f6d57a",
            icon: <Trophy className="h-4 w-4 text-[#f6d57a] sm:h-5 sm:w-5" aria-hidden="true" />,
          },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.08 + idx * 0.05,
              type: "spring",
              stiffness: 220,
              damping: 20,
            }}
            className={`px-bevel px-victory-stat ${stat.bevel} flex min-w-0 flex-col items-center justify-center px-2 py-3 text-center sm:px-6 sm:py-4`}
          >
            <div className="flex items-center justify-center gap-1 sm:gap-2">
              {stat.icon}
              <p
                className="font-pixel text-[8px] uppercase tracking-[0.12em] sm:text-[11px] sm:tracking-[0.16em]"
                style={{ color: stat.labelColor }}
              >
                {stat.label}
              </p>
            </div>
            <p
              className="px-victory-stat-value mt-1 font-arcade leading-none tracking-[0.04em] sm:mt-1.5 sm:tracking-[0.06em]"
              style={{
                color: stat.valueColor,
                textShadow: "0 3px 0 #04031a",
              }}
            >
              {stat.value}
            </p>
          </motion.div>
        ))}
      </div>

      <div className="px-victory-panels mt-5 grid w-full max-w-6xl grid-cols-1 gap-5 lg:mt-5 lg:grid-cols-2 lg:gap-6">
        <div className="px-victory-form px-panel p-4 sm:p-6">
          <h2 className="font-display text-sm uppercase tracking-[0.06em] text-[#f8f7fc] sm:text-xs">
            SAVE YOUR SCORE
          </h2>
          <p className="mt-2 font-body text-sm leading-snug text-[#d8d4f2] sm:text-xs">
            {rankHint}
          </p>

          {saved ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              role="status"
              className="mt-5 border-[3px] border-[#7ee0d2] bg-[#163d42]/65 p-5 text-center shadow-[3px_3px_0_#05352f]"
            >
              <p className="font-body text-sm font-extrabold text-[#c8fbf3]">
                Score recorded to the Hall Of Fame!
              </p>
              <p className="mt-1 font-body text-xs text-[#f8f7fc]">
                {lastSavedScore
                  ? `${lastSavedScore.playerName} earned Rank #${lastSavedScore.rank} with ${lastSavedScore.scorePoints} pts.`
                  : "The Hall Of Fame has been updated."}
              </p>
              <div className="mt-4 flex justify-center">
                <GameButton variant="teal" size="sm" onClick={onPlayAgain}>
                  PLAY AGAIN NOW
                </GameButton>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="px-victory-fields mt-4 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="victory-player-name"
                  className="mb-1.5 block font-body text-sm font-semibold text-[#f8f7fc] sm:text-xs"
                >
                  Player Name <span className="text-[#7ee0d2]">*</span>
                </label>
                <input
                  id="victory-player-name"
                  type="text"
                  required
                  autoComplete="nickname"
                  value={playerName}
                  onChange={(e) => {
                    setPlayerName(e.target.value);
                    if (errorMsg) setErrorMsg("");
                  }}
                  placeholder="Your unique name or initials"
                  maxLength={80}
                  className="px-input px-victory-input"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
                <div>
                  <label
                    htmlFor="victory-student-id"
                    className="mb-1.5 block font-body text-sm font-semibold text-[#f8f7fc] sm:text-xs"
                  >
                    Student ID (optional)
                  </label>
                  <input
                    id="victory-student-id"
                    type="text"
                    autoComplete="off"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="Student ID"
                    maxLength={30}
                    className="px-input px-victory-input"
                  />
                </div>
                <div>
                  <label
                    htmlFor="victory-study-program"
                    className="mb-1.5 block font-body text-sm font-semibold text-[#f8f7fc] sm:text-xs"
                  >
                    Study Program
                  </label>
                  <input
                    id="victory-study-program"
                    type="text"
                    autoComplete="organization-title"
                    value={studyProgram}
                    onChange={(e) => setStudyProgram(e.target.value)}
                    placeholder="Study program name"
                    maxLength={60}
                    className="px-input px-victory-input"
                  />
                </div>
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="border-[3px] border-[#ea90a6] bg-[#591a2b]/85 px-3 py-2 font-body text-sm font-semibold leading-snug text-[#fcd5df] shadow-[2px_2px_0_#3a1020] sm:text-xs"
                >
                  Notice: {errorMsg}
                </p>
              )}

              <div className="pt-1">
                <GameButton
                  type="submit"
                  variant="teal"
                  size="md"
                  disabled={submitting}
                  className="px-victory-btn w-full max-w-none"
                >
                  {submitting ? "SAVING..." : "SAVE SCORE"}
                </GameButton>
              </div>
            </form>
          )}
        </div>

        <div className="px-victory-hof px-panel px-panel-cyan p-4 sm:p-6">
          <div className="px-victory-hof-head mb-3 flex flex-col items-start gap-2 sm:mb-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-sm uppercase tracking-[0.06em] text-[#7ee0d2] sm:text-xs">
              HALL OF FAME
            </h2>
            <GameBadge tone="teal" className="max-w-full">
              <span className="truncate">
                {modeMeta.title} · {diffMeta.label} {diffMeta.gridLabel}
              </span>
            </GameBadge>
          </div>

          {currentTopFive.length === 0 ? (
            <div className="border-[2px] border-[#5a66c9]/40 bg-[#0b1038]/80 px-4 py-8 text-center">
              <Trophy
                className="mx-auto mb-2 h-8 w-8 text-[#7ee0d2]/60"
                aria-hidden="true"
              />
              <p className="font-body text-sm font-bold text-[#e8e6fa] sm:text-xs">
                No scores yet.
              </p>
              <p className="mt-1 font-body text-xs text-[#b5cff9] sm:text-[11px]">
                Save your score to claim the #1 spot!
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {currentTopFive.map((entry, idx) => {
                const isNew = Boolean(
                  saved && lastSavedScore && lastSavedScore.id === entry.id,
                );
                const isFirst = entry.rank === 1;
                const isSecond = entry.rank === 2;
                const isThird = entry.rank === 3;
                const rankBadgeClass = isFirst
                  ? "bg-[#f6d365] text-[#241304] border-[#fff8c5]"
                  : isSecond
                    ? "bg-[#b5cff9] text-[#0c1452] border-[#e0edff]"
                    : isThird
                      ? "bg-[#f4b5ff] text-[#221048] border-[#fae8ff]"
                      : "bg-[#241c63] text-[#f8f7fc] border-[#6f59c9]";
                const rowStyle = isNew
                  ? "border-[#5eead4] bg-[#134e4a]/70 shadow-[0_0_16px_rgba(94,234,212,0.3)]"
                  : isFirst
                    ? "border-[#f6d365] bg-gradient-to-r from-[#2c1f5e] via-[#1c1a58] to-[#261a44] shadow-[0_0_14px_rgba(246,211,101,0.22)]"
                    : isSecond
                      ? "border-[#b5cff9]/75 bg-[#121958]"
                      : isThird
                        ? "border-[#e8bcf5]/70 bg-[#181552]"
                        : "border-[#b5cff9]/40 bg-[#0d1245]";

                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.08 + idx * 0.04, duration: 0.2 }}
                    className={`px-victory-hof-row flex items-start justify-between gap-2 border-[2px] px-3 py-2.5 text-xs shadow-[3px_3px_0_#04031a] sm:items-center sm:px-3.5 ${rowStyle}`}
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2.5 sm:items-center sm:gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center border-[2px] font-mono-num text-sm font-extrabold ${rankBadgeClass}`}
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
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <p className="px-victory-player-name font-body text-sm font-extrabold leading-snug text-[#f8f7fc]">
                            {entry.playerName}
                          </p>
                          {entry.studentId ? (
                            <span className="font-mono-num text-[11px] font-semibold text-[#b5cff9]">
                              ({entry.studentId})
                            </span>
                          ) : null}
                          {isNew && (
                            <span className="border border-[#7ee0d2] bg-[#163d42] px-1.5 py-0.5 font-pixel text-[8px] text-[#c8fbf3]">
                              YOU
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 font-body text-[11px] leading-snug text-[#d8d4f2]">
                          {entry.studyProgram} · {entry.formattedTime} · {entry.moves}{" "}
                          moves
                        </p>
                      </div>
                    </div>
                    <div className="ml-1 shrink-0 text-right">
                      <p
                        className={`font-mono-num text-base font-extrabold leading-none sm:text-lg ${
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
        </div>
      </div>

      <div className="px-victory-nav mt-6 flex w-full max-w-6xl flex-col items-stretch gap-3 pb-2 sm:w-auto sm:flex-row sm:items-center sm:justify-center sm:gap-5">
        <GameButton
          variant="teal"
          size="lg"
          onClick={onPlayAgain}
          className="px-victory-btn w-full max-w-none sm:w-auto sm:min-w-[240px]"
        >
          PLAY AGAIN
        </GameButton>
        <GameButton
          variant="blue"
          size="lg"
          onClick={onGoHome}
          className="px-victory-btn w-full max-w-none sm:w-auto sm:min-w-[220px]"
        >
          HOME
        </GameButton>
      </div>
    </motion.section>
  );
}
