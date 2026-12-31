"use client";

import { motionValue, useAnimationFrame, type MotionValue } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { buzz } from "@/lib/haptics";
import { playSound } from "@/lib/sound";
import { CATCHABLE_FROM, lowerLane, type Lane } from "./lanes";

export type GameStatus = "ready" | "playing" | "over";
export type Slot = "waiting" | "caught" | "missed";

export type FallingPresent = {
  present: number;
  lane: Lane;
  /** Milliseconds from the sleigh until it is out of reach. */
  duration: number;
  /** Share of `duration` a present from an upper slope spends dropping to the lower basket. */
  fall: number;
  progress: MotionValue<number>;
};

export type Landing = { present: number; lane: Lane };
/** `combo` counts catches in a row, this one included. */
export type Catch = Landing & { combo: number };

const FIRST_DROP_MS = 700;
const ENDING_MS = 1300;
/** How long a present missed on an upper slope takes to drop to the lower basket. */
const FALL_MS = 300;

/** The game gets faster from the first present to the last. */
const paceAt = (index: number, total: number) => {
  const ramp = total > 1 ? index / (total - 1) : 0;
  return { duration: 3300 - 1250 * ramp, gap: 1750 - 800 * ramp };
};

const randomLane = (previous: Lane[]): Lane => {
  const [last, beforeLast] = previous.slice(-2).reverse();
  let lane = Math.floor(Math.random() * 4) as Lane;
  while (last === beforeLast && lane === last) lane = Math.floor(Math.random() * 4) as Lane;
  return lane;
};

const planLanes = (total: number) =>
  Array.from({ length: total }).reduce<Lane[]>((lanes) => [...lanes, randomLane(lanes)], []);

type Engine = {
  clock: number;
  dropped: number;
  nextDropAt: number;
  endsAt: number;
  plan: Lane[];
  live: FallingPresent[];
  slots: Slot[];
};

const newEngine = (total: number): Engine => ({
  clock: 0,
  dropped: 0,
  nextDropAt: FIRST_DROP_MS,
  endsAt: Infinity,
  plan: [],
  live: [],
  slots: Array<Slot>(total).fill("waiting"),
});

export function useCatchGame(total: number) {
  const engine = useRef<Engine>(newEngine(total));
  const wolfLane = useRef<Lane>(0);
  const playing = useRef(false);
  const streak = useRef(0);

  const [status, setStatus] = useState<GameStatus>("ready");
  const [lane, setLane] = useState<Lane>(0);
  const [santaLane, setSantaLane] = useState<Lane>(2);
  const [falling, setFalling] = useState<FallingPresent[]>([]);
  const [slots, setSlots] = useState<Slot[]>(() => newEngine(total).slots);
  const [catches, setCatches] = useState<Catch[]>([]);
  const [runaways, setRunaways] = useState<Landing[]>([]);

  const reset = useCallback(() => {
    engine.current = newEngine(total);
    playing.current = false;
    setStatus("ready");
    setFalling([]);
    setSlots(engine.current.slots);
    setCatches([]);
    setRunaways([]);
  }, [total]);

  const start = useCallback(() => {
    if (playing.current) return;
    engine.current = { ...newEngine(total), plan: planLanes(total) };
    streak.current = 0;
    playing.current = true;
    setSantaLane(engine.current.plan[0]);
    setStatus("playing");
  }, [total]);

  /** Every button both moves the wolf and, on the first press, starts the game. */
  const moveTo = useCallback(
    (next: Lane) => {
      if (wolfLane.current !== next || status === "ready") playSound("move");
      wolfLane.current = next;
      setLane(next);
      if (status === "ready") start();
    },
    [start, status],
  );

  // Runs on the frame clock, so the game pauses by itself when the tab is hidden.
  useAnimationFrame((_, delta) => {
    if (!playing.current) return;
    const game = engine.current;
    const step = Math.min(delta, 40);
    game.clock += step;

    if (game.dropped < total && game.clock >= game.nextDropAt) {
      const present = game.dropped;
      const { duration, gap } = paceAt(present, total);
      game.live = [
        ...game.live,
        { present, lane: game.plan[present], duration, fall: FALL_MS / duration, progress: motionValue(0) },
      ];
      game.dropped += 1;
      playSound("drop");
      game.nextDropAt = game.clock + gap;
      setFalling(game.live);
      if (game.dropped < total) setSantaLane(game.plan[game.dropped]);
    }

    const landed: { item: FallingPresent; caught: boolean; at: Lane }[] = [];
    for (const item of game.live) {
      const progress = item.progress.get() + step / item.duration;
      item.progress.set(progress);
      if (progress < CATCHABLE_FROM) continue;
      const { lane } = item;
      const below = lowerLane(lane);
      if (progress < 1) {
        if (wolfLane.current === lane) landed.push({ item, caught: true, at: lane });
      } else if (below === null) {
        landed.push({ item, caught: wolfLane.current === lane, at: lane });
      } else if (progress >= 1 + item.fall) {
        // Slipped off the upper slope: the lower basket on the same side still gets a chance.
        landed.push({ item, caught: wolfLane.current === below, at: below });
      }
    }

    if (landed.length > 0) {
      game.live = game.live.filter((item) => !landed.some((landing) => landing.item === item));
      game.slots = [...game.slots];
      for (const { item, caught, at } of landed) {
        game.slots[item.present] = caught ? "caught" : "missed";
        streak.current = caught ? streak.current + 1 : 0;
        const landing = { present: item.present, lane: at };
        if (caught) {
          const combo = streak.current;
          playSound("catch", 2 ** (Math.min(combo - 1, 7) / 12));
          buzz(15);
          setCatches((list) => [...list, { ...landing, combo }]);
        } else {
          playSound("miss");
          buzz([40, 40, 40]);
          setRunaways((list) => [...list, landing]);
        }
      }
      setFalling(game.live);
      setSlots(game.slots);
      if (!game.slots.includes("waiting")) game.endsAt = game.clock + ENDING_MS;
    }

    if (game.clock >= game.endsAt) {
      playing.current = false;
      setStatus("over");
    }
  });

  return { status, lane, santaLane, falling, slots, catches, runaways, moveTo, reset };
}
