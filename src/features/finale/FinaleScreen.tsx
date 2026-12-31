"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { PlaneIcon } from "@/components/Button/PlaneIcon";
import { ShareButton } from "@/components/Button/ShareButton";
import { PresentBox } from "@/components/PresentBox";
import { GiftReveal } from "@/components/PresentBox/GiftReveal";
import { presentDesign } from "@/components/PresentBox/designs";
import { content } from "@/config/content";
import { GIFTS } from "@/config/gifts";
import { celebrate, fireworks } from "@/lib/confetti";
import { playSound } from "@/lib/sound";
import type { Quest } from "@/lib/questStore";
import { makeGiftCard } from "@/lib/giftCard";
import { shareGiftCard } from "@/lib/share";
import styles from "./Finale.module.css";

const OPENS_AFTER_MS = 1500;

export function FinaleScreen({ quest, chosen }: { quest: Quest; chosen: number }) {
  const [open, setOpen] = useState(false);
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
    const timers = [
      window.setTimeout(() => others.length > 0 && playSound("skitter"), 350),
      window.setTimeout(() => {
        setOpen(true);
        celebrate();
        playSound("fanfare");
      }, OPENS_AFTER_MS),
      window.setTimeout(celebrate, OPENS_AFTER_MS + 900),
      ...[0, 1, 2, 3, 4, 5].map((shot) => window.setTimeout(fireworks, OPENS_AFTER_MS + 1700 + shot * 1100)),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the screen opens
  }, []);

  return (
    <main className={styles.screen}>
      {/* Everyone who wasn't chosen makes a run for it */}
      <div className={styles.runners} aria-hidden="true">
        {others.map((present, index) => {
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
        <GiftReveal present={chosen} gift={quest.contents[chosen]} open={open} nervous />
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
