"use client";

import { useEffect, useState } from "react";
import { content } from "@/config/content";
import { YEAR } from "@/config/site";
import { celebrate, fireworks } from "@/lib/confetti";
import { playSound } from "@/lib/sound";
import styles from "./Welcome.module.css";

const SECOND = 1000;
const two = (value: number) => String(value).padStart(2, "0");

function format(left: number) {
  const seconds = Math.ceil(left / SECOND);
  const days = Math.floor(seconds / 86400);
  const clock = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60].map(two).join(":");
  return days > 0 ? `${content.welcome.days(days)} ${clock}` : clock;
}

/** Time left until midnight on the visitor's own clock. Midnight brings fireworks, and then it disappears. */
export function Countdown() {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const midnight = new Date(YEAR, 0, 1).getTime();
    const timers: number[] = [];
    let waiting = false;
    const tick = () => {
      const rest = midnight - Date.now();
      setLeft(rest);
      if (rest > 0) {
        waiting = true;
        return;
      }
      window.clearInterval(clock);
      if (!waiting) return;
      celebrate();
      playSound("fanfare");
      for (let shot = 1; shot <= 10; shot += 1) timers.push(window.setTimeout(fireworks, shot * 700));
    };
    const clock = window.setInterval(tick, SECOND);
    timers.push(window.setTimeout(tick, 0));
    return () => {
      window.clearInterval(clock);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  if (left === null || left <= 0) return null;
  return (
    <p className={styles.countdown} role="timer">
      {content.welcome.countdown} <strong className={styles.clock}>{format(left)}</strong>
    </p>
  );
}
