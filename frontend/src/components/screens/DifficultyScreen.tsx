import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Clock, Play } from "lucide-react";
import {
  DIFFICULTY_OPTIONS,
  MODE_BY_KEY,
  estimateScore,
  type DifficultyKey,
  type ThemeKey,
} from "../../types/game";
import { playGameStart } from "../../utils/sound";
import { DifficultySlider } from "../game/DifficultySlider";
import { GameButton } from "../game/GameButton";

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
  const modeMeta = MODE_BY_KEY[theme];
  const baseMaxScore = estimateScore(diffMeta.pairs, 0, difficulty);
  const cardBackSrc = THEME_CARD_BACK[theme];

  const handleLaunch = () => {
    playGameStart();
    onStartGame();
  };

  const previewCardClass =
    difficulty === "HARD"
      ? "h-[30px] w-[24px] sm:h-[34px] sm:w-[27px] lg:h-[52px] lg:w-[42px]"
      : difficulty === "MEDIUM"
        ? "h-[36px] w-[28px] sm:h-[40px] sm:w-[32px] lg:h-[64px] lg:w-[50px]"
        : "h-[44px] w-[34px] sm:h-[48px] sm:w-[38px] lg:h-[78px] lg:w-[62px]";

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      aria-label="Difficulty Level"
      className="px-difficulty mx-auto flex h-[100dvh] h-[100svh] w-full max-w-[1760px] flex-col overflow-hidden px-4 py-2.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-5 sm:py-3 lg:px-16 lg:py-6"
    >
      <header className="relative z-10 flex shrink-0 items-center justify-between gap-2 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-4">
        <div className="justify-self-start">
          <GameButton
            variant="rose"
            size="sm"
            onClick={onBack}
            className="min-h-[40px] px-3 text-[18px] lg:min-h-[44px] lg:px-5 lg:text-[22px]"
          >
            CHANGE MODE
          </GameButton>
        </div>

        {/* Desktop keeps the title in the top header. */}
        <h1 className="hidden text-center font-display text-3xl leading-none tracking-wider text-[#f8f7fc] drop-shadow-[3px_3px_0_#04031a] lg:block">
          DIFFICULTY LEVEL
        </h1>

        <div aria-hidden="true" className="hidden lg:block" />
      </header>

      <div className="relative z-10 mt-1.5 flex min-h-0 w-full flex-1 flex-col justify-between gap-1.5 lg:mt-0 lg:grid lg:grid-cols-[410px_minmax(0,1fr)_340px] lg:items-center lg:gap-6 lg:justify-normal">
        {/* Characters */}
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : { y: [0, -5, 0], rotate: [-0.5, 0.5, -0.5] }
          }
          transition={
            prefersReduced
              ? undefined
              : { duration: 4.2, repeat: Infinity, ease: "easeInOut" }
          }
          className="order-1 flex min-h-0 shrink items-end justify-center lg:order-2 lg:self-end lg:-mb-16"
        >
          <img
            src="/images/ui/difficulty-characters.png"
            alt="UIBrain witch and scholar companions"
            width={1024}
            height={749}
            fetchPriority="high"
            draggable={false}
            className="h-[min(112px,13.5svh)] w-auto max-w-full select-none object-contain drop-shadow-[0_8px_16px_rgba(4,3,26,0.4)] sm:h-[min(132px,15svh)] lg:h-[490px] lg:max-h-[52vh]"
          />
        </motion.div>

        {/* Mobile: title sits between the companions and the curved difficulty bar. */}
        <h1 className="order-2 text-center font-display text-[clamp(1.05rem,4.2vw,1.5rem)] leading-none tracking-wider text-[#f8f7fc] drop-shadow-[3px_3px_0_#04031a] lg:hidden">
          DIFFICULTY LEVEL
        </h1>

        {/* Curved drag slider */}
        <div className="order-3 w-full shrink-0 lg:order-4 lg:col-span-3 lg:-mt-3 lg:pb-1">
          <DifficultySlider
            value={difficulty}
            onChange={onChangeDifficulty}
          />
        </div>

        {/* Board preview + stats */}
        <div className="order-4 mx-auto flex min-h-0 w-full max-w-[410px] flex-col items-center justify-center gap-1.5 lg:order-1 lg:gap-3.5">
          <div className="flex items-center justify-center gap-2">
            <motion.span
              key={`badge-${difficulty}`}
              initial={prefersReduced ? false : { scale: 0.88 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 360, damping: 18 }}
              className="border-[2px] border-[#0a0c2e] px-2.5 py-0.5 font-arcade text-[22px] leading-none tracking-wider text-[#120b2e] shadow-[3px_3px_0_#04031a] sm:border-[3px] sm:px-3 sm:text-[26px] lg:px-4 lg:py-1 lg:text-[34px] lg:shadow-[4px_4px_0_#04031a]"
              style={{ backgroundColor: diffMeta.accent }}
            >
              {diffMeta.totalCards} CARDS
            </motion.span>
            <span
              className="font-arcade text-[22px] leading-none tracking-wider text-white sm:text-[26px] lg:text-[34px]"
              style={{
                textShadow:
                  "0 3px 0 #0a0c2e, 0 -2px 0 #0a0c2e, -2px 0 0 #0a0c2e, 2px 0 0 #0a0c2e",
              }}
            >
              {diffMeta.gridLabel}
            </span>
          </div>

          <div
            className="grid w-full max-w-[min(280px,78vw)] shrink-0 place-items-center content-center gap-1 rounded-md border-[2px] border-[#c4b5fd]/60 bg-[#0d0a2e]/62 px-2 py-1.5 backdrop-blur-[4px] shadow-[0_8px_18px_rgba(4,3,26,0.32)] sm:max-w-[320px] sm:gap-1.5 sm:border-[3px] sm:px-3 sm:py-2 lg:h-[276px] lg:w-[356px] lg:max-w-[356px] lg:gap-2 lg:px-4 lg:py-3 lg:shadow-[0_12px_28px_rgba(4,3,26,0.38)]"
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
                          y: -8,
                          rotate: idx % 2 === 0 ? -8 : 8,
                        }
                  }
                  animate={
                    prefersReduced
                      ? { opacity: 1 }
                      : {
                          opacity: 1,
                          scale: 1,
                          y: [0, -2, 0],
                          rotate: 0,
                        }
                  }
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.45 }
                  }
                  transition={{
                    opacity: { delay: idx * 0.012, duration: 0.12 },
                    scale: {
                      delay: idx * 0.012,
                      type: "spring",
                      stiffness: 340,
                      damping: 18,
                    },
                    rotate: {
                      delay: idx * 0.012,
                      type: "spring",
                      stiffness: 300,
                      damping: 18,
                    },
                    y: prefersReduced
                      ? undefined
                      : {
                          delay: 0.2 + idx * 0.045,
                          duration: 2.2,
                          repeat: Infinity,
                          ease: "easeInOut",
                        },
                  }}
                  className={`flex items-center justify-center overflow-hidden border-[2px] bg-[#16124d] shadow-[2px_2px_0_#04031a] lg:shadow-[3px_3px_0_#04031a] ${previewCardClass}`}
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

          <div className="flex items-center justify-center gap-2">
            <span className="inline-flex min-h-[34px] items-center gap-1 rounded-sm border-2 border-[#0a0c2e] bg-[#120e3d]/90 px-2.5 py-1 font-mono-num text-xs font-extrabold text-[#f8f7fc] shadow-[2px_2px_0_#04031a] sm:min-h-[40px] sm:px-3 sm:text-sm lg:text-base lg:shadow-[3px_3px_0_#04031a]">
              <Clock
                className="h-3 w-3 text-[#94a8f3] sm:h-3.5 sm:w-3.5"
                aria-hidden="true"
              />
              {diffMeta.timeLimitSec}s
            </span>
            <span className="inline-flex min-h-[34px] items-center rounded-sm border-2 border-[#0a0c2e] bg-[#0e2d34]/90 px-2.5 py-1 font-mono-num text-xs font-extrabold text-[#c8fbf3] shadow-[2px_2px_0_#04031a] sm:min-h-[40px] sm:px-3 sm:text-sm lg:text-base lg:shadow-[3px_3px_0_#04031a]">
              MAX {baseMaxScore} PTS
            </span>
          </div>
        </div>

        {/* Theme + start */}
        <div className="order-5 mx-auto flex w-full max-w-[340px] shrink-0 flex-col items-center justify-center gap-2 lg:order-3 lg:gap-3 lg:justify-self-center">
          <span className="rounded-sm border-2 border-[#0a0c2e] bg-[#120e3d]/90 px-3 py-1 text-center font-pixel-soft text-[18px] leading-none tracking-wider text-[#dbe4ff] uppercase shadow-[2px_2px_0_#04031a] sm:px-4 sm:text-[22px] lg:text-[26px] lg:shadow-[3px_3px_0_#04031a]">
            {modeMeta.title} · {diffMeta.pairs} Pairs
          </span>

          <GameButton
            variant="teal"
            size="lg"
            onClick={handleLaunch}
            className="!max-w-none min-h-[48px] w-full px-6 py-2 text-[24px] sm:min-h-[56px] sm:text-[28px] lg:min-h-[66px] lg:px-10 lg:py-3 lg:text-[34px]"
          >
            <Play
              className="mr-2 h-5 w-5 fill-current lg:mr-2.5 lg:h-6 lg:w-6"
              aria-hidden="true"
            />
            START GAME
          </GameButton>
        </div>
      </div>
    </motion.section>
  );
}
