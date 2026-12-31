"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/Button";
import { PlaneIcon } from "@/components/Button/PlaneIcon";
import { Dialog } from "@/components/Dialog";
import { PointsCard } from "@/components/PointsCard";
import { GiftReveal } from "@/components/PresentBox/GiftReveal";
import { presentDesign } from "@/components/PresentBox/designs";
import { content } from "@/config/content";
import { markPeeked } from "@/lib/questStore";
import { messageHost } from "@/lib/share";
import { playSound } from "@/lib/sound";
import styles from "./Tree.module.css";

type Step = "offer" | "toll" | "inside" | "confirm";

type PresentDialogProps = {
  present: number;
  gift: number;
  peeked: boolean;
  /** How many presents have been looked into so far. */
  peeks: number;
  /** False when this is the only present under the tree. */
  canSwap: boolean;
  onChoose: () => void;
  onClose: () => void;
};

export function PresentDialog({ present, gift, peeked, peeks, canSwap, onChoose, onClose }: PresentDialogProps) {
  const [step, setStep] = useState<Step>(peeked ? "inside" : "offer");
  const [sent, setSent] = useState(false);
  const { dialog } = content;

  const send = () => {
    messageHost(content.telegram.peek, `/ticket/${peeks + 1}/`);
    setSent(true);
  };

  // Opened by a tap, not right after sending: the visitor is in Telegram then and would miss it.
  const lookInside = () => {
    markPeeked(present);
    setStep("inside");
    playSound("reveal");
  };

  const text = {
    offer: { title: dialog.offerTitle(presentDesign(present).name), note: dialog.offerNote },
    toll: { title: dialog.tollTitle, note: null },
    inside: { title: dialog.offerTitle(presentDesign(present).name), note: null },
    confirm: { title: dialog.confirmTitle, note: canSwap ? dialog.confirmNote : null },
  }[step];

  return (
    <Dialog labelledBy="present-title" onDismiss={onClose}>
      <div className={styles.dialog}>
        <div className={styles.reveal} data-step={step}>
          <GiftReveal present={present} gift={gift} open={peeked} nervous={step === "confirm"} />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            className={styles.step}
            initial={{ opacity: 0, x: 36 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -36 }}
            transition={{ duration: 0.18 }}
          >
            {/* The ticket and the gift card speak for themselves; the title stays for screen readers */}
            <h2
              id="present-title"
              className={step === "toll" || step === "inside" ? "sr-only" : styles.dialogTitle}
            >
              {text.title}
            </h2>
            {text.note && <p className={styles.dialogNote}>{text.note}</p>}

            {step === "offer" && (
              <div className={styles.actions}>
                <Button onClick={() => setStep("confirm")}>{dialog.take}</Button>
                <Button variant="secondary" onClick={() => setStep("toll")}>
                  {dialog.check}
                </Button>
              </div>
            )}

            {step === "toll" && (
              <div className={styles.actions}>
                <PointsCard total={peeks + 1} />
                {sent && <Button onClick={lookInside}>{dialog.sent}</Button>}
                <Button variant={sent ? "secondary" : "primary"} onClick={send}>
                  <PlaneIcon />
                  {sent ? dialog.sendAgain : dialog.send}
                </Button>
              </div>
            )}

            {step === "inside" && (
              <div className={styles.actions}>
                <Button onClick={() => setStep("confirm")}>{dialog.take}</Button>
                <Button variant="secondary" onClick={onClose}>
                  {dialog.putBack}
                </Button>
              </div>
            )}

            {step === "confirm" && (
              <div className={styles.actions}>
                <Button onClick={onChoose}>{dialog.confirm}</Button>
                <Button variant="secondary" onClick={onClose}>
                  {canSwap ? dialog.another : dialog.putBack}
                </Button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </Dialog>
  );
}
