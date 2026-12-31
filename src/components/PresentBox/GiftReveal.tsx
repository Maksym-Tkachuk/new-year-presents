"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { content } from "@/config/content";
import { GIFTS } from "@/config/gifts";
import { popAt } from "@/lib/confetti";
import { PresentBox } from ".";
import styles from "./GiftReveal.module.css";

/** Seconds the box strains before the lid flies off. */
const STRAIN = 0.55;

type GiftRevealProps = {
  present: number;
  gift: number;
  open: boolean;
  /** Shakes harder while the visitor is making up their mind. */
  nervous?: boolean;
};

/** A large present; when it opens, a card with the gift rises out of it. */
export function GiftReveal({ present, gift, open, nervous = false }: GiftRevealProps) {
  const { title, note, image } = GIFTS[gift];
  const [startedOpen] = useState(open);
  // Opened in front of the visitor: play the whole show. Already open: just show it.
  const opening = open && !startedOpen;
  const wait = opening ? STRAIN : 0;
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!opening) return;
    const timer = window.setTimeout(() => {
      const box = boxRef.current?.getBoundingClientRect();
      if (box) popAt(box.left + box.width / 2, box.top + box.height * 0.3);
    }, STRAIN * 1000);
    return () => window.clearTimeout(timer);
  }, [opening]);

  return (
    <div className={styles.reveal} data-open={open} data-picture={Boolean(image)}>
      {open && (
        <motion.div
          className={styles.rays}
          initial={{ opacity: 0, scale: 0.3 }}
          animate={{ opacity: 1, scale: 1, rotate: 360 }}
          transition={{
            opacity: { duration: 0.6, delay: wait },
            scale: { type: "spring", stiffness: 120, damping: 14, delay: wait },
            rotate: { duration: 26, repeat: Infinity, ease: "linear" },
          }}
        />
      )}
      {opening && (
        <motion.div
          className={styles.flash}
          initial={{ opacity: 0, scale: 0.2 }}
          animate={{ opacity: [0, 1, 0], scale: [0.2, 1.5, 2.3] }}
          transition={{ duration: 0.7, delay: wait, ease: "easeOut" }}
        />
      )}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className={styles.card}
            initial={{ y: 150, scale: 0.2, opacity: 0, rotate: 14 }}
            animate={{ y: 0, scale: 1, opacity: 1, rotate: -2 }}
            transition={{ type: "spring", stiffness: 190, damping: 13, delay: wait + 0.22 }}
            role="status"
          >
            <span className={styles.bulbs} aria-hidden="true" />
            <span className={styles.bow} aria-hidden="true">
              <svg viewBox="-60 -40 120 80">
                <path d="M0 0 L26 36 L13 33 L6 40Z M0 0 L-26 36 L-13 33 L-6 40Z" fill="#8a1430" />
                <path d="M0 0 C16 -42 62 -36 54 -4 C50 18 20 14 0 0 C-20 14 -50 18 -54 -4 C-62 -36 -16 -42 0 0Z" fill="#e8354f" stroke="#ff8a98" strokeWidth="1.5" />
                <path d="M7 -2 C18 -22 42 -20 39 -5 C36 6 18 5 7 -2Z M-7 -2 C-18 -22 -42 -20 -39 -5 C-36 6 -18 5 -7 -2Z" fill="#7a0f26" />
                <rect x="-10" y="-10" width="20" height="20" rx="7" fill="#ffd75a" />
              </svg>
            </span>
            <span className="sr-only">{content.dialog.inside}</span>
            <strong className={styles.gift} data-long={title.length > 16}>{title}</strong>
            {note && <span className={styles.note}>{note}</span>}
            {image && (
              <span className={styles.picture}>
                <Image src={`${process.env.NEXT_PUBLIC_BASE_PATH}${image}`} alt="" fill sizes="18rem" loading="eager" className="object-cover" />
                <span className={styles.gloss} />
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <motion.div
        className={styles.entrance}
        initial={{ scale: 0.2, y: 60, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 14 }}
      >
        <motion.div
          ref={boxRef}
          className={styles.box}
          style={{ originY: 1 }}
          animate={
            open
              ? {
                  y: 0,
                  rotate: opening ? [0, -10, 10, -9, 9, 0] : 0,
                  scaleY: opening ? [1, 0.82, 0.78, 1.22, 0.94, 1] : 1,
                  scaleX: opening ? [1, 1.12, 1.16, 0.86, 1.05, 1] : 1,
                }
              : { rotate: [0, -5, 6, -6, 4, 0], y: [0, -4, 0, -9, 0, 0], scaleX: 1, scaleY: 1 }
          }
          transition={
            open
              ? { duration: opening ? 0.95 : 0.2, times: opening ? [0, 0.2, 0.55, 0.68, 0.85, 1] : undefined }
              : { duration: 0.5, repeat: Infinity, repeatDelay: nervous ? 0.15 : 0.9 }
          }
        >
          <PresentBox
            present={present}
            mood={open ? "open" : "alive"}
            popLid={opening}
            lidDelay={STRAIN}
            className="block w-full"
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
