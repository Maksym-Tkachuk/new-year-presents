"use client";

import { motion } from "motion/react";
import type { CSSProperties } from "react";
import { content } from "@/config/content";
import { ticketImage } from "./art";
import styles from "./PointsCard.module.css";

/** The golden ticket that pays for a look. `total` counts this look too. */
export function PointsCard({ total }: { total: number }) {
  const { points } = content;
  return (
    <motion.div
      className={styles.ticket}
      style={{ "--art": `url("${ticketImage}")` } as CSSProperties}
      initial={{ rotateY: 90, rotate: -10, scale: 0.7 }}
      animate={{ rotateY: 0, rotate: -2, scale: 1 }}
      whileTap={{ scale: 0.95, rotate: 2 }}
      transition={{ type: "spring", stiffness: 150, damping: 12, delay: 0.1 }}
    >
      <div className={styles.face}>
        <div className={styles.words}>
          <span className={styles.top}>{points.top}</span>
          <strong className={styles.amount}>{points.amount}</strong>
          <span className={styles.to}>{points.to}</span>
          {total > 1 && <span className={styles.total}>{points.total(total)}</span>}
        </div>
        <span className={styles.shine} aria-hidden="true" />
      </div>
    </motion.div>
  );
}
