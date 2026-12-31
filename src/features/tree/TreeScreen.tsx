"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { PresentBox } from "@/components/PresentBox";
import { presentDesign } from "@/components/PresentBox/designs";
import { content } from "@/config/content";
import { popAt } from "@/lib/confetti";
import type { Quest } from "@/lib/questStore";
import { playSound } from "@/lib/sound";
import { ChristmasTree } from "./ChristmasTree";
import { PresentDialog } from "./PresentDialog";
import styles from "./Tree.module.css";

const MAX_PER_ROW = 4;

/** Splits presents into rows, the fuller row in front. */
function toRows(presents: number[]) {
  const rowCount = Math.ceil(presents.length / MAX_PER_ROW);
  const rows: number[][] = [];
  let start = 0;
  for (let row = 0; row < rowCount; row += 1) {
    const size = Math.floor((presents.length + row) / rowCount);
    rows.push(presents.slice(start, start + size));
    start += size;
  }
  return rows;
}

/** Something inside is trying to get out; every box has its own temper. */
const wriggle = (present: number) => ({
  animate: {
    rotate: [0, -5, 6, -6, 4, 0],
    x: [0, -2, 3, -3, 1, 0],
    y: [0, -3, 0, -7, 0, 0],
  },
  transition: {
    duration: 0.55 + (present % 3) * 0.08,
    repeat: Infinity,
    repeatDelay: 0.7 + ((present * 1.31) % 1.9),
    delay: 0.9 + ((present * 0.47) % 1.5),
  },
});

const BUBBLE_WIDTH = 216;
const EDGE = 8;

/** Where Santa's speech bubble goes, in pixels inside the stage. */
type BubbleSpot = { left: number; top: number; tail: number; beside: boolean };

/** Room the bubble needs above Santa; with less, it goes beside him instead. */
const ROOM_ABOVE = 110;

type TreeScreenProps = {
  quest: Quest;
  onChoose: (present: number) => void;
};

export function TreeScreen({ quest, onChoose }: TreeScreenProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [bubble, setBubble] = useState<BubbleSpot | null>(null);
  const [saying, setSaying] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const santaTop = useRef<SVGCircleElement>(null);
  const { caught, peeked } = quest;

  /** Santa speaks: the bubble opens right above his hat, wherever the tree ended up on this screen. */
  const speak = () => {
    const area = stage.current?.getBoundingClientRect();
    const hat = santaTop.current?.getBoundingClientRect();
    if (!area || !hat) return;
    const width = Math.min(BUBBLE_WIDTH, area.width - EDGE * 2);
    const x = hat.left - area.left;
    if (hat.top < ROOM_ABOVE) {
      // A short screen (a phone on its side): the bubble sits to the left of Santa.
      const left = Math.max(x - 46 - width, EDGE);
      setBubble({ left, top: Math.max(hat.top - 10, EDGE) - area.top, tail: 0, beside: true });
    } else {
      const left = Math.min(Math.max(x - 54, EDGE), area.width - width - EDGE);
      const tail = Math.min(Math.max(x - left, 24), width - 24);
      setBubble({ left, top: hat.top - area.top - 14, tail, beside: false });
    }
    playSound("hoho");
  };

  // He says his line once the tree has settled, and the presents thump down one by one.
  useEffect(() => {
    const timers = [
      window.setTimeout(speak, 1900),
      ...caught.map((_, index) =>
        window.setTimeout(() => playSound("thud", 120 + (index % 3) * 22), 420 + index * 70),
      ),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the screen opens
  }, []);

  // Then he leaves the visitor alone with the presents.
  useEffect(() => {
    if (!bubble) return;
    const timer = window.setTimeout(() => setBubble(null), 9000);
    return () => window.clearTimeout(timer);
  }, [bubble]);

  return (
    <main className={styles.screen}>
      <div className={styles.intro}>
        <h1 className="sr-only">{content.tree.title}</h1>
        {peeked.length > 0 && <p className={styles.points}>{content.tree.peeks(peeked.length)}</p>}
      </div>

      <div ref={stage} className={styles.stage}>
        <motion.div
          className={styles.treeHolder}
          initial={{ scale: 0.7, y: 80 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 140, damping: 13 }}
        >
          <ChristmasTree
            className={styles.tree}
            talking={bubble !== null}
            santaTop={santaTop}
            onSantaClick={() => {
              setSaying((current) => (current + 1) % content.tree.sayings.length);
              speak();
            }}
          />
        </motion.div>

        <AnimatePresence>
          {bubble && (
            <div
              className={styles.bubbleSpot}
              data-beside={bubble.beside}
              style={{ left: bubble.left, top: bubble.top, width: Math.min(BUBBLE_WIDTH, bubble.left + BUBBLE_WIDTH) }}
            >
              <motion.div
                key={saying}
                className={styles.bubble}
                role="status"
                style={{ transformOrigin: bubble.beside ? "100% 30%" : `${bubble.tail}px 100%` }}
                initial={{ opacity: 0, scale: 0.3 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.3 }}
                transition={{ type: "spring", stiffness: 380, damping: 22 }}
              >
                <strong className={styles.bubbleTitle}>{content.tree.sayings[saying]}</strong>
                <span className={styles.bubbleTail} style={bubble.beside ? undefined : { left: bubble.tail }} />
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <div className={styles.pile}>
          {toRows(caught).map((row, rowIndex) => (
            <div key={rowIndex} className={styles.row}>
              {row.map((present) => (
                <motion.button
                  key={present}
                  type="button"
                  className={styles.present}
                  aria-label={content.dialog.offerTitle(presentDesign(present).name)}
                  aria-haspopup="dialog"
                  data-silent
                  initial={{ y: "-70vh", rotate: present % 2 ? 40 : -40 }}
                  animate={{ y: 0, rotate: 0 }}
                  whileHover={{ y: -8 }}
                  whileTap={{ scaleX: 1.18, scaleY: 0.78, y: 6 }}
                  style={{ originY: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 170,
                    damping: 15,
                    delay: caught.indexOf(present) * 0.07,
                    scaleX: { type: "spring", stiffness: 600, damping: 9 },
                    scaleY: { type: "spring", stiffness: 600, damping: 9 },
                  }}
                  onClick={(event) => {
                    const box = event.currentTarget.getBoundingClientRect();
                    popAt(box.left + box.width / 2, box.top + box.height / 2);
                    playSound("rattle");
                    setSelected(present);
                  }}
                >
                  <motion.span className="block" {...wriggle(present)}>
                    <PresentBox present={present} mood="alive" className="block w-full" />
                  </motion.span>
                </motion.button>
              ))}
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selected !== null && (
          <PresentDialog
            key={selected}
            present={selected}
            gift={quest.contents[selected]}
            peeked={peeked.includes(selected)}
            peeks={peeked.length}
            canSwap={caught.length > 1}
            onChoose={() => onChoose(selected)}
            onClose={() => setSelected(null)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
