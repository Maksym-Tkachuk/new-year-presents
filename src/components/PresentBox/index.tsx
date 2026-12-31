"use client";

import { motion, type TargetAndTransition } from "motion/react";
import { useId } from "react";
import { presentDesign, type PresentDesign } from "./designs";

export type PresentMood = "still" | "alive" | "open";

const token = (name: string) => `var(--color-${name})`;
const BASE = 96;

function Pattern({ id, pattern, mark }: { id: string } & Pick<PresentDesign, "pattern" | "mark">) {
  const fill = token(mark);
  if (pattern === "dots") {
    return (
      <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse">
        <circle cx="4" cy="4" r="2.4" fill={fill} />
        <circle cx="11" cy="11" r="2.4" fill={fill} />
      </pattern>
    );
  }
  if (pattern === "stripes") {
    return (
      <pattern id={id} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="5" height="12" fill={fill} />
      </pattern>
    );
  }
  return (
    <pattern id={id} width="12" height="12" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill={fill} />
      <rect x="6" y="6" width="6" height="6" fill={fill} />
    </pattern>
  );
}

function lidAnimation(mood: PresentMood, seed: number, pop: boolean, delay: number): TargetAndTransition {
  if (mood === "open" && pop) {
    // Shot up, one full somersault, then it lands leaning on the box.
    return {
      x: [0, 14, 36],
      y: [0, -105, -32],
      rotate: [0, 200, 402],
      transition: { duration: 0.9, times: [0, 0.42, 1], ease: ["easeOut", "easeIn"], delay },
    };
  }
  if (mood === "open") return { x: 36, y: -32, rotate: 42, transition: { duration: 0 } };
  if (mood === "alive") {
    return {
      x: 0,
      y: [0, -10, -10, -7, -10, 0],
      rotate: [0, -4, -4, 3, -3, 0],
      transition: {
        duration: 1.7,
        times: [0, 0.12, 0.4, 0.5, 0.85, 1],
        repeat: Infinity,
        repeatDelay: 2.2 + ((seed * 1.37) % 3),
        delay: 1 + ((seed * 0.83) % 2.6),
      },
    };
  }
  return { x: 0, y: 0, rotate: 0 };
}

type PresentArtProps = {
  present: number;
  mood?: PresentMood;
  /** Little legs, for presents that make a run for it. */
  running?: boolean;
  /** Soft shadow on the ground. */
  shadow?: boolean;
  /** Animate the lid flying off (otherwise an open box is simply shown open). */
  popLid?: boolean;
  /** Seconds before the lid flies off. */
  lidDelay?: number;
};

/** Draws into a 100 × 100 box, standing on y = 96. Use inside an <svg>. */
export function PresentArt({
  present,
  mood = "still",
  running = false,
  shadow = false,
  popLid = false,
  lidDelay = 0,
}: PresentArtProps) {
  const id = useId();
  const sheen = `${id}-sheen`;
  const { paper, ribbon, mark, pattern, width, height } = presentDesign(present);
  const left = 50 - width / 2;
  const top = BASE - height;
  const ribbonFill = token(ribbon);

  return (
    <g>
      <defs>
        {pattern !== "plain" && <Pattern id={id} pattern={pattern} mark={mark} />}
        <linearGradient id={sheen} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.4" />
          <stop offset="0.28" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.62" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.3" />
        </linearGradient>
      </defs>

      {shadow && <ellipse cx="50" cy={BASE + 1} rx={width / 2 + 7} ry="5" fill={token("night-deep")} opacity="0.3" />}

      {running &&
        [-1, 1].map((side) => (
          <motion.path
            key={side}
            d={`M${50 + side * 12} ${BASE - 2} v12 h-7`}
            fill="none"
            stroke="var(--leg-color, var(--color-ink))"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ originY: 0 }}
            animate={{ rotate: [side * 32, side * -32] }}
            transition={{ duration: 0.13, repeat: Infinity, repeatType: "reverse" }}
          />
        ))}

      {/* Whoever lives here, seen when the lid lifts */}
      <rect x={left + 3} y={top - 11} width={width - 6} height="16" rx="3" fill={token("night-deep")} />
      {mood !== "open" && (
        <g>
          {[-8, 8].map((offset) => (
            <g key={offset}>
              <ellipse cx={50 + offset} cy={top - 4} rx="4.6" ry="4.2" fill={token("snow")} />
              <circle cx={50 + offset + 1} cy={top - 4} r="2.2" fill={token("night-deep")} />
            </g>
          ))}
        </g>
      )}

      <rect x={left} y={top} width={width} height={height} rx="4" fill={token(paper)} />
      {pattern !== "plain" && (
        <rect x={left} y={top} width={width} height={height} rx="4" fill={`url(#${id})`} />
      )}
      <rect x="44" y={top} width="12" height={height} fill={ribbonFill} />
      <rect x={left} y={top} width={width} height={height} rx="4" fill={`url(#${sheen})`} />
      <rect x={left} y={top} width={width} height="6" fill={token("ink")} opacity="0.2" />

      <motion.g animate={lidAnimation(mood, present, popLid, lidDelay)}>
        <path
          d={`M50 ${top - 12} C38 ${top - 34} 20 ${top - 30} 26 ${top - 18} C29 ${top - 12} 42 ${top - 11} 50 ${top - 12}
              C58 ${top - 11} 71 ${top - 12} 74 ${top - 18} C80 ${top - 30} 62 ${top - 34} 50 ${top - 12}Z`}
          fill={ribbonFill}
        />
        <path
          d={`M46 ${top - 15} C40 ${top - 24} 32 ${top - 24} 33 ${top - 19} C35 ${top - 15} 41 ${top - 15} 46 ${top - 15}Z
              M54 ${top - 15} C60 ${top - 24} 68 ${top - 24} 67 ${top - 19} C65 ${top - 15} 59 ${top - 15} 54 ${top - 15}Z`}
          fill={token("ink")}
          opacity="0.22"
        />
        <rect x={left - 5} y={top - 13} width={width + 10} height="16" rx="4" fill={token(paper)} />
        <rect x={left - 5} y={top - 13} width={width + 10} height="16" rx="4" fill={token("ink")} opacity="0.14" />
        <rect x="44" y={top - 13} width="12" height="16" fill={ribbonFill} />
        <rect x={left - 5} y={top - 13} width={width + 10} height="16" rx="4" fill={`url(#${sheen})`} />
        <rect x={left - 2} y={top - 11.5} width={width + 4} height="2.5" rx="1.25" fill="#fff" opacity="0.35" />
        <rect x="45" y={top - 17} width="10" height="8" rx="3" fill={ribbonFill} />
      </motion.g>
    </g>
  );
}

export function PresentBox({ className, ...art }: PresentArtProps & { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} overflow="visible" aria-hidden="true">
      <PresentArt shadow {...art} />
    </svg>
  );
}
