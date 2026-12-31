"use client";

import { motion } from "motion/react";
import { useEffect } from "react";
import { Button } from "@/components/Button";
import { Dialog } from "@/components/Dialog";
import { PresentBox } from "@/components/PresentBox";
import { content } from "@/config/content";
import { playSound } from "@/lib/sound";
import styles from "./Game.module.css";

type ResultsDialogProps = {
  caught: number[];
  total: number;
  onKeep: () => void;
  onRetry: () => void;
};

export function ResultsDialog({ caught, total, onKeep, onRetry }: ResultsDialogProps) {
  const { results } = content;
  const count = caught.length;
  const all = count === total;

  useEffect(() => {
    const timer = window.setTimeout(() => playSound(all ? "win" : count > 0 ? "ok" : "lose"), 250);
    return () => window.clearTimeout(timer);
  }, [all, count]);

  let title = results.some(count, total);
  let note = results.someNote;
  if (all) [title, note] = [results.all(total), results.allNote];
  if (count === 0) [title, note] = [results.none, results.noneNote];

  return (
    <Dialog labelledBy="results-title">
      <div className={styles.results}>
        {count > 0 && (
          <div className={styles.haul}>
            {caught.map((present, index) => (
              <motion.div
                key={present}
                initial={{ y: -80, opacity: 0, rotate: -20 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                transition={{ delay: 0.25 + index * 0.08, type: "spring", stiffness: 420, damping: 18 }}
              >
                <PresentBox present={present} className="size-16" />
              </motion.div>
            ))}
          </div>
        )}
        <h2 id="results-title" className={styles.resultsTitle}>
          {title}
        </h2>
        <p className={styles.resultsNote}>{note}</p>
        <div className={styles.resultsActions}>
          {count > 0 && (
            <Button onClick={onKeep}>{results.keep}</Button>
          )}
          {!all && (
            <Button variant={count > 0 ? "secondary" : "primary"} onClick={onRetry}>
              {count > 0 ? results.retry : results.retryNone}
            </Button>
          )}
        </div>
      </div>
    </Dialog>
  );
}
