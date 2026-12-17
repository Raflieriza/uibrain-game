import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface MascotEmblemProps {
  className?: string;
}

export function MascotEmblem({ className }: MascotEmblemProps) {
  const uid = useId();
  const shouldReduceMotion = useReducedMotion();
  const topArcId = `${uid}-top-arc`;
  const bottomArcId = `${uid}-bottom-arc`;
  const mascotSrc = shouldReduceMotion
    ? "/images/ui/mascot-still.png"
    : "/images/ui/mascot-loop.webp";

  return (
    <motion.div
      animate={shouldReduceMotion ? undefined : { y: [0, -4, 0] }}
      transition={
        shouldReduceMotion
          ? undefined
          : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
      }
      className={cn(
        "relative flex h-44 w-44 shrink-0 select-none items-center justify-center sm:h-52 sm:w-52 lg:h-64 lg:w-64",
        className,
      )}
    >
      <img
        src={mascotSrc}
        alt="UIBrain Mascot"
        width={320}
        height={320}
        fetchPriority="high"
        draggable={false}
        className="relative z-10 h-[76%] w-[76%] object-contain drop-shadow-[0_6px_12px_rgba(10,8,36,0.45)]"
      />

      <svg
        viewBox="0 0 260 260"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
      >
        <defs>
          <path id={topArcId} d="M 60 100 A 68 68 0 0 1 118 58" />
          <path id={bottomArcId} d="M 48 192 A 92 92 0 0 0 212 192" />
        </defs>

        <motion.g
          animate={
            shouldReduceMotion
              ? undefined
              : { y: [0, -2, 0], rotate: [-1.2, 1.2, -1.2] }
          }
          transition={
            shouldReduceMotion
              ? undefined
              : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
          }
          style={{ transformOrigin: "92px 76px" }}
        >
          <text
            fill="#ffffff"
            stroke="#0a0c2e"
            strokeWidth="4.5"
            paintOrder="stroke"
            fontFamily="'Press Start 2P', monospace"
            fontSize="17"
            letterSpacing="4"
          >
            <textPath
              href={`#${topArcId}`}
              startOffset="50%"
              textAnchor="middle"
            >
              UI
            </textPath>
          </text>
        </motion.g>

        <motion.g
          animate={
            shouldReduceMotion
              ? undefined
              : { y: [0, 3, 0], scale: [1, 1.03, 1] }
          }
          transition={
            shouldReduceMotion
              ? undefined
              : {
                  duration: 2.6,
                  delay: 0.25,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
          }
          style={{ transformOrigin: "130px 216px" }}
        >
          <text
            fill="#ffffff"
            stroke="#0a0c2e"
            strokeWidth="4.5"
            paintOrder="stroke"
            fontFamily="'Press Start 2P', monospace"
            fontSize="18"
            letterSpacing="5"
          >
            <textPath
              href={`#${bottomArcId}`}
              startOffset="50%"
              textAnchor="middle"
            >
              BRAIN
            </textPath>
          </text>
        </motion.g>
      </svg>
    </motion.div>
  );
}
