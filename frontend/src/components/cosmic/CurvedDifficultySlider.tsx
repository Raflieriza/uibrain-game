import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { DIFFICULTY_OPTIONS, type DifficultyKey } from "../../types/game";
import { playSliderTick } from "../../utils/sound";

interface CurvedDifficultySliderProps {
  value: DifficultyKey;
  onChange: (level: DifficultyKey) => void;
}

const P0 = { x: 64, y: 58 };
const P1 = { x: 300, y: 162 };
const P2 = { x: 536, y: 58 };

const ORDER: DifficultyKey[] = ["EASY", "MEDIUM", "HARD"];

const STOPS: Array<{ key: DifficultyKey; t: number }> = ORDER.map((key) => ({
  key,
  t: DIFFICULTY_OPTIONS[key].sliderT,
}));

const SLIDER_SPARKS = Array.from({ length: 12 }, (_, idx) => {
  const angle = (idx / 12) * Math.PI * 2;
  const dist = idx % 2 === 0 ? 48 : 34;
  return {
    id: idx,
    dx: Math.cos(angle) * dist,
    dy: Math.sin(angle) * dist,
    size: idx % 3 === 0 ? 8 : 6,
  };
});

function getPointOnCurve(t: number): { x: number; y: number } {
  const u = 1 - t;
  return {
    x: u * u * P0.x + 2 * u * t * P1.x + t * t * P2.x,
    y: u * u * P0.y + 2 * u * t * P1.y + t * t * P2.y,
  };
}

function getActiveSubCurvePath(t: number): string {
  const clamped = Math.min(1, Math.max(0, t));
  const q0x = P0.x + clamped * (P1.x - P0.x);
  const q0y = P0.y + clamped * (P1.y - P0.y);
  const end = getPointOnCurve(clamped);
  return `M ${P0.x} ${P0.y} Q ${q0x.toFixed(2)} ${q0y.toFixed(2)} ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

function getNearestDifficulty(t: number): DifficultyKey {
  let best = STOPS[0];
  let bestDist = Math.abs(t - best.t);
  for (const stop of STOPS) {
    const dist = Math.abs(t - stop.t);
    if (dist < bestDist) {
      best = stop;
      bestDist = dist;
    }
  }
  return best.key;
}

export function CurvedDifficultySlider({
  value,
  onChange,
}: CurvedDifficultySliderProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const prefersReduced = useReducedMotion();
  const [isDragging, setIsDragging] = useState(false);
  const lastSnapRef = useRef<DifficultyKey>(value);
  const prevValueRef = useRef<DifficultyKey>(value);
  const [burstSeq, setBurstSeq] = useState(0);

  const initialT = DIFFICULTY_OPTIONS[value].sliderT;
  const targetT = useMotionValue(initialT);
  const springT = useSpring(targetT, {
    stiffness: 310,
    damping: 28,
    mass: 0.65,
  });
  const [renderT, setRenderT] = useState(initialT);

  useMotionValueEvent(springT, "change", (latest) => {
    setRenderT(latest);
  });

  useEffect(() => {
    if (prevValueRef.current !== value) {
      prevValueRef.current = value;
      setBurstSeq((prev) => prev + 1);
    }
  }, [value]);

  useEffect(() => {
    if (!isDragging) {
      const next = DIFFICULTY_OPTIONS[value].sliderT;
      if (prefersReduced) {
        targetT.jump(next);
        springT.jump(next);
        setRenderT(next);
      } else {
        targetT.set(next);
      }
    }
  }, [value, isDragging, prefersReduced, targetT, springT]);

  const thumbPos = getPointOnCurve(renderT);
  const activeMeta = DIFFICULTY_OPTIONS[value];
  const activeStopPos = getPointOnCurve(activeMeta.sliderT);

  const clientXToT = useCallback((clientX: number): number => {
    const svg = svgRef.current;
    if (!svg) return 0.5;
    const rect = svg.getBoundingClientRect();
    const viewX = ((clientX - rect.left) / rect.width) * 600;
    const rawT = (viewX - P0.x) / (P2.x - P0.x);
    return Math.min(0.84, Math.max(0.16, rawT));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    const nextT = clientXToT(e.clientX);
    targetT.jump(nextT);
    springT.jump(nextT);
    setRenderT(nextT);
    const snapped = getNearestDifficulty(nextT);
    if (snapped !== lastSnapRef.current) {
      lastSnapRef.current = snapped;
      playSliderTick();
      onChange(snapped);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDragging) return;
    const nextT = clientXToT(e.clientX);
    targetT.jump(nextT);
    springT.jump(nextT);
    setRenderT(nextT);
    const snapped = getNearestDifficulty(nextT);
    if (snapped !== lastSnapRef.current) {
      lastSnapRef.current = snapped;
      playSliderTick();
      onChange(snapped);
    }
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    const snapped = getNearestDifficulty(renderT);
    setIsDragging(false);
    lastSnapRef.current = snapped;
    const snapT = DIFFICULTY_OPTIONS[snapped].sliderT;
    if (prefersReduced) {
      targetT.jump(snapT);
      springT.jump(snapT);
      setRenderT(snapT);
    } else {
      targetT.set(snapT);
    }
    onChange(snapped);
  };

  const selectStop = (key: DifficultyKey) => {
    if (key !== value) {
      playSliderTick();
    }
    lastSnapRef.current = key;
    setIsDragging(false);
    onChange(key);
  };

  const handleKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    const idx = ORDER.indexOf(value);
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      selectStop(ORDER[Math.min(ORDER.length - 1, idx + 1)]);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      selectStop(ORDER[Math.max(0, idx - 1)]);
    } else if (e.key === "Home") {
      e.preventDefault();
      selectStop("EASY");
    } else if (e.key === "End") {
      e.preventDefault();
      selectStop("HARD");
    }
  };

  return (
    <div className="flex w-full max-w-3xl flex-col items-center select-none">
      <svg
        ref={svgRef}
        tabIndex={0}
        viewBox="0 0 600 205"
        className={`h-auto w-full touch-none select-none overflow-visible outline-none focus:outline-none focus-visible:outline-none ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        role="slider"
        aria-label="Select game difficulty"
        aria-valuemin={1}
        aria-valuemax={3}
        aria-valuenow={ORDER.indexOf(value) + 1}
        aria-valuetext={`${activeMeta.label} ${activeMeta.gridLabel}`}
      >
        <defs>
          <linearGradient id="arcTrackGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7ee0d2" />
            <stop offset="50%" stopColor="#94a8f3" />
            <stop offset="100%" stopColor="#ea90a6" />
          </linearGradient>
          <linearGradient id="arcCasingGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#261d5c" />
            <stop offset="100%" stopColor="#120c36" />
          </linearGradient>
        </defs>

        <path
          d={`M ${P0.x} ${P0.y} Q ${P1.x} ${P1.y} ${P2.x} ${P2.y}`}
          fill="none"
          stroke="rgba(181, 207, 249, 0.35)"
          strokeWidth="28"
          strokeLinecap="round"
        />

        <path
          d={`M ${P0.x} ${P0.y} Q ${P1.x} ${P1.y} ${P2.x} ${P2.y}`}
          fill="none"
          stroke="url(#arcCasingGrad)"
          strokeWidth="22"
          strokeLinecap="round"
        />

        {/* Subtle continuous energy flow along the base arc */}
        <motion.path
          d={`M ${P0.x} ${P0.y} Q ${P1.x} ${P1.y} ${P2.x} ${P2.y}`}
          fill="none"
          stroke="rgba(196, 181, 253, 0.34)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="10 18"
          animate={prefersReduced ? undefined : { strokeDashoffset: [0, -56] }}
          transition={
            prefersReduced
              ? undefined
              : { duration: 3.2, repeat: Infinity, ease: "linear" }
          }
        />

        <path
          d={getActiveSubCurvePath(renderT)}
          fill="none"
          stroke="url(#arcTrackGrad)"
          strokeWidth="8"
          strokeLinecap="round"
        />

        <motion.path
          d={getActiveSubCurvePath(renderT)}
          fill="none"
          stroke="#ffffff"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="14 22"
          opacity="0.72"
          animate={prefersReduced ? undefined : { strokeDashoffset: [0, -72] }}
          transition={
            prefersReduced
              ? undefined
              : { duration: 1.8, repeat: Infinity, ease: "linear" }
          }
        />

        {STOPS.map((stop) => {
          const pos = getPointOnCurve(stop.t);
          const meta = DIFFICULTY_OPTIONS[stop.key];
          const isCurrent = value === stop.key;

          return (
            <g
              key={stop.key}
              onClick={(ev) => {
                ev.stopPropagation();
                selectStop(stop.key);
              }}
              className="cursor-pointer"
            >
              <circle cx={pos.x} cy={pos.y} r="32" fill="transparent" />

              <polygon
                points={`${pos.x},${pos.y - (isCurrent ? 10 : 7)} ${pos.x + (isCurrent ? 10 : 7)},${pos.y} ${pos.x},${pos.y + (isCurrent ? 10 : 7)} ${pos.x - (isCurrent ? 10 : 7)},${pos.y}`}
                fill={isCurrent ? meta.accent : "#130b2e"}
                stroke="#f8f7fc"
                strokeWidth="2"
              />

              <text
                x={pos.x}
                y={pos.y + 42}
                textAnchor="middle"
                fill={isCurrent ? "#ffffff" : "#f1edff"}
                stroke="#0a0c2e"
                strokeWidth="5"
                paintOrder="stroke"
                fontSize={isCurrent ? "19" : "16"}
                fontWeight={isCurrent ? "800" : "700"}
                style={{ fontFamily: "var(--font-body)" }}
              >
                {meta.label}
              </text>
              <text
                x={pos.x}
                y={pos.y + 62}
                textAnchor="middle"
                fill={isCurrent ? meta.accent : "#dbe4ff"}
                stroke="#0a0c2e"
                strokeWidth="4.5"
                paintOrder="stroke"
                fontSize="15"
                fontWeight="700"
                className="font-mono-num"
              >
                {meta.gridLabel}
              </text>
            </g>
          );
        })}

        {/* Particle burst radiating from newly activated difficulty stop */}
        {!prefersReduced && burstSeq > 0 && (
          <g
            key={burstSeq}
            transform={`translate(${activeStopPos.x}, ${activeStopPos.y})`}
            className="pointer-events-none"
          >
            {SLIDER_SPARKS.map((spark) => (
              <motion.rect
                key={spark.id}
                x={-spark.size / 2}
                y={-spark.size / 2}
                width={spark.size}
                height={spark.size}
                fill={spark.id % 2 === 0 ? activeMeta.accent : "#fef3c7"}
                stroke="#0a0c2e"
                strokeWidth="1"
                initial={{ x: 0, y: 0, scale: 1.25, opacity: 1 }}
                animate={{ x: spark.dx, y: spark.dy, scale: 0, opacity: 0 }}
                transition={{ duration: 0.48, ease: "easeOut" }}
              />
            ))}
          </g>
        )}

        <g transform={`translate(${thumbPos.x}, ${thumbPos.y})`}>
          <motion.g
            key={`thumb-${burstSeq}`}
            initial={
              prefersReduced || burstSeq === 0
                ? false
                : { x: 0, y: 0, scale: 1.22 }
            }
            animate={
              prefersReduced
                ? { scale: isDragging ? 1.12 : 1 }
                : burstSeq > 0
                  ? {
                      x: [0, -7, 8, -6, 5, -3, 0],
                      y: [0, 5, -5, 4, -3, 0],
                      scale: [1.18, 1.28, 0.94, 1.14, isDragging ? 1.14 : 1],
                    }
                  : {
                      y: [0, -3, 0],
                      scale: isDragging ? 1.14 : 1,
                    }
            }
            transition={
              burstSeq > 0
                ? { duration: 0.34, ease: "easeOut" }
                : {
                    y: { duration: 2.1, repeat: Infinity, ease: "easeInOut" },
                    scale: { duration: 0.16 },
                  }
            }
            style={{ filter: "drop-shadow(2px 3px 0 #04031a)" }}
          >
            <polygon
              points="0,-20 15,0 0,20 -15,0"
              fill={activeMeta.accent}
              stroke="#f8f7fc"
              strokeWidth="2.5"
            />
            <polygon points="0,-11 8,0 0,11 -8,0" fill="#f8f7fc" opacity="0.48" />
            <rect x="-2" y="-2" width="4" height="4" fill="#ffffff" />
          </motion.g>
        </g>
      </svg>
    </div>
  );
}
