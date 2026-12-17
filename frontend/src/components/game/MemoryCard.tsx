import { useEffect, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import type { DeckCard, ThemeKey } from "../../types/game";

interface MemoryCardProps {
  card: DeckCard;
  index: number;
  cols: number;
  totalCards: number;
  isFlipped: boolean;
  isMatched: boolean;
  isMismatched?: boolean;
  onFlip: (card: DeckCard) => void;
}

const THEME_BACK_META: Record<
  ThemeKey,
  { src: string; border: string; glow: string; fullBleed?: boolean }
> = {
  LECTURER: {
    src: "/images/ui/card-back-lecturers.png",
    border: "border-[#7ee0d2]/60",
    glow: "from-[#5b4db8] via-[#6a6ad0] to-[#8aa0e8]",
    fullBleed: true,
  },
  LOCATION: {
    src: "/images/ui/card-back-locations.png",
    border: "border-[#94a8f3]/60",
    glow: "from-[#5b4db8] via-[#6a6ad0] to-[#8aa0e8]",
    fullBleed: true,
  },
  CLUB: {
    src: "/images/ui/card-back-clubs.png",
    border: "border-[#b893ea]/60",
    glow: "from-[#4f2e82]/35 via-[#12103a] to-[#0a0826]",
  },
};

export function MemoryCard({
  card,
  index,
  cols,
  totalCards,
  isFlipped,
  isMatched,
  isMismatched = false,
  onFlip,
}: MemoryCardProps) {
  const prefersReduced = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);
  const revealed = isFlipped || isMatched;
  const backTheme = THEME_BACK_META[card.theme];
  const frontImgSrc = card.imageCard || card.imagePixel;
  const hasCustomCardFrame = Boolean(card.imageCard);
  const isClub = card.theme === "CLUB" && !hasCustomCardFrame;

  // Offset every card toward the center of the board so dealing springs outward from one stack.
  const col = index % cols;
  const row = Math.floor(index / cols);
  const rows = Math.max(1, Math.ceil(totalCards / cols));
  const dealFromX = ((cols - 1) / 2 - col) * 76;
  const dealFromY = ((rows - 1) / 2 - row) * 96;
  const dealRotate = ((index % 5) - 2) * 3.5;

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const tiltY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-4, 4]), {
    stiffness: 320,
    damping: 24,
  });
  const tiltX = useSpring(useTransform(pointerY, [-0.5, 0.5], [4, -4]), {
    stiffness: 320,
    damping: 24,
  });

  useEffect(() => {
    if (revealed) {
      setIsHovered(false);
      pointerX.set(0);
      pointerY.set(0);
    }
  }, [revealed, pointerX, pointerY]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || revealed || prefersReduced) return;
    setIsHovered(true);
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const resetTilt = () => {
    setIsHovered(false);
    pointerX.set(0);
    pointerY.set(0);
  };

  const faceBorder = isMismatched
    ? "border-[#fb7185] shadow-[4px_4px_0_#3a1020]"
    : isMatched
      ? "border-[#2dd4bf] shadow-[4px_4px_0_#05352f]"
      : "border-[#f8f7fc] shadow-[4px_4px_0_#04031a]";

  return (
    <motion.div
      initial={
        prefersReduced
          ? { opacity: 1 }
          : {
              opacity: 0,
              x: dealFromX,
              y: dealFromY,
              scale: 0.45,
              rotate: dealRotate,
            }
      }
      animate={{
        opacity: 1,
        y: 0,
        rotate: 0,
        scale: isMatched ? [1, 1.05, 1] : 1,
        x: isMismatched ? [0, -6, 6, -4, 4, 0] : 0,
      }}
      transition={{
        opacity: { delay: index * 0.025, duration: 0.16 },
        x: isMismatched
          ? { delay: 0.2, duration: 0.36, ease: "easeInOut" }
          : {
              delay: index * 0.025,
              type: "spring",
              stiffness: 230,
              damping: 21,
            },
        y: {
          delay: index * 0.025,
          type: "spring",
          stiffness: 230,
          damping: 21,
        },
        rotate: {
          delay: index * 0.025,
          type: "spring",
          stiffness: 230,
          damping: 20,
        },
        scale: isMatched
          ? { duration: 0.34, ease: "easeOut" }
          : {
              delay: index * 0.025,
              type: "spring",
              stiffness: 230,
              damping: 20,
            },
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      className="group relative h-full w-full"
    >
      {/* Keep perspective and hit-area on a stationary button so 3D tilt/scale never flickers or flattens. */}
      <button
        type="button"
        onClick={() => onFlip(card)}
        disabled={revealed}
        className={`perspective-1000 relative h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6d365] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0c2e] ${
          revealed ? "cursor-default" : "cursor-pointer"
        }`}
        aria-label={
          revealed ? card.title : `Face-down card number ${index + 1}`
        }
      >
        <motion.div
          style={
            !revealed && !prefersReduced
              ? {
                  rotateX: tiltX,
                  rotateY: tiltY,
                  transformStyle: "preserve-3d",
                }
              : { transformStyle: "preserve-3d" }
          }
          animate={{
            scale: !revealed && isHovered && !prefersReduced ? 1.03 : 1,
          }}
          transition={{ type: "spring", stiffness: 320, damping: 22 }}
          className="pointer-events-none h-full w-full"
        >
          <motion.div
            animate={{ rotateY: revealed ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="preserve-3d relative h-full w-full will-change-transform"
          >
            <div
              className={`backface-hidden absolute inset-0 flex items-center justify-center overflow-hidden bg-gradient-to-b ${backTheme.glow} shadow-[4px_4px_0_#04031a] [transform:rotateY(0deg)_translateZ(1px)] ${
                backTheme.fullBleed
                  ? "border-0"
                  : "px-corners border-[3px] border-[#c4b5fd]"
              }`}
            >
              {!backTheme.fullBleed && (
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-[6px] border-2 ${backTheme.border}`}
                />
              )}
              <img
                src={backTheme.src}
                alt=""
                aria-hidden="true"
                fetchPriority="high"
                loading="eager"
                decoding="sync"
                draggable={false}
                width={180}
                height={240}
                className={`${
                  backTheme.fullBleed
                    ? "pixelated relative z-10 h-full w-full object-contain"
                    : "pixelated relative z-10 h-[76%] w-[76%] object-contain drop-shadow-[0_4px_10px_rgba(4,3,26,0.8)]"
                } transition-[filter] duration-150 ${
                  revealed ? "" : "group-hover:brightness-110"
                }`}
              />
            </div>

            <div
              className={`backface-hidden px-corners absolute inset-0 flex flex-col overflow-hidden border-[3px] [transform:rotateY(180deg)_translateZ(1px)] ${
                hasCustomCardFrame
                  ? "bg-[#3d3089]"
                  : isClub
                    ? "bg-[#f1efff]"
                    : "bg-[#100c36]"
              } ${faceBorder}`}
            >
              <div className="relative flex-1 overflow-hidden">
                <img
                  src={frontImgSrc}
                  alt={card.title}
                  width={320}
                  height={420}
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  draggable={false}
                  className={`pixelated h-full w-full ${
                    hasCustomCardFrame
                      ? "object-cover object-top"
                      : isClub
                        ? "object-contain p-2"
                        : "object-cover object-center"
                  }`}
                />

                {isMatched && (
                  <span
                    aria-hidden="true"
                    className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center border-2 border-[#0b363a] bg-[#2dd4bf] text-[#091c22] shadow-[2px_2px_0_#05352f]"
                  >
                    <svg viewBox="0 0 16 16" width={12} height={12} fill="none">
                      <path
                        d="M3 8 L6 11 L13 4"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="square"
                      />
                    </svg>
                  </span>
                )}

                {isMismatched && (
                  <span
                    aria-hidden="true"
                    className="absolute left-1.5 top-1.5 h-2 w-2 bg-[#fb7185] shadow-[6px_0_0_#fb7185,0_6px_0_#fb7185,6px_6px_0_#fb7185]"
                  />
                )}
              </div>

              {!hasCustomCardFrame && (
                <div className="border-t-[2px] border-[#6f59c9]/70 bg-[#12103a] px-1.5 py-1 text-center sm:border-t-[3px] sm:px-2 sm:py-1.5">
                  <p className="truncate font-body text-[10px] font-extrabold text-[#f8f7fc] sm:text-xs">
                    {card.title}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      </button>
    </motion.div>
  );
}
