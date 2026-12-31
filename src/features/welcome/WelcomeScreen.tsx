"use client";

import { AnimatePresence, motion, useAnimate } from "motion/react";
import { useEffect, useState } from "react";
import { Santa } from "@/components/Characters/Santa";
import { content } from "@/config/content";
import { GUEST } from "@/config/site";
import { celebrate, fireworks, popAt } from "@/lib/confetti";
import { playSound } from "@/lib/sound";
import { Countdown } from "./Countdown";
import { StartButton } from "./StartButton";
import styles from "./Welcome.module.css";
import { WolfHero } from "./WolfHero";
import { Year } from "./Year";

/** Text that appears letter by letter. The full text keeps its place, so nothing jumps. */
function Typed({ text }: { text: string }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    let count = 0;
    const timer = window.setInterval(() => {
      count += 1;
      setShown(count);
      if (count % 3 === 0) playSound("tick");
      if (count >= text.length) window.clearInterval(timer);
    }, 24);
    return () => window.clearInterval(timer);
  }, [text]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.slice(0, shown)}
        <span className="opacity-0">{text.slice(shown)}</span>
      </span>
    </>
  );
}

export function WelcomeScreen({ onStart }: { onStart: (name: string) => void }) {
  const { welcome } = content;
  const [line, setLine] = useState<number | null>(null);
  const [wolf, animateWolf] = useAnimate<HTMLDivElement>();

  useEffect(() => {
    const timers = [
      window.setTimeout(celebrate, 900),
      window.setTimeout(() => setLine(0), 1500),
      window.setTimeout(fireworks, 1700),
      window.setTimeout(fireworks, 2500),
      window.setTimeout(fireworks, 3400),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const pokeWolf = () => {
    const box = wolf.current.getBoundingClientRect();
    popAt(box.left + box.width / 2, box.top + box.height * 0.35);
    playSound("boing");
    animateWolf(
      wolf.current,
      { y: [0, -38, 0, -10, 0], rotate: [0, -7, 5, -2, 0], scaleY: [1, 1.06, 0.92, 1.02, 1] },
      { duration: 0.7, ease: "easeOut" },
    );
    setLine((current) => ((current ?? -1) + 1) % welcome.lines.length);
  };

  return (
    <main className={styles.screen}>
      <motion.svg
        className={styles.santa}
        viewBox="-64 -52 128 96"
        aria-hidden="true"
        initial={{ x: "115vw" }}
        animate={{ x: "-45vw", y: [0, -14, 6, -10, 0] }}
        transition={{ duration: 11, ease: "linear", repeat: Infinity, repeatDelay: 5, delay: 1.5 }}
      >
        <Santa />
      </motion.svg>

      <Year />

      <motion.div
        className={styles.greeting}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55, type: "spring", stiffness: 140, damping: 18 }}
      >
        <h1 className={styles.title}>{welcome.title}</h1>
        <Countdown />
        <div className={styles.form}>
          <StartButton label={welcome.start} onClick={() => onStart(GUEST.name)} />
        </div>
      </motion.div>

      <div className={styles.buddy}>
        <div className={styles.bubbleSlot}>
          <AnimatePresence mode="wait">
            {line !== null && (
              <motion.p
                key={line}
                className={styles.bubble}
                role="status"
                initial={{ opacity: 0, scale: 0.5, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: "spring", stiffness: 380, damping: 22 }}
              >
                <Typed text={welcome.lines[line]} />
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        <motion.div
          className={styles.wolf}
          initial={{ y: "110%", rotate: -8 }}
          animate={{ y: 0, rotate: 0 }}
          transition={{ delay: 0.9, type: "spring", stiffness: 90, damping: 11 }}
        >
          <button
            type="button"
            className={styles.wolfButton}
            aria-label={welcome.buddy}
            data-silent
            onClick={pokeWolf}
          >
            <div ref={wolf} className="h-full" style={{ transformOrigin: "50% 100%" }}>
              <WolfHero className="h-full w-auto" />
            </div>
          </button>
        </motion.div>
      </div>
    </main>
  );
}
