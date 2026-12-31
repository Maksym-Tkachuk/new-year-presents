"use client";

import { useEffect } from "react";
import { content } from "@/config/content";
import { playSound, toggleMuted, unlockSound, useMuted } from "@/lib/sound";
import styles from "./SoundToggle.module.css";

/** Corner button that turns music and sounds off. Also starts the music: at once if allowed, or on the first tap. */
export function SoundToggle() {
  const muted = useMuted();

  useEffect(() => {
    const wake = () => unlockSound();
    wake();
    const click = (event: MouseEvent) => {
      const button = (event.target as Element).closest?.("button");
      if (button && !button.hasAttribute("data-silent")) playSound("tap");
    };
    const gestures = ["pointerdown", "pointerup", "touchend", "keydown", "click"] as const;
    gestures.forEach((gesture) => window.addEventListener(gesture, wake, true));
    window.addEventListener("click", click, true);
    return () => {
      gestures.forEach((gesture) => window.removeEventListener(gesture, wake, true));
      window.removeEventListener("click", click, true);
    };
  }, []);

  return (
    <button
      type="button"
      className={styles.toggle}
      aria-label={muted ? content.sound.turnOn : content.sound.turnOff}
      onClick={toggleMuted}
    >
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        {muted ? (
          <path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        ) : (
          <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        )}
      </svg>
    </button>
  );
}
