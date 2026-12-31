"use client";

import { motion, useAnimate } from "motion/react";
import { useEffect, useState, type MouseEvent } from "react";
import { Button } from "@/components/Button";
import { PlaneIcon } from "@/components/Button/PlaneIcon";
import { ShareButton } from "@/components/Button/ShareButton";
import { PresentBox } from "@/components/PresentBox";
import { GiftReveal } from "@/components/PresentBox/GiftReveal";
import { presentDesign } from "@/components/PresentBox/designs";
import { content } from "@/config/content";
import { GIFTS } from "@/config/gifts";
import { celebrate, fireworks, popAt } from "@/lib/confetti";
import { buzz } from "@/lib/haptics";
import { playSound } from "@/lib/sound";
import { markOpened, type Quest } from "@/lib/questStore";
import { makeGiftCard } from "@/lib/giftCard";
import { shareGiftCard } from "@/lib/share";
import styles from "./Finale.module.css";

/** Knocks it takes to open the present. */
const KNOCKS = 3;

export function FinaleScreen({ quest, chosen }: { quest: Quest; chosen: number }) {
  const open = quest.opened;
  const [knocks, setKnocks] = useState(0);
  // On a repeated visit the others are long gone.
  const [firstVisit] = useState(!open);
  const [box, animateBox] = useAnimate<HTMLDivElement>();
  const [card, setCard] = useState<File | null>(null);
  const [saved, setSaved] = useState(false);
  const gift = GIFTS[quest.contents[chosen]];
  const others = quest.caught.filter((present) => present !== chosen);

  // Drawn in advance: browsers open the share sheet only right after a tap.
  useEffect(() => {
    let current = true;
    makeGiftCard(gift).then(
      (file) => current && setCard(file),
      (error) => console.error("The gift card wasn't drawn", error),
    );
    return () => {
      current = false;
    };
  }, [gift]);

  const sendCard = async () => {
    const text = content.telegram.chosen(presentDesign(chosen).name, gift.title, quest.peeked.length);
    setSaved((await shareGiftCard(card, text)) === "saved");
  };

  useEffect(() => {
    if (!firstVisit || others.length === 0) return;
    const timer = window.setTimeout(() => playSound("skitter"), 350);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the screen opens
  }, []);

  // The show starts when the lid flies off, and in short form on a repeated visit.
  useEffect(() => {
    if (!open) return;
    const shots = firstVisit ? [1700, 2800, 3900, 5000, 6100, 7200] : [700, 1700];
    const timers = shots.map((delay) => window.setTimeout(fireworks, delay));
    if (firstVisit) timers.push(window.setTimeout(celebrate, 900));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [open, firstVisit]);

  const knock = (event: MouseEvent<HTMLButtonElement>) => {
    const area = event.currentTarget.getBoundingClientRect();
    popAt(area.left + area.width / 2, area.top + area.height / 2);
    if (open) return playSound("twinkle");

    const count = knocks + 1;
    setKnocks(count);
    buzz(20 * count);
    if (count >= KNOCKS) {
      markOpened();
      celebrate();
      playSound("fanfare");
      return;
    }
    playSound("rattle");
    const force = count * 7;
    animateBox(
      box.current,
      { rotate: [0, -force, force, -force / 2, 0], scale: [1, 1 + count * 0.06, 0.94, 1] },
      { duration: 0.45 },
    );
  };

  return (
    <main className={styles.screen}>
      {/* Everyone who wasn't chosen makes a run for it */}
      <div className={styles.runners} aria-hidden="true">
        {firstVisit && others.map((present, index) => {
          const direction = index % 2 ? 1 : -1;
          return (
            <motion.div
              key={present}
              className={styles.runner}
              initial={{ x: direction * (20 + index * 12), y: 0 }}
              animate={{ x: `${direction * 75}vw`, y: [0, -14, 0, -10, 0, -14, 0, -10, 0] }}
              transition={{ duration: 1.8, delay: 0.25 + index * 0.13, ease: "easeIn" }}
            >
              <PresentBox present={present} running className="w-full" />
            </motion.div>
          );
        })}
      </div>

      <motion.div
        className={styles.prize}
        initial={{ scale: 0.4, y: 160 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 160, damping: 13 }}
      >
        <div ref={box}>
          <GiftReveal present={chosen} gift={quest.contents[chosen]} open={open} nervous />
        </div>
        <button
          type="button"
          className={styles.knock}
          aria-label={open ? content.finale.again : content.finale.knock}
          data-silent
          onClick={knock}
        />
        {!open && (
          <motion.p
            key={knocks}
            className={styles.hint}
            role="status"
            initial={{ scale: knocks === 0 ? 0 : 1.5 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 14, delay: knocks === 0 ? 1.2 : 0 }}
          >
            {knocks === 0 ? content.finale.knock : content.finale.knockMore(KNOCKS - knocks)}
          </motion.p>
        )}
      </motion.div>

      <motion.div
        className={styles.words}
        initial={false}
        animate={{ opacity: open ? 1 : 0, y: open ? 0 : 20 }}
        transition={{ delay: open ? 0.4 : 0 }}
        inert={!open}
      >
        <h1 className={styles.title}>{content.finale.title}</h1>
        <Button onClick={sendCard}>
          <PlaneIcon />
          {content.finale.sendCard}
        </Button>
        {saved && (
          <p className={styles.saved} role="status">
            {content.finale.saved}
          </p>
        )}
        <ShareButton label={content.finale.share} />
      </motion.div>
    </main>
  );
}
