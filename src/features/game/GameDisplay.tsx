"use client";

import { motion, useTransform } from "motion/react";
import { Santa } from "@/components/Characters/Santa";
import { Wolf } from "@/components/Characters/Wolf";
import { PresentArt } from "@/components/PresentBox";
import { content } from "@/config/content";
import styles from "./Game.module.css";
import { basketPoint, dropPoint, fallPosition, LANES, positionAt, SCREEN, type Lane } from "./lanes";
import type { Catch, FallingPresent, Landing, Slot } from "./useCatchGame";

const CENTER = SCREEN.width / 2;
const SIZE = 30;

function Falling({ item }: { item: FallingPresent }) {
  const at = (progress: number) =>
    progress <= 1 ? positionAt(item.lane, progress) : fallPosition(item.lane, (progress - 1) / item.fall);
  const x = useTransform(item.progress, (progress) => at(progress).x);
  const y = useTransform(item.progress, (progress) => at(progress).y);
  const rotate = useTransform(item.progress, (progress) => at(progress).rotate);

  return (
    <motion.g style={{ x, y, rotate }}>
      <SmallPresent present={item.present} />
    </motion.g>
  );
}

/** A present centred on (0, 0). */
function SmallPresent({ present, running }: { present: number; running?: boolean }) {
  return (
    <svg x={-SIZE / 2} y={-SIZE / 2 - 2} width={SIZE} height={SIZE} viewBox="0 0 100 100" overflow="visible">
      <PresentArt present={present} running={running} />
    </svg>
  );
}

/** Missed: it lands in the snow, grows legs and leaves. */
function Runaway({ present, lane }: Landing) {
  const from = basketPoint(lane);
  const outside = LANES[lane].side === "left" ? -40 : SCREEN.width + 40;
  const ground = SCREEN.ground - 16;

  return (
    <motion.g
      initial={{ x: from.x, y: from.y }}
      animate={{
        x: [from.x, from.x, from.x, outside],
        y: [from.y, ground, ground, ground],
      }}
      transition={{ duration: 1.7, times: [0, 0.16, 0.3, 1], ease: ["easeIn", "linear", "easeIn"] }}
    >
      <SmallPresent present={present} running />
    </motion.g>
  );
}

/** "+1" floating up from the basket, or "×3" for three catches in a row. */
function PlusOne({ lane, combo }: Catch) {
  const { x, y } = basketPoint(lane);
  return (
    <motion.text
      x={x}
      textAnchor="middle"
      fontSize={20 + Math.min(combo, 7) * 2}
      fontWeight="800"
      fill="var(--color-lcd-ink)"
      initial={{ y: y - 26, opacity: 1, scale: 0.4 }}
      animate={{ y: y - 62, opacity: [1, 1, 0], scale: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
    >
      {combo > 1 ? `×${combo}` : "+1"}
    </motion.text>
  );
}

function CatchSpark({ lane }: { lane: Lane }) {
  const { x, y } = basketPoint(lane);
  return (
    <motion.g
      style={{ x, y: y - 14 }}
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: "easeIn" }}
    >
      {[-70, -35, 0, 35, 70].map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <motion.path
            d="M0 -8 V-17"
            stroke="var(--color-lcd-ink)"
            strokeWidth="3.5"
            strokeLinecap="round"
            initial={{ y: 4 }}
            animate={{ y: -12 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          />
        </g>
      ))}
    </motion.g>
  );
}

function Slope({ side, reach }: { side: "left" | "right"; reach: "up" | "down" }) {
  const line = reach === "up" ? "M40 74 L101 102" : "M2 148 L101 189";
  const post = reach === "up" ? "M40 74 V52 M70 88 V98" : "M30 160 V262 M74 178 V262";
  return (
    <g transform={side === "right" ? `translate(${SCREEN.width} 0) scale(-1 1)` : undefined}>
      <path d={post} stroke="var(--color-lcd-mid)" strokeWidth="3" />
      <path d={line} stroke="var(--color-lcd-ink)" strokeWidth="5" strokeLinecap="round" />
      <path d={line} stroke="var(--color-snow)" strokeWidth="3" strokeLinecap="round" transform="translate(1 -3.5)" />
    </g>
  );
}

type GameDisplayProps = {
  lane: Lane;
  santaLane: Lane;
  falling: FallingPresent[];
  slots: Slot[];
  catches: Catch[];
  runaways: Landing[];
};

export function GameDisplay({ lane, santaLane, falling, slots, catches, runaways }: GameDisplayProps) {
  const lastCatch = catches.at(-1);
  const slotGap = Math.min(34, 320 / slots.length);

  return (
    <svg
      className={styles.display}
      viewBox={`0 0 ${SCREEN.width} ${SCREEN.height}`}
      role="img"
      aria-label={content.game.screenLabel}
    >
      <rect width={SCREEN.width} height={SCREEN.height} fill="var(--color-lcd)" />
      <path
        d="M0 252 C70 238 120 258 180 250 C240 242 300 260 360 248 V300 H0Z"
        fill="var(--color-snow)"
        opacity="0.75"
      />

      {LANES.map(({ side, reach }) => (
        <Slope key={side + reach} side={side} reach={reach} />
      ))}

      {/* Unlit segments stay faintly visible, like on a real handheld */}
      {LANES.map(({ side, reach }, index) => (
        <g
          key={side + reach}
          transform={`translate(${CENTER} ${SCREEN.ground})`}
          opacity={index === lane ? 1 : 0.045}
        >
          <Wolf side={side} reach={reach} tone="lcd" />
        </g>
      ))}

      {falling.map((item) => (
        <Falling key={item.present} item={item} />
      ))}
      {runaways.map((landing) => (
        <Runaway key={landing.present} {...landing} />
      ))}
      {lastCatch && <CatchSpark key={lastCatch.present} lane={lastCatch.lane} />}
      {lastCatch && <PlusOne key={`plus-${lastCatch.present}`} {...lastCatch} />}

      <motion.g
        initial={false}
        animate={{ x: dropPoint(santaLane) }}
        transition={{ type: "spring", stiffness: 70, damping: 14 }}
      >
        <g transform={`translate(${LANES[santaLane].side === "left" ? 22 : -22} 32) scale(0.68)`}>
          <g transform={LANES[santaLane].side === "left" ? undefined : "scale(-1 1)"}>
            <Santa tone="lcd" />
          </g>
        </g>
      </motion.g>

      <g transform={`translate(${CENTER - (slotGap * (slots.length - 1)) / 2} 283)`}>
        {slots.map((slot, present) => (
          <g key={present} transform={`translate(${present * slotGap} 0)`}>
            {slot === "caught" ? (
              <motion.g initial={{ scale: 0 }} animate={{ scale: 0.86 }}>
                <SmallPresent present={present} />
              </motion.g>
            ) : (
              <>
                <rect
                  x="-9"
                  y="-7"
                  width="18"
                  height="16"
                  rx="3"
                  fill="none"
                  stroke="var(--color-lcd-mid)"
                  strokeWidth="2"
                  strokeDasharray={slot === "waiting" ? undefined : "3 3"}
                />
                {slot === "missed" && (
                  <path d="M-5 -3 L5 5 M5 -3 L-5 5" stroke="var(--color-lcd-ink)" strokeWidth="2.5" strokeLinecap="round" />
                )}
              </>
            )}
          </g>
        ))}
      </g>
    </svg>
  );
}
