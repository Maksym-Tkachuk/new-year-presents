"use client";

import { motion, useAnimate } from "motion/react";
import { useRef, type ReactNode } from "react";
import { buzz } from "@/lib/haptics";
import { playSound } from "@/lib/sound";
import styles from "./Tree.module.css";

/** A scale that sounds good in any order. */
const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];

type OrnamentProps = { x: number; y: number; children: ReactNode };

/** Swings and rings when touched; every bauble has its own note. */
export function Bauble({ x, y, note, children }: OrnamentProps & { note: number }) {
  const [scope, animate] = useAnimate<SVGGElement>();
  const ring = () => {
    playSound("ding", NOTES[note % NOTES.length]);
    buzz(12);
    animate(scope.current, { rotate: [0, 32, -26, 18, -10, 4, 0] }, { duration: 1.3, ease: "easeInOut" });
  };
  return (
    <g transform={`translate(${x} ${y})`} className={styles.ornament} data-silent onPointerDown={ring}>
      <motion.g ref={scope} style={{ originX: 0.5, originY: 0 }}>
        {children}
      </motion.g>
      <circle r="20" fill="transparent" />
    </g>
  );
}

/** Drops into the snow when touched, and a new one grows in its place. */
export function Mandarin({ x, y, children }: OrnamentProps) {
  const [scope, animate] = useAnimate<SVGGElement>();
  const falling = useRef(false);
  const drop = async () => {
    if (falling.current) return;
    falling.current = true;
    const ground = 482 - y;
    playSound("boing");
    buzz(12);
    await animate(
      scope.current,
      { y: [0, ground, ground - 46, ground, ground - 14, ground], rotate: [0, 160, 230, 300, 330, 350] },
      { duration: 1.1, times: [0, 0.42, 0.6, 0.78, 0.89, 1], ease: ["easeIn", "easeOut", "easeIn", "easeOut", "easeIn"] },
    );
    await animate(scope.current, { opacity: 0 }, { duration: 0.4, delay: 0.7 });
    if (!scope.current) return;
    await animate(scope.current, { y: 0, rotate: 0, scale: 0, opacity: 1 }, { duration: 0 });
    await animate(scope.current, { scale: 1 }, { type: "spring", stiffness: 260, damping: 12 });
    falling.current = false;
  };
  return (
    <g transform={`translate(${x} ${y})`} className={styles.ornament} data-silent onPointerDown={drop}>
      <motion.g ref={scope}>{children}</motion.g>
      <circle r="18" fill="transparent" />
    </g>
  );
}
