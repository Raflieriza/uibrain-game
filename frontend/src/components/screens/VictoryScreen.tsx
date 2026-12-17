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
  const [displaySeconds, setDisplaySeconds] = useState(
    prefersReduced ? result.elapsedSeconds : 0,
  );
  const [displayMoves, setDisplayMoves] = useState(
    prefersReduced ? result.moves : 0,
  );
  const [displayScore, setDisplayScore] = useState(
    prefersReduced ? targetScore : 0,
  );
  const [scoreSettled, setScoreSettled] = useState(Boolean(prefersReduced));

  useEffect(() => {
    if (prefersReduced) {
      setDisplaySeconds(result.elapsedSeconds);
      setDisplayMoves(result.moves);
      setDisplayScore(result.estimatedScore);
      setScoreSettled(true);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const totalDuration = 1080;

    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
    const segmentProgress = (elapsedMs: number, startMs: number, endMs: number) =>
      Math.min(1, Math.max(0, (elapsedMs - startMs) / (endMs - startMs)));

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const tTime = easeOutCubic(segmentProgress(elapsed, 0, 360));
      const tMoves = easeOutCubic(segmentProgress(elapsed, 240, 600));
      const tScore = easeOutCubic(segmentProgress(elapsed, 460, totalDuration));

      setDisplaySeconds(Math.round(result.elapsedSeconds * tTime));
      setDisplayMoves(Math.round(result.moves * tMoves));
      setDisplayScore(Math.round(result.estimatedScore * tScore));

      if (elapsed < totalDuration) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setScoreSettled(true);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [result.elapsedSeconds, result.moves, result.estimatedScore, prefersReduced]);

  useEffect(() => {
    if (saved && lastSavedScore) {
      setDisplayScore(lastSavedScore.scorePoints);
    }
  }, [saved, lastSavedScore]);

  const modeMeta = MODE_BY_KEY[result.theme];
  const diffMeta = DIFFICULTY_OPTIONS[result.difficulty];
  const boardKey = `${result.theme}:${result.difficulty}`;
  const currentTopFive = boards[boardKey] ?? [];
  const higherCount = currentTopFive.filter(
    (entry) =>
      entry.scorePoints > targetScore ||
      (entry.scorePoints === targetScore &&
        entry.timeSeconds < result.elapsedSeconds) ||
      (entry.scorePoints === targetScore &&
        entry.timeSeconds === result.elapsedSeconds &&
        entry.moves < result.moves),
  ).length;
  const projectedRank =
    saved && lastSavedScore?.rank ? lastSavedScore.rank : higherCount + 1;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting || saved) return;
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
        return;
      }

      onScoreSaved?.(data as ScoreSubmitResponse);
      setSaved(true);
    } catch {
      setErrorMsg("Unable to reach server. Please try again shortly.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="mx-auto flex min-h-[100dvh] w-full max-w-[1760px] flex-col items-center justify-center overflow-x-clip px-4 py-5 sm:px-8 sm:py-6 lg:px-16"
    >
      <div className="relative flex w-full flex-col items-center text-center">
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
          <RibbonBanner size="md">
            <h1 className="text-sm text-[#1d4f4c] sm:text-lg">YOU WIN!</h1>
          </RibbonBanner>
        </motion.div>
      </div>

      <div className="mt-4 grid w-full max-w-4xl grid-cols-3 gap-2 sm:gap-4 lg:gap-5">
        {[
          {
            label: "TIME",
            value: formatDuration(displaySeconds),
            bevel: "px-bevel-teal-dark",
            labelColor: "#a7f3d0",
            valueColor: "#7ee0d2",
            icon: <Clock className="h-5 w-5 text-[#7ee0d2]" aria-hidden="true" />,
          },
          {
            label: "MOVES",
            value: String(displayMoves),
            bevel: "px-bevel-indigo",
            labelColor: "#dbe4ff",
            valueColor: "#ffffff",
            icon: <Footprints className="h-5 w-5 text-[#b8c6fa]" aria-hidden="true" />,
          },
          {
            label: "SCORE",
            value: String(displayScore),
            bevel: "px-bevel-gold-dark",
            labelColor: "#fef3c7",
            valueColor: "#f6d57a",
            pop: scoreSettled,
            icon: <Trophy className="h-5 w-5 text-[#f6d57a]" aria-hidden="true" />,
          },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: stat.pop && !prefersReduced ? [1, 1.07, 1] : 1,
            }}
            transition={{
              delay: 0.08 + idx * 0.14,
              type: "spring",
              stiffness: 220,
              damping: 20,
            }}
            className={`px-bevel ${stat.bevel} flex flex-col items-center justify-center px-2 py-2.5 text-center sm:px-4 sm:py-3.5 lg:px-6 lg:py-4`}
          >
            <div className="flex items-center gap-1 sm:gap-2">
              {stat.icon}
              <p
                className="font-pixel text-[9px] uppercase tracking-[0.12em] sm:text-[11px] sm:tracking-[0.16em]"
                style={{ color: stat.labelColor }}
              >
                {stat.label}
              </p>
            </div>
            <p
              className="mt-1 font-arcade text-[30px] leading-none tracking-[0.06em] sm:mt-1.5 sm:text-[40px] lg:text-[48px]"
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

      <div className="mt-5 grid w-full max-w-6xl grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
        <div className="px-panel p-4 sm:p-6">
          <h2 className="font-display text-xs text-[#f8f7fc]">
            Save Score to UIB Leaderboard
          </h2>
          <p className="mt-2 font-body text-xs text-[#d8d4f2]">
            {!saved && projectedRank <= 5
              ? `This score qualifies for Rank #${projectedRank} on the Hall Of Fame!`
              : "Enter a unique name to claim your rank on the Hall Of Fame."}
          </p>

          {saved ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              role="status"
              className="mt-5 border-[3px] border-[#7ee0d2] bg-[#163d42]/65 p-5 text-center shadow-[3px_3px_0_#05352f]"
            >
              {lastSavedScore && (
                <motion.span
                  initial={
                    prefersReduced
                      ? false
                      : { scale: 2.1, rotate: -14, opacity: 0 }
                  }
                  animate={{ scale: 1, rotate: -2, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 360, damping: 18 }}
                  className="mb-2.5 inline-block border-[2px] border-[#fff8c5] bg-[#f6d365] px-3 py-1 font-pixel text-[11px] text-[#241304] shadow-[3px_3px_0_#04031a]"
                >
                  RANK #{lastSavedScore.rank}
                </motion.span>
              )}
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
            <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
              <div>
                <label
                  htmlFor="victory-player-name"
                  className="mb-1 block font-body text-xs font-semibold text-[#f8f7fc]"
                >
                  Player Name (required &amp; unique)
                </label>
                <input
                  id="victory-player-name"
                  type="text"
                  required
                  value={playerName}
                  onChange={(e) => {
                    setPlayerName(e.target.value);
                    if (errorMsg) setErrorMsg("");
                  }}
                  placeholder="Your unique name or initials"
                  maxLength={80}
                  className="px-input"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="victory-student-id"
                    className="mb-1 block font-body text-xs font-semibold text-[#f8f7fc]"
                  >
                    Student ID (optional)
                  </label>
                  <input
                    id="victory-student-id"
                    type="text"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="Student ID"
                    maxLength={30}
                    className="px-input"
                  />
                </div>
                <div>
                  <label
                    htmlFor="victory-study-program"
                    className="mb-1 block font-body text-xs font-semibold text-[#f8f7fc]"
                  >
                    Study Program
                  </label>
                  <input
                    id="victory-study-program"
                    type="text"
                    value={studyProgram}
                    onChange={(e) => setStudyProgram(e.target.value)}
                    placeholder="Study program name"
                    maxLength={60}
                    className="px-input"
                  />
                </div>
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="border-[3px] border-[#ea90a6] bg-[#591a2b]/85 px-3 py-2 font-body text-xs font-semibold text-[#fcd5df] shadow-[2px_2px_0_#3a1020]"
                >
                  Notice: {errorMsg}
                </p>
              )}

              <div className="pt-1 text-center">
                <GameButton
                  type="submit"
                  variant="teal"
                  size="md"
                  disabled={submitting}
                  className="w-full"
                >
                  {submitting ? "SAVING..." : "SAVE SCORE"}
                </GameButton>
              </div>
            </form>
          )}
        </div>

        <div className="px-panel px-panel-cyan p-4 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xs text-[#7ee0d2]">
              Hall Of Fame
            </h2>
            <GameBadge tone="teal">
              {modeMeta.title} · {diffMeta.label} {diffMeta.gridLabel}
            </GameBadge>
          </div>

          {currentTopFive.length === 0 ? (
            <div className="border-[2px] border-[#5a66c9]/40 bg-[#0b1038]/80 px-4 py-8 text-center">
              <Trophy
                className="mx-auto mb-2 h-8 w-8 text-[#7ee0d2]/60"
                aria-hidden="true"
              />
              <p className="font-body text-xs font-bold text-[#e8e6fa]">
                No scores yet in {modeMeta.title} ({diffMeta.label}{" "}
                {diffMeta.gridLabel}).
              </p>
              <p className="mt-1 font-body text-[11px] text-[#b5cff9]">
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
                    className={`flex items-center justify-between border-[2px] px-3.5 py-2.5 text-xs shadow-[3px_3px_0_#04031a] ${rowStyle}`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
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
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-body text-sm font-extrabold text-[#f8f7fc]">
                            {entry.playerName}
                          </p>
                          {entry.studentId ? (
                            <span className="shrink-0 font-mono-num text-[11px] font-semibold text-[#b5cff9]">
                              ({entry.studentId})
                            </span>
                          ) : null}
                          {isNew && (
                            <span className="shrink-0 border border-[#7ee0d2] bg-[#163d42] px-1.5 py-0.5 font-pixel text-[8px] text-[#c8fbf3]">
                              YOU
                            </span>
                          )}
                        </div>
                        <p className="truncate font-body text-[11px] text-[#d8d4f2]">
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
        </div>
      </div>

      <div className="mt-6 flex w-full max-w-xs flex-col items-center justify-center gap-3 pb-4 sm:max-w-none sm:flex-row sm:gap-5 sm:pb-2">
        <GameButton
          variant="teal"
          size="lg"
          onClick={onPlayAgain}
          className="sm:!w-auto sm:min-w-[240px]"
        >
          PLAY AGAIN
        </GameButton>
        <GameButton
          variant="blue"
          size="lg"
          onClick={onGoHome}
          className="sm:!w-auto sm:min-w-[220px]"
        >
          HOME
        </GameButton>
      </div>
    </motion.section>
  );
}
