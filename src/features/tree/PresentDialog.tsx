"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/Button";
import { Dialog } from "@/components/Dialog";
import { GiftReveal } from "@/components/PresentBox/GiftReveal";
import { presentDesign } from "@/components/PresentBox/designs";
import { content } from "@/config/content";
import { payForPeek } from "@/lib/questStore";
import { playSound } from "@/lib/sound";
import styles from "./Tree.module.css";

type Step = "offer" | "toll" | "inside" | "confirm";

type PresentDialogProps = {
  present: number;
  gift: number;
  peeked: boolean;
  /** False when this is the only present under the tree. */
  canSwap: boolean;
  onChoose: () => void;
  onClose: () => void;
};

export function PresentDialog({ present, gift, peeked, canSwap, onChoose, onClose }: PresentDialogProps) {
  const [step, setStep] = useState<Step>(peeked ? "inside" : "offer");
  const [payment, setPayment] = useState<"idle" | "sending" | "failed">("idle");
  const [testMode, setTestMode] = useState(false);
  const { dialog } = content;

  const pay = async () => {
    setPayment("sending");
    try {
      const delivered = await payForPeek(present);
      setTestMode(!delivered);
      setPayment("idle");
      setStep("inside");
      playSound("reveal");
    } catch {
      setPayment("failed");
      playSound("error");
    }
  };

  const text = {
    offer: { title: dialog.offerTitle(presentDesign(present).name), note: dialog.offerNote },
    toll: { title: dialog.tollTitle, note: dialog.tollNote },
    inside: { title: dialog.offerTitle(presentDesign(present).name), note: null },
    confirm: { title: dialog.confirmTitle, note: canSwap ? dialog.confirmNote : null },
  }[step];

  return (
    <Dialog labelledBy="present-title" onDismiss={onClose}>
      <div className={styles.dialog}>
        <GiftReveal present={present} gift={gift} open={peeked} nervous={step === "confirm"} />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            className={styles.step}
            initial={{ opacity: 0, x: 36 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -36 }}
            transition={{ duration: 0.18 }}
          >
            <h2 id="present-title" className={styles.dialogTitle}>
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
                {payment === "failed" && (
                  <p className={styles.failure} role="alert">
                    {dialog.sendFailed}
                  </p>
                )}
                <Button onClick={pay} disabled={payment === "sending"}>
                  <PlaneIcon />
                  {payment === "sending" ? dialog.sending : dialog.send}
                </Button>
              </div>
            )}

            {step === "inside" && (
              <div className={styles.actions}>
                {testMode && <p className={styles.testMode}>{dialog.testMode}</p>}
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

function PlaneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden="true">
      <path d="M2.5 11.2 21 3.6c.8-.3 1.5.4 1.2 1.3l-3 14.3c-.2.9-1.2 1.2-1.9.7l-4.6-3.4-2.3 2.3c-.4.4-1 .3-1.2-.3l-1.5-4.7-4.9-1.5c-.9-.3-.9-1 .2-1.5Zm6.8 2.4.7 3.2.6-2.6 7-6.8-8.3 6.2Z" fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
