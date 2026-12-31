"use client";

import { motion } from "motion/react";
import styles from "./Welcome.module.css";

/** The one big button of the greeting: a red block under a cap of snow. */
export function StartButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <motion.button
      type="button"
      className={styles.start}
      whileTap={{ y: 6 }}
      transition={{ type: "spring", stiffness: 900, damping: 30 }}
      onClick={onClick}
    >
      <span className={styles.startGlow} />
      <span className={styles.startFace}>
        <span className={styles.startShine} />
        <span className={styles.startIcon}>
          <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true">
            <rect x="3" y="10" width="18" height="11" rx="2" fill="#d42a45" />
            <rect x="2" y="6.5" width="20" height="5" rx="1.5" fill="#ff5a6e" />
            <rect x="10.5" y="6.5" width="3" height="14.5" fill="#fff" />
            <path d="M12 6.500 C8 1 3.500 4 6 6.500Z M12 6.500 C16 1 20.500 4 18 6.500Z" fill="#fff" />
          </svg>
        </span>
        <span className={styles.startLabel}>{label}</span>
      </span>
      <svg className={styles.startSnow} viewBox="0 0 300 26" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M4 14 C4 4 16 2 30 2 H270 C284 2 296 4 296 14 C296 22 286 20 282 14 C278 20 268 24 262 14 C256 20 240 18 236 12 C228 22 214 24 206 12 C198 18 180 20 172 12 C164 24 148 22 142 12 C134 18 118 22 110 12 C102 22 86 24 80 12 C72 18 58 20 52 12 C46 22 34 24 28 14 C22 20 4 22 4 14Z"
          fill="#fff"
        />
      </svg>
    </motion.button>
  );
}
