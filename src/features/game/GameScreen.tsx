"use client";

import { AnimatePresence, motion, useAnimate } from "motion/react";
import { useEffect, useEffectEvent, type PointerEvent } from "react";
import { content } from "@/config/content";
import styles from "./Game.module.css";
import { GameDisplay } from "./GameDisplay";
import { LANES, laneAt, type Lane } from "./lanes";
import { ResultsDialog } from "./ResultsDialog";
import { useCatchGame } from "./useCatchGame";

/** Places on the keyboard, not letters, so that they work in the Ukrainian layout too. */
const KEYS: Record<string, Lane> = { KeyQ: 0, KeyA: 1, KeyE: 2, KeyD: 3 };
const ARROW_ANGLES = [-45, -135, 45, 135];

type GameScreenProps = {
  total: number;
  onKeep: (caught: number[]) => void;
};

export function GameScreen({ total, onKeep }: GameScreenProps) {
  const game = useCatchGame(total);
  const { status, lane, slots, moveTo } = game;
  const [bezel, animateBezel] = useAnimate<HTMLDivElement>();
  const missed = game.runaways.length;

  // The whole console jolts when a present gets away.
  useEffect(() => {
    if (missed > 0) animateBezel(bezel.current, { x: [0, -8, 8, -5, 5, 0], rotate: [0, -1, 1, 0] }, { duration: 0.38 });
  }, [missed, animateBezel, bezel]);
  const caught = slots.flatMap((slot, present) => (slot === "caught" ? [present] : []));
  const left = slots.filter((slot) => slot === "waiting").length;

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (status === "over" || event.metaKey || event.ctrlKey || event.altKey) return;
    const { side, reach } = LANES[lane];
    const next: Lane | undefined = {
      ArrowLeft: laneAt("left", reach),
      ArrowRight: laneAt("right", reach),
      ArrowUp: laneAt(side, "up"),
      ArrowDown: laneAt(side, "down"),
    }[event.key] ?? KEYS[event.code];
    if (next === undefined) return;
    event.preventDefault();
    moveTo(next);
  });

  useEffect(() => {
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  /** Touching a corner of the game screen works like the button for that corner. */
  const onScreenTouch = (event: PointerEvent<HTMLDivElement>) => {
    if (status === "over") return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const side = event.clientX < left + width / 2 ? "left" : "right";
    moveTo(laneAt(side, event.clientY < top + height / 2 ? "up" : "down"));
  };

  return (
    <main className={styles.screen}>
      <div className={styles.intro}>
        <h1 className={styles.title}>{content.game.title}</h1>
        <p className={styles.howTo} aria-live="polite">
          {status === "ready" ? content.game.howTo : content.game.progress(caught.length, left)}
        </p>
      </div>

      <div className={styles.device} data-status={status}>
        <div ref={bezel} className={styles.bezel} data-silent onPointerDown={onScreenTouch}>
          <GameDisplay {...game} />
        </div>
        <p className={styles.score} aria-hidden="true">
          <motion.span
            key={caught.length}
            className={styles.scoreNumber}
            initial={{ scale: caught.length > 0 ? 1.6 : 1 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 14 }}
          >
            {caught.length}
          </motion.span>
          <span className={styles.scoreTotal}>{content.game.outOf(total)}</span>
        </p>
        {LANES.map(({ side, reach }, index) => (
          <motion.button
            key={side + reach}
            type="button"
            className={styles.key}
            data-lane={`${side}-${reach}`}
            data-silent
            data-active={index === lane && status === "playing"}
            aria-label={content.game.lanes[index]}
            whileTap={{ y: 5 }}
            transition={{ type: "spring", stiffness: 1200, damping: 40 }}
            onPointerDown={() => moveTo(index as Lane)}
            onClick={() => moveTo(index as Lane)}
          >
            <svg viewBox="0 0 24 24" className="size-9" aria-hidden="true">
              <path
                d="M12 20V5M5 11l7-7 7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                transform={`rotate(${ARROW_ANGLES[index]} 12 12)`}
              />
            </svg>
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {status === "over" && (
          <ResultsDialog
            caught={caught}
            total={total}
            onKeep={() => onKeep(caught)}
            onRetry={game.reset}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
