import { motion, useReducedMotion } from "framer-motion";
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
  const prefersReduced = useReducedMotion();
  const windowSrc = WINDOW_ASSETS[mode.folder];
  const themeStyle = PORTAL_HIGHLIGHT[mode.folder];

  return (
    <motion.button
      type="button"
      initial={prefersReduced ? false : { opacity: 0, y: 14 }}
      animate={{
        opacity: 1,
        y: selected ? -6 : 0,
        scale: selected ? 1.04 : 1,
      }}
      transition={{
        delay: selected ? 0 : index * 0.08,
        type: "spring",
        stiffness: 240,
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
      className="group relative flex flex-col items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6d365] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0a0c2e]"
    >
      <div className="relative flex aspect-[3/4] w-[172px] items-center justify-center sm:w-[200px] lg:w-[240px]">
        {/* Expanding rotating sunburst rays emerging from behind the portal window on hover or press. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-[270px] w-[270px] -translate-x-1/2 -translate-y-1/2 scale-[0.55] opacity-0 transition-all duration-300 ease-out group-hover:scale-[1.28] group-hover:opacity-100 group-focus-visible:scale-[1.28] group-focus-visible:opacity-100 group-active:scale-[1.2] group-active:opacity-100 sm:h-[330px] sm:w-[330px] lg:h-[400px] lg:w-[400px]"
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
          className="font-arcade text-[26px] uppercase leading-none tracking-[0.1em] text-[#ffffff] transition-transform duration-200 group-hover:scale-105 sm:text-[30px] lg:text-[34px]"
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
  );
}
