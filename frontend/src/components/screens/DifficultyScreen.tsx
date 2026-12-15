import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Clock, Play } from "lucide-react";
import {
  DIFFICULTY_OPTIONS,
  MODE_OPTIONS,
  estimateScore,
  type DifficultyKey,
  type ThemeKey,
} from "../../types/game";
import { playGameStart } from "../../utils/sound";
import { CurvedDifficultySlider } from "../cosmic/CurvedDifficultySlider";
import { OrnateButton } from "../cosmic/OrnateButton";

interface DifficultyScreenProps {
  theme: ThemeKey;
  difficulty: DifficultyKey;
  onChangeDifficulty: (level: DifficultyKey) => void;
  onStartGame: () => void;
  onBack: () => void;
}

const THEME_CARD_BACK: Record<ThemeKey, string> = {
  LECTURER: "/images/ui/card-back-lecturers.png",
  LOCATION: "/images/ui/card-back-locations.png",
  CLUB: "/images/ui/card-back-clubs.png",
};

export function DifficultyScreen({
  theme,
  difficulty,
  onChangeDifficulty,
  onStartGame,
  onBack,
}: DifficultyScreenProps) {
  const prefersReduced = useReducedMotion();
  const diffMeta = DIFFICULTY_OPTIONS[difficulty];
  const modeMeta =
    MODE_OPTIONS.find((item) => item.key === theme) ?? MODE_OPTIONS[0];
  const baseMaxScore = estimateScore(diffMeta.pairs, 0, difficulty);
  const cardBackSrc = THEME_CARD_BACK[theme] ?? THEME_CARD_BACK.LOCATION;

  const handleLaunch = () => {
    playGameStart();
    onStartGame();
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="mx-auto flex h-[100dvh] w-full max-w-[1760px] flex-col justify-between overflow-hidden px-16 py-6"
    >
      <header className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="justify-self-start">
          <OrnateButton variant="rose" size="sm" onClick={onBack}>
            Change Mode
          </OrnateButton>
        </div>

        <div className="text-center">
          <h1 className="font-display text-3xl tracking-wider text-[#f8f7fc] drop-shadow-[3px_3px_0_#04031a]">
            DIFFICULTY LEVEL
          </h1>
        </div>

        <div aria-hidden="true" />
      </header>

      {/* Fixed column sizing prevents sliding between difficulties from shifting surrounding UI */}
      <div className="my-auto grid w-full flex-1 grid-cols-[410px_minmax(0,1fr)_340px] items-center gap-6">
        <div className="flex w-[410px] flex-col items-center gap-3.5">
          <div className="flex h-[46px] items-center justify-center gap-3">
            <motion.span
              key={`badge-${difficulty}`}
              initial={prefersReduced ? false : { scale: 0.88 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 360, damping: 18 }}
              className="border-[3px] border-[#0a0c2e] px-4 py-1 font-arcade text-[34px] leading-none tracking-wider text-[#120b2e] shadow-[4px_4px_0_#04031a]"
              style={{ backgroundColor: diffMeta.accent }}
            >
              {diffMeta.totalCards} CARDS
            </motion.span>
            <span
              className="font-arcade text-[34px] leading-none tracking-wider text-white"
              style={{
                textShadow:
                  "0 3px 0 #0a0c2e, 0 -2px 0 #0a0c2e, -2px 0 0 #0a0c2e, 2px 0 0 #0a0c2e",
              }}
            >
              {diffMeta.gridLabel}
            </span>
          </div>

          <div
            className="grid h-[276px] w-[356px] shrink-0 place-items-center content-center gap-2 rounded-md border-[3px] border-[#c4b5fd]/60 bg-[#0d0a2e]/62 px-4 py-3 backdrop-blur-[4px] shadow-[0_12px_28px_rgba(4,3,26,0.38)]"
            style={{
              gridTemplateColumns: `repeat(${diffMeta.cols}, minmax(0, 1fr))`,
            }}
          >
            <AnimatePresence mode="popLayout">
              {Array.from({ length: diffMeta.totalCards }).map((_, idx) => (
                <motion.div
                  key={`${difficulty}-card-${idx}`}
                  initial={
                    prefersReduced
                      ? { opacity: 1 }
                      : {
                          opacity: 0,
                          scale: 0.45,
                          y: -12,
                          rotate: idx % 2 === 0 ? -10 : 10,
                        }
                  }
                  animate={
                    prefersReduced
                      ? { opacity: 1 }
                      : {
                          opacity: 1,
                          scale: 1,
                          y: [0, -3, 0],
                          rotate: 0,
                        }
                  }
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.45 }
                  }
                  transition={{
                    opacity: { delay: idx * 0.016, duration: 0.14 },
                    scale: {
                      delay: idx * 0.016,
                      type: "spring",
                      stiffness: 340,
                      damping: 18,
                    },
                    rotate: {
                      delay: idx * 0.016,
                      type: "spring",
                      stiffness: 300,
                      damping: 18,
                    },
                    y: prefersReduced
                      ? undefined
                      : {
                          delay: 0.25 + idx * 0.055,
                          duration: 2.2,
                          repeat: Infinity,
                          ease: "easeInOut",
                        },
                  }}
                  className={`flex items-center justify-center overflow-hidden border-[2px] bg-[#16124d] shadow-[3px_3px_0_#04031a] ${
                    difficulty === "HARD"
                      ? "h-[52px] w-[42px]"
                      : difficulty === "MEDIUM"
                        ? "h-[64px] w-[50px]"
                        : "h-[78px] w-[62px]"
                  }`}
                  style={{ borderColor: diffMeta.accent }}
                >
                  <img
                    src={cardBackSrc}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pixelated h-[78%] w-[78%] object-contain"
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-sm border-2 border-[#0a0c2e] bg-[#120e3d]/90 px-3.5 py-1.5 font-mono-num text-base font-extrabold text-[#f8f7fc] shadow-[3px_3px_0_#04031a]">
              <Clock
                className="h-3.5 w-3.5 text-[#94a8f3]"
                aria-hidden="true"
              />
              {diffMeta.timeLimitSec}s
            </span>
            <span className="inline-flex items-center rounded-sm border-2 border-[#0a0c2e] bg-[#0e2d34]/90 px-3.5 py-1.5 font-mono-num text-base font-extrabold text-[#c8fbf3] shadow-[3px_3px_0_#04031a]">
              MAX {baseMaxScore} PTS
            </span>
          </div>
        </div>

        {/* Enlarged UIBrain companions sitting closely on top of the cosmic slider arc */}
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : { y: [0, -8, 0], rotate: [-0.6, 0.6, -0.6] }
          }
          transition={
            prefersReduced
              ? undefined
              : { duration: 4.2, repeat: Infinity, ease: "easeInOut" }
          }
          className="relative z-10 -mb-16 flex items-end justify-center self-end"
        >
          <img
            src="/images/ui/difficulty-characters.png"
            alt="UIBrain witch and scholar companions"
            width={1024}
            height={749}
            fetchPriority="high"
            draggable={false}
            className="h-[490px] max-h-[52vh] w-auto select-none object-contain drop-shadow-[0_14px_26px_rgba(4,3,26,0.48)]"
          />
        </motion.div>

        <div className="flex w-[340px] flex-col items-center justify-center gap-3 justify-self-center">
          <span className="rounded-sm border-2 border-[#0a0c2e] bg-[#120e3d]/90 px-4 py-1.5 font-pixel-soft text-[26px] leading-none tracking-wider text-[#dbe4ff] uppercase shadow-[3px_3px_0_#04031a]">
            {modeMeta.title} · {diffMeta.pairs} Pairs
          </span>

          <OrnateButton
            variant="ice"
            size="lg"
            onClick={handleLaunch}
            className="!max-w-none min-h-[66px] px-10 py-3 text-[34px]"
          >
            <Play className="mr-2.5 h-6 w-6 fill-current" aria-hidden="true" />
            START GAME
          </OrnateButton>
        </div>
      </div>

      <div className="relative z-20 -mt-3 flex w-full justify-center pb-1">
        <CurvedDifficultySlider
          value={difficulty}
          onChange={onChangeDifficulty}
        />
      </div>
    </motion.section>
  );
}
