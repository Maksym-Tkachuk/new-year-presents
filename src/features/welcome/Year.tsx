"use client";

import { animate, motion, stagger, useAnimate } from "motion/react";
import { useEffect, type PointerEvent } from "react";
import { YEAR } from "@/config/site";
import { popAt } from "@/lib/confetti";
import { playSound } from "@/lib/sound";
import styles from "./Welcome.module.css";

const ROPES = ["9svh", "14svh", "6.5svh", "11svh"];
/** Each digit rings its own note. */
const CHIMES = [523.25, 659.25, 783.99, 1046.5];

/** The digits of the year hang on strings like tree ornaments. Tap one to swing it. */
export function Year() {
  const [scope] = useAnimate<HTMLDivElement>();

  useEffect(() => {
    const controls = animate(
      scope.current.querySelectorAll("[data-ornament]"),
      { y: ["-110%", "0%"] },
      { type: "spring", stiffness: 120, damping: 11, delay: stagger(0.12) },
    );
    return () => controls.stop();
  }, [scope]);

  const swing = (event: PointerEvent<HTMLDivElement>, pitch: number) => {
    popAt(event.clientX, event.clientY);
    playSound("ding", pitch);
    animate(
      event.currentTarget,
      { rotate: [0, 24, -18, 11, -6, 2, 0] },
      { duration: 1.9, ease: "easeInOut" },
    );
  };

  return (
    <div ref={scope} className={styles.year} aria-hidden="true">
      {String(YEAR)
        .split("")
        .map((digit, index) => (
          <div key={index} data-ornament className={styles.ornament}>
            <motion.div
              className={styles.pendulum}
              animate={{ rotate: index % 2 ? [-2.5, 2.5] : [2.5, -2.5] }}
              transition={{
                duration: 2.1 + index * 0.25,
                repeat: Infinity,
                repeatType: "mirror",
                ease: "easeInOut",
              }}
            >
              <div className={styles.pendulum} onPointerDown={(event) => swing(event, CHIMES[index % CHIMES.length])}>
                <span className={styles.rope} style={{ height: ROPES[index % ROPES.length] }} />
                <span className={styles.digit} data-digit={digit}>
                  {digit}
                </span>
              </div>
            </motion.div>
          </div>
        ))}
    </div>
  );
}
