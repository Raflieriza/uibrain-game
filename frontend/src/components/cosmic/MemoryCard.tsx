import { useState } from "react";
import { motion } from "framer-motion";
import type { DeckCard, ThemeKey } from "../../types/game";

interface MemoryCardProps {
  card: DeckCard;
  index: number;
  isFlipped: boolean;
  isMatched: boolean;
  isMismatched?: boolean;
  isCompact?: boolean;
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
  isFlipped,
  isMatched,
  isMismatched = false,
  isCompact = false,
  onFlip,
}: MemoryCardProps) {
  const [imgError, setImgError] = useState(false);
  const revealed = isFlipped || isMatched;
  const backTheme = THEME_BACK_META[card.theme] ?? THEME_BACK_META.LOCATION;
  const frontImgSrc = card.imageCard || card.imagePixel;
  const hasCustomCardFrame = Boolean(card.imageCard);
  const isClub = card.theme === "CLUB" && !hasCustomCardFrame;

  const faceBorder = isMismatched
    ? "border-[#fb7185] shadow-[4px_4px_0_#3a1020]"
    : isMatched
      ? "border-[#2dd4bf] shadow-[4px_4px_0_#05352f]"
      : "border-[#f8f7fc] shadow-[4px_4px_0_#04031a]";

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, rotateY: -40, scale: 0.9 }}
      animate={{
        opacity: 1,
        y: 0,
        rotateY: 0,
        scale: isMatched ? [1, 1.05, 1] : 1,
        x: isMismatched ? [0, -6, 6, -4, 4, 0] : 0,
      }}
      transition={{
        opacity: { delay: index * 0.018, duration: 0.2 },
        y: { delay: index * 0.018, type: "spring", stiffness: 220, damping: 20 },
        rotateY: {
          delay: index * 0.018,
          type: "spring",
          stiffness: 220,
          damping: 20,
        },
        scale: isMatched
          ? { duration: 0.34, ease: "easeOut" }
          : {
              delay: index * 0.018,
              type: "spring",
              stiffness: 220,
              damping: 20,
            },
        x: isMismatched
          ? { delay: 0.2, duration: 0.36, ease: "easeInOut" }
          : { duration: 0.12 },
      }}
      className="perspective-1000 h-full w-full"
    >
      <motion.button
        type="button"
        onClick={() => onFlip(card)}
        disabled={revealed}
        whileHover={revealed ? undefined : { y: -4 }}
        whileTap={revealed ? undefined : { scale: 0.97 }}
        animate={{ rotateY: revealed ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className={`preserve-3d relative h-full w-full ${
          revealed ? "" : "hover:brightness-110"
        }`}
        aria-label={
          revealed
            ? `${card.title}, ${card.category}`
            : `Face-down card number ${index + 1}`
        }
      >
        <div
          className={`backface-hidden absolute inset-0 flex items-center justify-center overflow-hidden bg-gradient-to-b ${backTheme.glow} shadow-[4px_4px_0_#04031a] ${
            backTheme.fullBleed
              ? "border-0"
              : "border-[3px] border-[#c4b5fd] px-corners"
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
            draggable={false}
            width={180}
            height={240}
            className={
              backTheme.fullBleed
                ? "pixelated relative z-10 h-full w-full object-contain"
                : "pixelated relative z-10 h-[76%] w-[76%] object-contain drop-shadow-[0_4px_10px_rgba(4,3,26,0.8)]"
            }
          />
        </div>

        <div
          className={`backface-hidden rotate-y-180 absolute inset-0 flex flex-col overflow-hidden border-[3px] px-corners ${
            hasCustomCardFrame
              ? "bg-[#3d3089]"
              : isClub
                ? "bg-[#f1efff]"
                : "bg-[#100c36]"
          } ${faceBorder}`}
        >
          <div className="relative flex-1 overflow-hidden">
            {!imgError ? (
              <img
                src={frontImgSrc}
                alt={card.title}
                width={320}
                height={420}
                draggable={false}
                onError={() => setImgError(true)}
                className={`pixelated h-full w-full ${
                  hasCustomCardFrame
                    ? "object-cover object-top"
                    : isClub
                      ? "object-contain p-2"
                      : "object-cover object-center"
                }`}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#1b1242] p-2 text-center text-xs font-bold text-[#99f6e4]">
                {card.title}
              </div>
            )}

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

          <div
            className={`border-t-[3px] border-[#6f59c9] bg-[#12103a] px-1.5 text-center ${
              isCompact ? "py-1" : "py-1.5"
            }`}
          >
            <p className="truncate font-pixel-soft text-base text-[#f8f7fc]">
              {card.title}
            </p>
          </div>
        </div>
      </motion.button>
    </motion.div>
  );
}
