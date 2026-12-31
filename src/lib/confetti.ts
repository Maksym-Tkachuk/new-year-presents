import confetti from "canvas-confetti";
import { playSound } from "./sound";

const COLORS = ["#ff8a1e", "#d42a45", "#ffc93c", "#f4f9f7", "#4fb3cf", "#1f7a54"];

const shared: confetti.Options = {
  colors: COLORS,
  disableForReducedMotion: true,
  ticks: 260,
  zIndex: 60,
};

/** Two cannons from the bottom corners. */
export function celebrate() {
  playSound("pop");
  for (const side of [0, 1]) {
    confetti({
      ...shared,
      particleCount: 70,
      angle: side === 0 ? 62 : 118,
      spread: 58,
      startVelocity: 58,
      origin: { x: side, y: 0.85 },
    });
  }
}

/** A small burst at a point on the screen, in pixels. */
export function popAt(clientX: number, clientY: number) {
  confetti({
    ...shared,
    particleCount: 34,
    spread: 100,
    startVelocity: 24,
    scalar: 0.85,
    ticks: 120,
    origin: { x: clientX / window.innerWidth, y: clientY / window.innerHeight },
  });
}

/** One firework somewhere in the upper sky. */
export function fireworks() {
  playSound("firework");
  confetti({
    ...shared,
    particleCount: 60,
    spread: 360,
    startVelocity: 26,
    gravity: 0.55,
    decay: 0.92,
    scalar: 0.8,
    ticks: 110,
    shapes: ["star", "circle"],
    origin: { x: 0.15 + Math.random() * 0.7, y: 0.12 + Math.random() * 0.22 },
  });
}
