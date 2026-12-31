"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { playSound } from "@/lib/sound";
import styles from "./TapSparkles.module.css";

type Burst = { id: number; x: number; y: number };

const RAYS = [0, 60, 120, 180, 240, 300];
const COLORS = ["#ffe28a", "#ffffff", "#8fe3ff", "#ffb0bd"];
let nextId = 0;

/** Every touch anywhere leaves a little burst of stars. */
export function TapSparkles() {
  const [bursts, setBursts] = useState<Burst[]>([]);

  useEffect(() => {
    const onDown = (event: PointerEvent) => {
      const id = (nextId += 1);
      setBursts((list) => [...list.slice(-5), { id, x: event.clientX, y: event.clientY }]);
      window.setTimeout(() => setBursts((list) => list.filter((burst) => burst.id !== id)), 650);
      if (!(event.target as Element).closest?.("button, [role=button], [data-silent]")) playSound("twinkle");
    };
    window.addEventListener("pointerdown", onDown, true);
    return () => window.removeEventListener("pointerdown", onDown, true);
  }, []);

  return (
    <div className={styles.layer} aria-hidden="true">
      {bursts.map(({ id, x, y }) => (
        <div key={id} className={styles.burst} style={{ left: x, top: y }}>
          <motion.span
            className={styles.ring}
            initial={{ scale: 0.2, opacity: 0.9 }}
            animate={{ scale: 1.6, opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          />
          {RAYS.map((angle, index) => {
            const turn = ((angle + (id % 4) * 15) * Math.PI) / 180;
            const reach = 30 + ((id + index) % 3) * 10;
            return (
              <motion.svg
                key={angle}
                className={styles.star}
                viewBox="-10 -10 20 20"
                initial={{ x: 0, y: 0, scale: 0.3, opacity: 1, rotate: 0 }}
                animate={{ x: Math.cos(turn) * reach, y: Math.sin(turn) * reach + 8, scale: [0.3, 1, 0], opacity: [1, 1, 0], rotate: 120 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              >
                <path d="M0 -10 L2.4 -2.4 L10 0 L2.4 2.4 L0 10 L-2.4 2.4 L-10 0 L-2.4 -2.4Z" fill={COLORS[(id + index) % COLORS.length]} />
              </motion.svg>
            );
          })}
        </div>
      ))}
    </div>
  );
}
