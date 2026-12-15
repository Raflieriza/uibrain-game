import type { ReactNode } from "react";

interface GameBadgeProps {
  children: ReactNode;
  tone?: "teal" | "gold" | "lavender";
  className?: string;
}

const TONE_META = {
  teal: {
    bevelClass: "px-bevel-teal-dark",
    text: "#ccfbf1",
  },
  gold: {
    bevelClass: "px-bevel-gold-dark",
    text: "#fde68a",
  },
  lavender: {
    bevelClass: "px-bevel-indigo",
    text: "#f5ebff",
  },
};

export function GameBadge({
  children,
  tone = "teal",
  className = "",
}: GameBadgeProps) {
  const palette = TONE_META[tone];

  return (
    <span
      className={`px-bevel inline-flex min-h-[30px] items-center justify-center whitespace-nowrap px-3.5 py-1 font-pixel-soft text-sm tracking-wider ${palette.bevelClass} ${className}`}
      style={{ color: palette.text }}
    >
      {children}
    </span>
  );
}
