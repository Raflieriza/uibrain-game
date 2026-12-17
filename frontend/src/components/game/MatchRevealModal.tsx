import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MODE_BY_KEY, type CardItem } from "../../types/game";
import { GameBadge } from "./GameBadge";
import { GameButton } from "./GameButton";
import { RibbonBanner } from "./RibbonBanner";

interface MatchRevealModalProps {
  card: CardItem;
  isFinalMatch: boolean;
  streak: number;
  onContinue: () => void;
}

type RevealStage = "merge" | "hype" | "revealed";

const BURST_SPARKS = [
  { x: -220, y: -115, color: "#fff8c5", size: 14 },
  { x: 225, y: -110, color: "#5eead4", size: 14 },
  { x: -250, y: 18, color: "#f6d365", size: 12 },
  { x: 255, y: 22, color: "#e8bcf5", size: 12 },
  { x: -155, y: -165, color: "#ffffff", size: 16 },
  { x: 160, y: -160, color: "#fde68a", size: 16 },
  { x: -135, y: 135, color: "#5eead4", size: 12 },
  { x: 140, y: 135, color: "#f6d365", size: 12 },
  { x: 0, y: -185, color: "#fff8c5", size: 14 },
  { x: 0, y: 155, color: "#99f6e4", size: 12 },
];

export function MatchRevealModal({
  card,
  isFinalMatch,
  streak,
  onContinue,
}: MatchRevealModalProps) {
  const prefersReduced = useReducedMotion();
  const [stage, setStage] = useState<RevealStage>(
    prefersReduced ? "revealed" : "merge",
  );

  useEffect(() => {
    if (prefersReduced) {
      setStage("revealed");
      return;
    }

    setStage("merge");
    const tHype = window.setTimeout(() => setStage("hype"), 420);
    const tRevealed = window.setTimeout(() => setStage("revealed"), 1120);

    return () => {
      window.clearTimeout(tHype);
      window.clearTimeout(tRevealed);
    };
  }, [card.id, prefersReduced]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (stage !== "revealed") {
          setStage("revealed");
        } else {
          onContinue();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stage, onContinue]);

  const isClub = card.theme === "CLUB";
  const hypeImgSrc = card.imageCard || card.imagePixel;
  const categoryLabel = MODE_BY_KEY[card.theme].title;
  const continueLabel = isFinalMatch ? "VIEW RESULTS" : "CONTINUE";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-reveal-title"
      className="px-match-reveal px-overlay-scrim fixed inset-0 z-50 flex items-start justify-center overflow-x-clip overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))] sm:items-center sm:p-6"
    >
      <motion.img
        src="/images/ui/match-glow-rays.png"
        alt=""
        aria-hidden="true"
        width={480}
        height={480}
        draggable={false}
        animate={
          prefersReduced
            ? { opacity: 0.55, scale: 1 }
            : {
                rotate: 360,
                scale: stage === "hype" ? 1.32 : 1.12,
                opacity: stage === "hype" ? 0.98 : 0.72,
              }
        }
        transition={
          prefersReduced
            ? { duration: 0.2 }
            : {
                rotate: { duration: 14, repeat: Infinity, ease: "linear" },
                scale: { duration: 0.32, ease: "easeOut" },
                opacity: { duration: 0.25 },
              }
        }
        className="pixelated pointer-events-none fixed left-1/2 top-1/2 z-0 h-[min(580px,90vw)] w-[min(580px,90vw)] -translate-x-1/2 -translate-y-1/2 object-contain"
      />

      <div className="px-match-reveal-shell relative z-10 my-auto flex w-full max-w-4xl flex-col items-center gap-3 sm:gap-4">
        <motion.div
          initial={{ y: -8, scale: 0.96, opacity: 0 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 240, damping: 20 }}
          className="flex w-full flex-col items-center justify-center gap-2"
        >
          {streak >= 2 && (
            <motion.span
              initial={{ opacity: 0, scale: 0.85, y: 4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
            >
              <GameBadge tone="gold">{streak}x Streak!</GameBadge>
            </motion.span>
          )}

          <RibbonBanner size="md" className="px-match-reveal-banner !m-0 shrink-0">
            <span className="whitespace-nowrap font-display text-sm leading-none tracking-[0.08em] text-[#1d4f4c]">
              MATCHED!
            </span>
          </RibbonBanner>
        </motion.div>

        {stage !== "revealed" ? (
          <div className="px-match-reveal-hype relative flex w-full items-center justify-center">
            {stage === "merge" && (
              <>
                <motion.div
                  initial={{ x: -210, scale: 0.92, opacity: 0.75 }}
                  animate={{ x: 0, scale: 1, opacity: 1 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute flex h-48 w-36 items-center justify-center border-[3px] border-[#c4b5fd] bg-[#140e3d] p-3 shadow-[6px_6px_0_#04031a] sm:h-64 sm:w-52 sm:p-4"
                >
                  <img
                    src={hypeImgSrc}
                    alt=""
                    aria-hidden="true"
                    width={208}
                    height={256}
                    className={`pixelated h-full w-full object-contain ${
                      isClub ? "bg-[#f1efff] p-2" : ""
                    }`}
                  />
                </motion.div>

                <motion.div
                  initial={{ x: 210, scale: 0.92, opacity: 0.75 }}
                  animate={{ x: 0, scale: 1, opacity: 1 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute flex h-48 w-36 items-center justify-center border-[3px] border-[#5eead4] bg-[#140e3d] p-3 shadow-[6px_6px_0_#04031a] sm:h-64 sm:w-52 sm:p-4"
                >
                  <img
                    src={hypeImgSrc}
                    alt=""
                    aria-hidden="true"
                    width={208}
                    height={256}
                    className={`pixelated h-full w-full object-contain ${
                      isClub ? "bg-[#f1efff] p-2" : ""
                    }`}
                  />
                </motion.div>
              </>
            )}

            {stage === "hype" && (
              <div className="relative flex items-center justify-center">
                <motion.div
                  aria-hidden="true"
                  initial={{ scale: 0.85, opacity: 0.25 }}
                  animate={{ scale: [0.9, 1.38], opacity: [0.35, 0.95] }}
                  transition={{ duration: 0.68, ease: "easeOut" }}
                  className="pointer-events-none absolute h-56 w-44 bg-[#fff8c5]/35 blur-2xl sm:h-72 sm:w-60"
                />

                <motion.div
                  initial={{ scale: 1 }}
                  animate={{
                    x: [0, -14, 15, -18, 17, -13, 15, -16, 12, -8, 0],
                    y: [0, 9, -11, 12, -9, 10, -12, 8, -7, 4, 0],
                    scale: [1, 1.07, 1.03, 1.14, 1.09, 1.2, 1.15, 1.24, 1.32],
                  }}
                  transition={{ duration: 0.68, ease: "easeInOut" }}
                  className="relative flex h-52 w-40 items-center justify-center overflow-hidden border-[4px] border-[#fde68a] bg-[#161046] p-2.5 shadow-[0_0_52px_rgba(255,250,205,0.85)] sm:h-68 sm:w-56 sm:p-3"
                >
                  <img
                    src={hypeImgSrc}
                    alt=""
                    aria-hidden="true"
                    width={224}
                    height={272}
                    className={`pixelated h-full w-full object-contain ${
                      isClub ? "bg-[#f1efff] p-2" : ""
                    }`}
                  />
                  <motion.div
                    aria-hidden="true"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 0.22, 0.65, 1] }}
                    transition={{ duration: 0.66, times: [0, 0.35, 0.72, 1] }}
                    className="absolute inset-0 bg-white"
                  />
                </motion.div>
              </div>
            )}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 19 }}
            className="px-match-reveal-panel px-panel px-panel-gold relative grid w-full grid-cols-1 items-start gap-4 overflow-x-clip p-4 sm:gap-6 sm:p-6 md:grid-cols-[1.12fr_1fr] md:items-center"
          >
            {!prefersReduced && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
              >
                <motion.div
                  initial={{ scale: 0.35, opacity: 0.95 }}
                  animate={{ scale: 2.35, opacity: 0 }}
                  transition={{ duration: 0.55, ease: "easeOut" }}
                  className="h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border-[5px] border-[#fff8c5] bg-white/30"
                />
                {BURST_SPARKS.map((spark, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ x: 0, y: 0, scale: 1.4, opacity: 1 }}
                    animate={{ x: spark.x, y: spark.y, scale: 0, opacity: 0 }}
                    transition={{ duration: 0.68, ease: "easeOut" }}
                    style={{
                      width: spark.size,
                      height: spark.size,
                      backgroundColor: spark.color,
                    }}
                    className="absolute left-0 top-0"
                  />
                ))}
              </div>
            )}

            <div className="px-match-reveal-pair relative grid w-full max-w-full grid-cols-2 gap-2.5 sm:gap-4">
              <motion.figure
                initial={
                  prefersReduced ? false : { x: 96, scale: 0.45, opacity: 0 }
                }
                animate={{ x: 0, scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 270, damping: 20 }}
                className="px-match-reveal-frame flex min-w-0 flex-col overflow-hidden border-[3px] border-[#c4b5fd] bg-[#140e3d] shadow-[5px_5px_0_#04031a]"
              >
                <div
                  className={`px-match-reveal-media aspect-square w-full overflow-hidden ${
                    isClub ? "bg-[#f1efff]" : "bg-[#0e092b]"
                  }`}
                >
                  <img
                    src={card.imagePixel}
                    alt={`${card.title} pixel art`}
                    width={264}
                    height={264}
                    className="pixelated h-full w-full object-contain p-1.5 sm:p-2"
                  />
                </div>
                <figcaption className="border-t-[3px] border-[#6f59c9] bg-[#100c36] px-1.5 py-1.5 text-center font-pixel-soft text-[12px] uppercase tracking-wider text-[#e8bcf5] sm:px-2 sm:text-sm">
                  Pixel Art
                </figcaption>
              </motion.figure>

              <span
                aria-hidden="true"
                className="px-match-reveal-swap px-bevel px-bevel-gold-dark pointer-events-none absolute left-1/2 top-[42%] z-20 inline-flex -translate-x-1/2 -translate-y-1/2 items-center px-1.5 py-0.5 font-mono-num text-xs font-extrabold text-[#fde68a] sm:px-2"
              >
                ⇄
              </span>

              <motion.figure
                initial={
                  prefersReduced ? false : { x: -96, scale: 0.45, opacity: 0 }
                }
                animate={{ x: 0, scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 270, damping: 20 }}
                className="px-match-reveal-frame relative flex min-w-0 flex-col overflow-hidden border-[3px] border-[#f6d365] bg-[#140e3d] shadow-[0_0_28px_rgba(246,211,101,0.4),5px_5px_0_#241304] sm:border-[4px]"
              >
                <div className="flex shrink-0 justify-end border-b border-[#f6d365]/35 bg-[#100c36] px-1.5 py-1 sm:px-2">
                  <span className="font-pixel inline-flex items-center border-[2px] border-[#b8f4eb] bg-[#7ee0d2] px-2 py-0.5 text-[8px] uppercase leading-none text-[#1d4f4c] shadow-[2px_2px_0_#04031a] sm:text-[9px]">
                    REAL IMAGE!
                  </span>
                </div>
                <div className="px-match-reveal-media relative aspect-square w-full overflow-hidden bg-[#0e092b]">
                  <motion.img
                    initial={
                      prefersReduced
                        ? false
                        : { scale: 1.16, filter: "brightness(1.85)" }
                    }
                    animate={{ scale: 1, filter: "brightness(1)" }}
                    transition={{ duration: 0.42, ease: "easeOut" }}
                    src={card.imageReal}
                    alt={`${card.title} real image`}
                    width={400}
                    height={400}
                    className={`h-full w-full object-contain p-1.5 sm:p-2 ${
                      isClub ? "bg-white" : ""
                    }`}
                  />

                  {!prefersReduced && (
                    <motion.div
                      aria-hidden="true"
                      initial={{ x: "-140%", opacity: 0.85 }}
                      animate={{ x: "220%", opacity: 0 }}
                      transition={{
                        duration: 0.78,
                        delay: 0.14,
                        ease: "easeOut",
                      }}
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/75 to-transparent"
                    />
                  )}
                </div>
                <figcaption className="border-t-[3px] border-[#f6d365] bg-[#100c36] px-1.5 py-1.5 text-center font-pixel-soft text-[12px] uppercase tracking-wider text-[#fde68a] sm:px-2 sm:text-sm">
                  Real Photo
                </figcaption>
              </motion.figure>
            </div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.08 }}
              className="px-match-reveal-info flex w-full min-w-0 flex-col items-stretch text-left"
            >
              <p className="font-body text-[11px] font-bold uppercase tracking-[0.14em] text-[#c4b5fd] sm:text-xs">
                {categoryLabel}
              </p>

              <h2
                id="match-reveal-title"
                className="px-match-reveal-name mt-1.5 font-body text-[20px] font-extrabold leading-snug text-[#f8f7fc] sm:text-[22px] md:text-lg md:leading-relaxed"
              >
                {card.title}
              </h2>

              <p className="px-match-reveal-desc mt-2.5 font-body text-[15px] leading-relaxed text-[#e8e6fa] sm:mt-3 sm:text-base md:text-sm">
                {card.description}
              </p>

              <div className="mt-4 flex w-full justify-stretch sm:mt-5 md:justify-start">
                <GameButton
                  variant="teal"
                  size="md"
                  onClick={onContinue}
                  className="px-match-reveal-btn w-full max-w-none md:w-auto"
                >
                  {continueLabel}
                </GameButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
