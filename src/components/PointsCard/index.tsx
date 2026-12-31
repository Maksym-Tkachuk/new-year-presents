"use client";

import { motion } from "motion/react";
import { content } from "@/config/content";
import styles from "./PointsCard.module.css";

/** The golden ticket that pays for a look. `total` counts this look too. */
export function PointsCard({ total }: { total: number }) {
  const { points } = content;
  return (
    <motion.div
      className={styles.ticket}
      initial={{ rotateY: 90, rotate: -10, scale: 0.7 }}
      animate={{ rotateY: 0, rotate: -2, scale: 1 }}
      transition={{ type: "spring", stiffness: 150, damping: 12, delay: 0.1 }}
    >
      <span className={styles.shine} aria-hidden="true" />
      <span className={styles.top}>{points.top}</span>
      <strong className={styles.amount}>{points.amount}</strong>
      <span className={styles.to}>{points.to}</span>
      <span className={styles.total}>{points.total(total)}</span>
    </motion.div>
  );
}
