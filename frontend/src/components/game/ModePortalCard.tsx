import { ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import type { ModeOption } from "../../types/game";
import { playClick, playHover } from "../../utils/sound";

interface ModePortalCardProps {
  mode: ModeOption;
  index: number;
  selected: boolean;
  onSelect: (mode: ModeOption) => void;
}

const WINDOW_ASSETS: Record<ModeOption["folder"], string> = {
  lecturers: "/images/ui/window-lecturers.png",
  locations: "/images/ui/window-locations.png",
  clubs: "/images/ui/window-clubs.png",
};

const PORTAL_HIGHLIGHT: Record<
  ModeOption["folder"],
  { glow: string; line: string }
> = {
  lecturers: { glow: "rgba(126, 224, 210, 0.52)", line: "#7ee0d2" },
  locations: { glow: "rgba(148, 168, 243, 0.52)", line: "#94a8f3" },
  clubs: { glow: "rgba(184, 147, 234, 0.52)", line: "#b893ea" },
};

export function ModePortalCard({
  mode,
  index,
  selected,
  onSelect,
}: ModePortalCardProps) {
  const windowSrc = WINDOW_ASSETS[mode.folder];
  const themeStyle = PORTAL_HIGHLIGHT[mode.folder];

  return (
    <>
      {/* Mobile: horizontal list panel matching the Select Mode reference. */}
      <motion.button
        type="button"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: index * 0.06,
          type: "spring",
          stiffness: 240,
          damping: 22,
        }}
        whileTap={{ scale: 0.985 }}
        onClick={() => {
          playClick();
          onSelect(mode);
        }}
        aria-pressed={selected}
        aria-label={`${mode.title}. ${mode.blurb}`}
        className={`px-mode-row group relative flex min-h-[148px] w-full items-center gap-3 rounded-md border-2 px-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7ee0d2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#16124a] lg:hidden ${
          selected
            ? "border-[#c4b5fd] bg-[#1a1548]/92 shadow-[0_0_0_2px_rgba(126,224,210,0.35),4px_4px_0_#04031a]"
            : "border-[#c4b5fd]/70 bg-[#16124a]/78 shadow-[3px_3px_0_#04031a]"
        }`}
      >
        <div className="flex h-[128px] w-[86px] shrink-0 items-center justify-center">
          <img
            src={windowSrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            width={552}
            height={878}
            className="pixelated h-full w-full object-contain"
            style={{
              filter: selected
                ? `brightness(1.06) drop-shadow(0 0 10px ${themeStyle.glow})`
                : undefined,
            }}
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 py-1">
          <span
            className="font-arcade text-[28px] uppercase leading-none tracking-[0.08em] text-[#ffffff]"
            style={{
              textShadow:
                "0 3px 0 #0a0c2e, 0 -2px 0 #0a0c2e, -2px 0 0 #0a0c2e, 2px 0 0 #0a0c2e",
            }}
          >
            {mode.title}
          </span>
          <span
            aria-hidden="true"
            className="h-[3px] w-12"
            style={{
              backgroundColor: "#7ee0d2",
              boxShadow: "0 2px 0 #0a0c2e",
            }}
          />
          <span className="font-body text-[13.5px] font-semibold leading-snug text-[#f0eefc]">
            {mode.blurb}
          </span>
        </div>

        <ChevronRight
          aria-hidden="true"
          className="h-7 w-7 shrink-0 text-[#f8f7fc] drop-shadow-[2px_2px_0_#04031a]"
          strokeWidth={2.75}
        />
      </motion.button>

      {/* Desktop: original vertical portal cards. */}
      <motion.button
        type="button"
        initial={{ opacity: 0, y: 14 }}
        animate={{
          opacity: 1,
          y: selected ? -6 : 0,
          scale: selected ? 1.04 : 1,
        }}
        transition={{
          delay: selected ? 0 : index * 0.08,
          type: "spring",
          stiffness: 210,
          damping: 20,
        }}
        whileHover={{ y: -10, scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
        onMouseEnter={() => playHover()}
        onClick={() => {
          playClick();
          onSelect(mode);
        }}
        aria-pressed={selected}
        className="group relative hidden flex-col items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7ee0d2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#16124a] lg:flex"
      >
        <div className="relative flex aspect-[3/4] w-[240px] items-center justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 scale-[0.55] opacity-0 transition-all duration-300 ease-out group-hover:scale-[1.28] group-hover:opacity-100 group-focus-visible:scale-[1.28] group-focus-visible:opacity-100"
          >
            <img
              src="/images/ui/match-glow-rays.png"
              alt=""
              width={400}
              height={400}
              draggable={false}
              className="pixelated h-full w-full animate-[spin_6s_linear_infinite] object-contain [filter:brightness(1.18)_saturate(1.6)_drop-shadow(0_0_20px_rgba(255,220,100,0.95))] [mask-image:radial-gradient(circle,black_64%,transparent_95%)]"
            />
          </div>

          <img
            src={windowSrc}
            alt={mode.title}
            draggable={false}
            width={552}
            height={878}
            className="pixelated relative z-10 h-full w-full object-contain transition-[filter] duration-200 group-hover:brightness-108"
            style={{
              filter: selected
                ? `brightness(1.06) drop-shadow(0 0 16px ${themeStyle.glow})`
                : undefined,
            }}
          />
        </div>

        <div className="relative z-10 flex flex-col items-center">
          <span
            className="font-arcade text-[34px] uppercase leading-none tracking-[0.1em] text-[#ffffff] transition-transform duration-200 group-hover:scale-105"
            style={{
              textShadow:
                "0 3px 0 #0a0c2e, 0 -2px 0 #0a0c2e, -2px 0 0 #0a0c2e, 2px 0 0 #0a0c2e, 0 8px 18px rgba(4,3,26,0.72)",
            }}
          >
            {mode.title}
          </span>
          <span
            aria-hidden="true"
            className="mt-1.5 h-[3px] transition-all duration-200 group-hover:w-32"
            style={{
              width: selected ? "8rem" : "4rem",
              backgroundColor: themeStyle.line,
              boxShadow: "0 2px 0 #0a0c2e",
            }}
          />
        </div>
      </motion.button>
    </>
  );
}
