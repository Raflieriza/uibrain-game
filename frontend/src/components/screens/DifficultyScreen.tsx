import { motion, useReducedMotion } from "framer-motion";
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

  return (
    <motion.section
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={prefersReduced ? undefined : { opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="mx-auto flex min-h-full w-full max-w-[1680px] flex-col justify-between overflow-x-clip px-4 py-5 sm:px-8 sm:py-6 [@media(min-width:768px)_and_(min-height:680px)]:h-full [@media(min-width:768px)_and_(min-height:680px)]:overflow-hidden lg:px-16 lg:py-8"
    >
      <header className="flex w-full shrink-0 items-center justify-start gap-4">
        <GameButton variant="rose" size="sm" onClick={onBack}>
          Change Mode
        </GameButton>
      </header>

      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="mt-3 text-center lg:mt-0"
      >
        <h1 className="font-display text-xl tracking-wider text-[#f8f7fc] drop-shadow-[4px_4px_0_#04031a] sm:text-2xl lg:text-3xl">
          DIFFICULTY LEVEL
        </h1>
      </motion.div>

      {/* Symmetric 3-column desktop grid keeps preview centered in the left zone across laptop sizes. */}
      <div className="my-auto mt-2 flex w-full flex-1 flex-col items-center gap-3 py-2 md:grid md:grid-cols-2 md:items-center md:gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(260px,380px)_minmax(0,1fr)] lg:gap-4 lg:py-2 xl:grid-cols-[minmax(0,1fr)_minmax(320px,440px)_minmax(0,1fr)]">
        <div className="order-1 flex w-full flex-col items-center justify-self-center gap-2 lg:gap-3">
          <div className="flex h-[38px] items-center justify-center gap-2.5 sm:h-[44px] sm:gap-3">
            <motion.span
              key={`badge-${difficulty}`}
              initial={prefersReduced ? false : { scale: 0.88 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 360, damping: 18 }}
              className="border-[3px] border-[#0a0c2e] px-3 py-1 font-arcade text-[24px] leading-none tracking-wider text-[#120b2e] shadow-[4px_4px_0_#04031a] sm:px-3.5 sm:text-[28px]"
              style={{ backgroundColor: diffMeta.accent }}
            >
              {diffMeta.totalCards} CARDS
            </motion.span>
            <span
              className="font-arcade text-[24px] leading-none tracking-wider text-white sm:text-[28px]"
              style={{
                textShadow:
                  "0 3px 0 #0a0c2e, 0 -2px 0 #0a0c2e, -2px 0 0 #0a0c2e, 2px 0 0 #0a0c2e",
              }}
            >
              {diffMeta.gridLabel}
            </span>
          </div>

          {/* Fixed-height slot prevents slider changes from shifting vertical alignment. */}
          <div className="flex min-h-[188px] w-full items-center justify-center sm:min-h-[228px] lg:min-h-[234px]">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 1.14, x: 42 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="px-panel relative mx-auto w-fit p-1.5 shadow-[5px_6px_0_#04031a] sm:p-2"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-30 transition-colors duration-200"
                style={{
                  background: `radial-gradient(circle at center, ${diffMeta.accent} 0%, transparent 72%)`,
                }}
              />

              <div className="relative border-2 border-white/12 bg-[#080622]/92 px-3.5 py-2.5 shadow-[inset_0_3px_8px_rgba(0,0,0,0.65)] sm:px-5 sm:py-3.5">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1 top-1 h-1.5 w-1.5 bg-white/35"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-1 top-1 h-1.5 w-1.5 bg-white/35"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1 left-1 h-1.5 w-1.5 bg-white/35"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1 right-1 h-1.5 w-1.5 bg-white/35"
                />

                {/* Keyed directly by difficulty so old cards unmount immediately with no slow exit linger. */}
                <div
                  key={difficulty}
                  className="relative z-10 mx-auto grid w-fit place-items-center gap-1.5 sm:gap-2"
                  style={{
                    gridTemplateColumns: `repeat(${diffMeta.cols}, minmax(0, 1fr))`,
                  }}
                >
                  {Array.from({ length: diffMeta.totalCards }).map((_, idx) => {
                    const isClub = theme === "CLUB";
                    return (
                      <motion.div
                        key={`${difficulty}-card-${idx}`}
                        initial={
                          prefersReduced
                            ? false
                            : {
                                opacity: 0,
                                scale: 0.65,
                                y: -8,
                                rotate: idx % 2 === 0 ? -6 : 6,
                              }
                        }
                        animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                        transition={{
                          delay: idx * 0.015,
                          type: "spring",
                          stiffness: 380,
                          damping: 20,
                        }}
                        className={`flex items-center justify-center overflow-hidden shadow-[2px_3px_0_#04031a] ${
                          isClub
                            ? "border-[2px] bg-[#141046]"
                            : "border border-white/25 bg-[#312878]"
                        } ${
                          difficulty === "HARD"
                            ? "h-[36px] w-[28px] sm:h-[48px] sm:w-[36px] lg:h-[50px] lg:w-[38px]"
                            : difficulty === "MEDIUM"
                              ? "h-[46px] w-[35px] sm:h-[58px] sm:w-[44px] lg:h-[62px] lg:w-[47px]"
                              : "h-[58px] w-[44px] sm:h-[74px] sm:w-[56px] lg:h-[78px] lg:w-[59px]"
                        }`}
                        style={
                          isClub ? { borderColor: diffMeta.accent } : undefined
                        }
                      >
                        <img
                          src={cardBackSrc}
                          alt=""
                          aria-hidden="true"
                          draggable={false}
                          className={`pixelated ${
                            isClub
                              ? "h-[76%] w-[76%] object-contain"
                              : "h-full w-full object-contain"
                          }`}
                        />
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </div>

          <div className="flex items-center justify-center gap-2.5 sm:gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-sm border-2 border-[#0a0c2e] bg-[#120e3d]/90 px-3 py-1.5 font-mono-num text-xs font-extrabold text-[#f8f7fc] shadow-[3px_3px_0_#04031a] sm:px-3.5 sm:text-sm">
              <Clock
                className="h-3.5 w-3.5 text-[#94a8f3]"
                aria-hidden="true"
              />
              {diffMeta.timeLimitSec}s
            </span>
            <span className="inline-flex items-center rounded-sm border-2 border-[#0a0c2e] bg-[#0e2d34]/90 px-3 py-1.5 font-mono-num text-xs font-extrabold text-[#c8fbf3] shadow-[3px_3px_0_#04031a] sm:px-3.5 sm:text-sm">
              MAX {baseMaxScore} PTS
            </span>
          </div>
        </div>

        {/* Positioned before the slider so companions sit cleanly above the arc across all screen widths. */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, scale: 0.94 }}
          animate={
            prefersReduced
              ? { opacity: 1 }
              : { opacity: 1, y: [0, -7, 0], rotate: [-0.6, 0.6, -0.6] }
          }
          transition={
            prefersReduced
              ? { duration: 0.2 }
              : {
                  opacity: { duration: 0.24 },
                  scale: { duration: 0.24 },
                  y: { duration: 4.2, repeat: Infinity, ease: "easeInOut" },
                  rotate: { duration: 4.2, repeat: Infinity, ease: "easeInOut" },
                }
          }
          className="relative z-10 order-3 -mb-6 flex items-end justify-center self-center md:col-span-2 lg:order-2 lg:col-span-1 lg:-mb-12 lg:self-end"
        >
          <img
            src="/images/ui/difficulty-characters.png"
            alt="UIBrain witch and scholar companions"
            width={1024}
            height={749}
            fetchPriority="high"
            draggable={false}
            className="pointer-events-none h-[180px] w-auto max-w-none select-none object-contain drop-shadow-[0_14px_26px_rgba(4,3,26,0.48)] sm:h-[265px] lg:h-[355px] xl:h-[445px] xl:max-h-[50vh]"
          />
        </motion.div>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.22 }}
          className="order-2 flex w-full max-w-[270px] flex-col items-center justify-center gap-2.5 justify-self-center lg:order-3"
        >
          <span className="rounded-sm border-2 border-[#0a0c2e] bg-[#120e3d]/90 px-4 py-1.5 font-pixel-soft text-[20px] leading-none tracking-wider text-[#dbe4ff] uppercase shadow-[3px_3px_0_#04031a] sm:text-[24px]">
            {modeMeta.title} · {diffMeta.pairs} Pairs
          </span>

          <GameButton
            variant="teal"
            size="lg"
            onClick={handleLaunch}
            className="w-full max-w-[250px] min-h-[50px] px-6 py-2 text-[24px] sm:min-h-[56px] sm:text-[28px]"
          >
            <Play
              className="mr-1.5 h-5 w-5 fill-current"
              aria-hidden="true"
            />
            START GAME
          </GameButton>
        </motion.div>
      </div>

      <div className="relative z-20 -mt-1 flex w-full justify-center pb-2 lg:-mt-2 lg:pb-2">
        <DifficultySlider value={difficulty} onChange={onChangeDifficulty} />
      </div>
    </motion.section>
  );
}
