import { Gradient } from "../ui/gradient";

const GRADIENT_COLORS = [
  "#2c34c8",
  "#ffffff",
  "#7df7e0",
  "#f4b5ff",
  "#ffffff",
  "#745be8",
  "#2c34c8",
];

export function GradientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#2c34c8]"
    >
      <Gradient
        colors={GRADIENT_COLORS}
        angle={135}
        scale={1.85}
        warp={1.55}
        detail={0.75}
        flow={0.75}
        speed={0.85}
        softness={1}
        contrast={1.1}
        intensity={2}
        grain={0.06}
        quality={0.75}
        className="h-full w-full bg-[#2c34c8] dark:bg-[#2c34c8]"
      />
    </div>
  );
}
