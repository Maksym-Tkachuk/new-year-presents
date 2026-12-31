"use client";

import { AnimatePresence, motion, useAnimate } from "motion/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { content } from "@/config/content";
import { buzz } from "@/lib/haptics";
import { scatter } from "@/lib/scatter";
import { playSound } from "@/lib/sound";
import styles from "./Finale.module.css";

const FLAKES = Array.from({ length: 26 }, (_, i) => ({
  x: Number((24 + scatter(i) * 72).toFixed(1)),
  y: Number((72 + scatter(i + 50) * 14).toFixed(1)),
  r: Number((1.3 + scatter(i + 90) * 1.7).toFixed(1)),
}));

/** How hard the phone has to be shaken, in m/s². */
const SHAKE = 22;
const SHAKE_PAUSE_MS = 1500;

/** Tap it, or shake an Android phone, and it tells the fortune for the year. */
export function SnowGlobe() {
  const { predictions, globe } = content.finale;
  const [shakes, setShakes] = useState(0);
  const [first] = useState(() => Math.floor(Math.random() * predictions.length));
  const [scope, animate] = useAnimate<HTMLButtonElement>();
  const lastShake = useRef(0);

  const shake = () => {
    lastShake.current = Date.now();
    playSound("reveal");
    buzz([20, 30, 20]);
    animate(scope.current, { rotate: [0, -16, 15, -12, 9, -4, 0], y: [0, -8, 0, -5, 0, 0, 0] }, { duration: 0.7 });
    setShakes((count) => count + 1);
  };

  const onMotion = useEffectEvent((event: DeviceMotionEvent) => {
    const { x, y, z } = event.acceleration ?? {};
    if (Math.hypot(x ?? 0, y ?? 0, z ?? 0) > SHAKE && Date.now() - lastShake.current > SHAKE_PAUSE_MS) shake();
  });

  useEffect(() => {
    window.addEventListener("devicemotion", onMotion);
    return () => window.removeEventListener("devicemotion", onMotion);
  }, []);

  return (
    <div className={styles.fortune}>
      <button ref={scope} type="button" className={styles.globe} aria-label={globe} data-silent onClick={shake}>
        <svg viewBox="0 0 120 128" aria-hidden="true">
          <defs>
            <radialGradient id="globe-sky" cx="0.5" cy="0.35" r="0.7">
              <stop offset="0" stopColor="#5a78d8" />
              <stop offset="1" stopColor="#131f55" />
            </radialGradient>
            <linearGradient id="globe-base" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#e8354f" />
              <stop offset="1" stopColor="#7a0f26" />
            </linearGradient>
            <clipPath id="globe-glass">
              <circle cx="60" cy="54" r="48" />
            </clipPath>
          </defs>
          <circle cx="60" cy="54" r="50" fill="url(#globe-sky)" />
          <g clipPath="url(#globe-glass)">
            <path d="M0 84 Q60 66 120 84 V110 H0Z" fill="#f5f9ff" />
            <path d="M60 24 L74 46 H69 L82 64 H75 L88 82 H32 L45 64 H38 L51 46 H46Z" fill="#1f8a60" />
            <path d="M60 24 L67 35 Q60 40 53 35Z" fill="#fff" />
            <path d="M60 14 L62.6 20.6 L69 21 L64 25 L66 31 L60 27.6 L54 31 L56 25 L51 21 L57.4 20.6Z" fill="#ffd75a" />
            {[["#ff5a6e", 54, 52], ["#ffd75a", 67, 57], ["#6fd3f2", 50, 71], ["#ffa24a", 62, 74], ["#ff5a6e", 74, 72]].map(([fill, x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill={String(fill)} />
            ))}
            {FLAKES.map(({ x, y, r }, i) => (
              <motion.circle
                key={`${shakes}-${i}`}
                cx={x}
                cy={y}
                r={r}
                fill="#fff"
                initial={shakes ? { x: 0, y: 0 } : false}
                animate={
                  shakes
                    ? { x: [0, (60 - x) * 1.3, (x - 60) * 0.5, 0], y: [0, -46 - scatter(i + 7) * 22, -30 - scatter(i + 9) * 30, 0] }
                    : undefined
                }
                transition={{ duration: 3 + scatter(i + 3) * 1.6, times: [0, 0.14, 0.34, 1], ease: "easeOut" }}
              />
            ))}
          </g>
          <circle cx="60" cy="54" r="49" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="2.5" />
          <path d="M24 44 A38 38 0 0 1 46 20" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="5" strokeLinecap="round" />
          <path d="M26 96 H94 L102 122 Q60 130 18 122Z" fill="url(#globe-base)" />
          <path d="M25 99 H95" stroke="#ffd75a" strokeWidth="5" strokeLinecap="round" />
        </svg>
      </button>
      <div className={styles.fortuneText} role="status">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={shakes}
            initial={{ opacity: 0, y: 10, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, delay: shakes ? 0.35 : 0 }}
          >
            {shakes ? predictions[(first + shakes) % predictions.length] : globe}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
