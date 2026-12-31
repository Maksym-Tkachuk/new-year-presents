import type { CSSProperties } from "react";
import styles from "./Scene.module.css";

/** Repeatable pseudo-random numbers, so the server and the browser draw the same sky. */
const scatter = (index: number, salt: number) => {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

const FLAKES = Array.from({ length: 34 }, (_, index) => ({
  "--left": `${(scatter(index, 1) * 100).toFixed(2)}%`,
  "--size": `${(3 + scatter(index, 2) * 6).toFixed(2)}px`,
  "--drift": `${(-30 + scatter(index, 3) * 60).toFixed(2)}px`,
  "--duration": `${(9 + scatter(index, 4) * 11).toFixed(2)}s`,
  "--delay": `${(-20 * scatter(index, 5)).toFixed(2)}s`,
  "--strength": (0.35 + scatter(index, 6) * 0.55).toFixed(2),
}));

const HOUSES = [
  { x: 560, y: 196, wall: "berry", scale: 1 },
  { x: 668, y: 176, wall: "dusk", scale: 0.85 },
  { x: 838, y: 190, wall: "plum", scale: 0.95 },
  { x: 212, y: 206, wall: "lagoon", scale: 1 },
  { x: 1156, y: 210, wall: "berry", scale: 1.05 },
];

const FIRS = [
  [508, 214, 0.9], [540, 206, 0.6], [628, 196, 0.8], [742, 176, 1], [780, 182, 0.7],
  [908, 204, 1], [944, 212, 0.7], [120, 222, 1.1], [300, 214, 0.8], [390, 218, 1],
  [1050, 220, 0.9], [1252, 226, 1.1], [1340, 232, 0.8],
];

/** Sparkles on the snow in front. */
const GLINTS = [
  [470, 300, 0], [612, 330, 1.2], [700, 286, 2.1], [790, 318, 0.6], [884, 290, 1.7], [960, 336, 2.6],
  [240, 310, 0.9], [1120, 316, 1.4], [1300, 300, 0.3], [530, 360, 2.3], [840, 366, 1],
];

const STARS = Array.from({ length: 48 }, (_, index) => ({
  "--left": `${(scatter(index, 11) * 100).toFixed(2)}%`,
  "--top": `${(scatter(index, 12) * 56).toFixed(2)}%`,
  "--size": `${(1 + scatter(index, 13) * 2).toFixed(2)}px`,
  "--duration": `${(2 + scatter(index, 14) * 4).toFixed(2)}s`,
  "--delay": `${(-6 * scatter(index, 15)).toFixed(2)}s`,
}));

export function Scene() {
  return (
    <div className={styles.scene} aria-hidden="true">
      <div className={styles.aurora} />
      {STARS.map((star, index) => (
        <span key={index} className={styles.star} style={star as CSSProperties} />
      ))}
      <span className={styles.shooting} />
      <svg className={styles.hills} viewBox="0 0 1440 400" preserveAspectRatio="xMidYMax slice" overflow="visible">
        <defs>
          <linearGradient id="scene-back" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5273c4" />
            <stop offset="0.6" stopColor="#2a4a86" />
          </linearGradient>
          <linearGradient id="scene-mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#dce9ff" />
            <stop offset="0.7" stopColor="#9db6e6" />
          </linearGradient>
          <linearGradient id="scene-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#d5e2fa" />
          </linearGradient>
          <radialGradient id="scene-moon">
            <stop offset="0" stopColor="#fff6d8" stopOpacity="0.95" />
            <stop offset="0.3" stopColor="#ffe9b0" stopOpacity="0.4" />
            <stop offset="1" stopColor="#ffe9b0" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="scene-window">
            <stop offset="0" stopColor="#ffd75a" stopOpacity="0.75" />
            <stop offset="1" stopColor="#ffd75a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="860" cy="84" r="170" fill="url(#scene-moon)" />
        <circle cx="860" cy="84" r="48" fill="#fff8e1" />
        <circle cx="844" cy="72" r="9" fill="#f1e3b8" opacity="0.7" />
        <circle cx="874" cy="98" r="6" fill="#f1e3b8" opacity="0.7" />
        <circle cx="872" cy="66" r="4" fill="#f1e3b8" opacity="0.7" />
        {/* Santa's sleigh crosses the moon now and then */}
        <g className={styles.sleigh} fill="#1a2350" stroke="#1a2350" strokeLinecap="round" opacity="0">
          <animateTransform attributeName="transform" type="translate" values="730 120; 730 120; 990 52" keyTimes="0;0.6;1" dur="18s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.6;0.66;0.94;1" dur="18s" repeatCount="indefinite" />
          <g transform="rotate(-14)">
            {[0, 24].map((x) => (
              <g key={x} transform={`translate(${x} 0)`}>
                <ellipse cx="0" cy="0" rx="8" ry="3.6" stroke="none" />
                <path d="M6 -1 L11 -8 L15 -7" fill="none" strokeWidth="3" />
                <path d="M11 -9 L9 -15 M11 -9 L14 -15 M10 -12 L7 -13" fill="none" strokeWidth="1.2" />
                <path d="M-5 2 L-10 9 M-3 2 L-4 10 M4 2 L8 9 M6 1 L12 6" fill="none" strokeWidth="1.6" />
              </g>
            ))}
            <path d="M-12 0 H-26" fill="none" strokeWidth="1" />
            <path d="M-52 -4 H-30 C-26 -4 -25 -9 -27 -12 L-22 -10 C-20 -3 -24 3 -30 3 H-50Z" stroke="none" />
            <path d="M-54 6 H-28 C-24 6 -23 3 -24 1" fill="none" strokeWidth="1.6" />
            <circle cx="-38" cy="-9" r="4.6" stroke="none" />
            <path d="M-42 -12 L-36 -19 L-34 -12Z" stroke="none" />
            <circle cx="-47" cy="-8" r="5.5" stroke="none" />
          </g>
        </g>
        <path d="M0 170 C160 90 300 130 470 168 C620 80 760 70 900 150 C1060 90 1240 80 1440 160 V400 H0Z" fill="url(#scene-back)" />
        <path d="M0 230 C200 180 360 230 560 196 C700 166 860 170 980 214 C1140 240 1300 200 1440 236 V400 H0Z" fill="url(#scene-mid)" />
        {FIRS.map(([x, y, scale]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
            <path d="M0 -58 L15 -30 H9 L21 -6 H-21 L-9 -30 H-15Z" fill="var(--color-fir-deep)" />
            <path d="M0 -58 L7 -44 C3 -41 -3 -46 -7 -44Z" fill="var(--color-snow)" />
            <path d="M-9 -30 C-4 -27 4 -33 9 -30 L5 -36 H-5Z" fill="var(--color-snow)" opacity="0.8" />
            <rect x="-3" y="-7" width="6" height="10" fill="var(--color-ink)" />
          </g>
        ))}
        {HOUSES.map(({ x, y, wall, scale }) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
            <circle cx="0" cy="-16" r="46" fill="url(#scene-window)" />
            {[0, 1, 2].map((puff) => (
              <circle key={puff} className={styles.smoke} cx="16.5" cy="-64" r="5" fill="#dfe8fb" opacity="0">
                <animateTransform attributeName="transform" type="translate" values="0 0; 14 -46" dur="4.5s" begin={`${puff * 1.5}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0;0.55;0" dur="4.5s" begin={`${puff * 1.5}s`} repeatCount="indefinite" />
                <animate attributeName="r" values="3;9" dur="4.5s" begin={`${puff * 1.5}s`} repeatCount="indefinite" />
              </circle>
            ))}
            <rect x="12" y="-60" width="9" height="22" fill="var(--color-ink)" />
            <rect x="-26" y="-34" width="52" height="38" fill={`var(--color-${wall})`} />
            <rect x="-26" y="-34" width="52" height="8" fill="var(--color-ink)" opacity="0.25" />
            <path d="M-34 -32 L0 -62 L34 -32Z" fill="var(--color-snow)" />
            <rect x="-18" y="-24" width="13" height="14" rx="1.5" fill="#ffe28a" />
            <rect x="5" y="-24" width="13" height="14" rx="1.5" fill="#ffe28a" />
          </g>
        ))}
        <path d="M0 290 C240 226 460 262 700 246 C960 228 1180 292 1440 252 V400 H0Z" fill="url(#scene-front)" />
        <g transform="translate(556 268)">
          <ellipse cx="2" cy="1" rx="26" ry="5" fill="#9db6e6" opacity="0.5" />
          <path d="M-12 -34 L-30 -46 M-30 -46 L-34 -52 M-30 -46 L-36 -44 M12 -34 L30 -44 M30 -44 L36 -42 M30 -44 L33 -51" stroke="#5a3a22" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <circle cy="-16" r="18" fill="#fff" />
          <circle cy="-40" r="13" fill="#fff" />
          <circle cy="-59" r="9.5" fill="#fff" />
          <path d="M-18 -16 A18 18 0 0 0 16 -8 A20 20 0 0 1 -18 -16Z" fill="#c9dcf6" opacity="0.7" />
          <path d="M-9 -50 Q0 -45 9 -50 L10 -46 Q0 -41 -10 -46Z" fill="#d42a45" />
          <path d="M5 -48 L9 -34 L3 -34Z" fill="#d42a45" />
          <rect x="-8" y="-78" width="16" height="12" rx="1.5" fill="#0b1433" />
          <rect x="-12" y="-68" width="24" height="3.5" rx="1.5" fill="#0b1433" />
          <rect x="-8" y="-71" width="16" height="3" fill="#d42a45" />
          <circle cx="-3.4" cy="-61" r="1.4" fill="#0b1433" />
          <circle cx="3.4" cy="-61" r="1.4" fill="#0b1433" />
          <path d="M0 -58 L11 -55.5 L0 -54.5Z" fill="#ff8a1e" />
          <circle cy="-42" r="1.5" fill="#0b1433" />
          <circle cy="-34" r="1.5" fill="#0b1433" />
        </g>
        {GLINTS.map(([x, y, delay]) => (
          <path key={x} transform={`translate(${x} ${y})`} d="M0 -6 L1.4 -1.4 L6 0 L1.4 1.4 L0 6 L-1.4 1.4 L-6 0 L-1.4 -1.4Z" fill="#fff" opacity="0">
            <animate attributeName="opacity" values="0;1;0;0" keyTimes="0;0.12;0.3;1" dur="3.4s" begin={`${delay}s`} repeatCount="indefinite" />
          </path>
        ))}
      </svg>
      {FLAKES.map((flake, index) => (
        <span key={index} className={styles.flake} data-near={index % 5 === 0} style={flake as CSSProperties} />
      ))}
    </div>
  );
}
