"use client";

import { motion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { content } from "@/config/content";
import { playSound } from "@/lib/sound";
import styles from "./Dialog.module.css";

type DialogProps = {
  labelledBy: string;
  children: ReactNode;
  /** Leave out when the visitor has to pick one of the buttons inside. */
  onDismiss?: () => void;
};

/** Bottom sheet on phones, centred card on larger screens. Render inside AnimatePresence. */
export function Dialog({ labelledBy, children, onDismiss }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    playSound("pop");
  }, []);

  return (
    <motion.dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={labelledBy}
      initial="hidden"
      animate="shown"
      exit="hidden"
      onCancel={(event) => {
        event.preventDefault();
        onDismiss?.();
      }}
      onClose={() => {
        // Browsers force-close on a repeated Escape; keep it open when a choice is required.
        if (onDismiss) onDismiss();
        else ref.current?.showModal();
      }}
    >
      <motion.div
        className={styles.backdrop}
        variants={{ hidden: { opacity: 0 }, shown: { opacity: 1 } }}
        onClick={onDismiss}
      />
      <motion.div
        className={styles.sheet}
        variants={{ hidden: { y: "110%" }, shown: { y: 0 } }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
      >
        {onDismiss && (
          <button
            type="button"
            className={styles.close}
            onClick={onDismiss}
            aria-label={content.dialog.close}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6">
              <path d="M6 6 18 18M18 6 6 18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </button>
        )}
        {children}
      </motion.div>
    </motion.dialog>
  );
}
