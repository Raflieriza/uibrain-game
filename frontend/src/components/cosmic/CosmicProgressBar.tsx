interface CosmicProgressBarProps {
  percent: number;
  mode?: "smooth" | "linear";
  urgent?: boolean;
  paused?: boolean;
  centerLabel?: string;
  ariaLabel: string;
  role?: "progressbar" | "timer";
  className?: string;
}

export function CosmicProgressBar({
  percent,
  mode = "linear",
  urgent = false,
  paused = false,
  centerLabel,
  ariaLabel,
  role = "progressbar",
  className = "",
}: CosmicProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const shouldFlash = urgent && !paused;

  return (
    <div
      role={role}
      aria-label={ariaLabel}
      aria-valuemin={role === "progressbar" ? 0 : undefined}
      aria-valuemax={role === "progressbar" ? 100 : undefined}
      aria-valuenow={role === "progressbar" ? Math.round(clamped) : undefined}
      className={`relative flex w-full flex-col items-center gap-1.5 ${className}`}
    >
      {centerLabel && (
        <div className="flex items-center justify-center gap-2.5">
          <span
            className={`font-arcade text-[38px] leading-none tracking-[0.12em] transition-transform duration-150 ${
              shouldFlash
                ? "animate-timer-bounce text-[#fda4af]"
                : urgent
                  ? "text-[#fda4af]"
                  : "text-[#fef3c7]"
            }`}
            style={{
              textShadow:
                "0 3px 0 #0a0c2e, 0 -2px 0 #0a0c2e, -2px 0 0 #0a0c2e, 2px 0 0 #0a0c2e, 0 6px 14px rgba(4,3,26,0.55)",
            }}
          >
            {centerLabel}
          </span>
          {paused && (
            <span className="border-2 border-[#0a0c2e] bg-[#f6d57a] px-2 py-0.5 font-pixel text-[9px] text-[#4e2f0a] shadow-[2px_2px_0_#0a0c2e]">
              PAUSED
            </span>
          )}
        </div>
      )}

      <div
        className={`px-progress-shell px-corners-sm w-full ${
          shouldFlash ? "is-urgent-flash" : ""
        }`}
      >
        <div
          className={`px-progress-fill relative ${urgent ? "is-urgent" : ""} ${
            mode === "smooth"
              ? "will-change-[width]"
              : "transition-[width] duration-1000 ease-linear"
          }`}
          style={{ width: `${Math.max(4, clamped)}%` }}
        >
          <div
            aria-hidden="true"
            className="animate-bar-sheen absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "repeating-linear-gradient(-45deg, rgba(255,255,255,0.35) 0 4px, transparent 4px 10px)",
              backgroundSize: "24px 24px",
            }}
          />
        </div>
        <div aria-hidden="true" className="px-progress-segments" />
      </div>
    </div>
  );
}
