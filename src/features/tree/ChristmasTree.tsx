"use client";

import { useState, type KeyboardEvent, type RefObject } from "react";
import { content } from "@/config/content";
import { fireworks } from "@/lib/confetti";
import { Bauble, Mandarin } from "./Ornaments";
import styles from "./Tree.module.css";

const TIERS = [
  { top: 58, bottom: 168, half: 62, scallops: 3 },
  { top: 112, bottom: 252, half: 98, scallops: 4 },
  { top: 184, bottom: 344, half: 134, scallops: 5 },
  { top: 262, bottom: 444, half: 170, scallops: 6 },
];

const BULBS = ["gold", "berry", "sky", "mandarin", "snow"];

function tierPath({ top, bottom, half, scallops }: (typeof TIERS)[number]) {
  const step = (half * 2) / scallops;
  let path = `M200 ${top} C${200 + half * 0.25} ${top + (bottom - top) * 0.55} ${200 + half * 0.7} ${bottom - 26} ${200 + half} ${bottom - 8}`;
  for (let i = 0; i < scallops; i += 1) {
    const x = 200 + half - step * (i + 1);
    const y = i === scallops - 1 ? bottom - 8 : bottom - 4;
    path += ` Q${x + step / 2} ${bottom + 24} ${x} ${y}`;
  }
  return `${path} C${200 - half * 0.7} ${bottom - 26} ${200 - half * 0.25} ${top + (bottom - top) * 0.55} 200 ${top}Z`;
}

/** A string of lights sagging across one tier. */
const garland = TIERS.flatMap(({ top, bottom, half }, tier) => {
  const count = 4 + tier * 2;
  return Array.from({ length: count }, (_, index) => {
    const t = (index + 0.5) / count;
    const reach = half * 0.74;
    return {
      x: 200 - reach + t * reach * 2,
      y: top + (bottom - top) * 0.62 + Math.sin(t * Math.PI) * 22 + (t - 0.5) * 14,
      tier,
      bulb: BULBS[(index + tier) % BULBS.length],
      delay: ((index * 0.7 + tier * 0.4) % 2.4).toFixed(2),
    };
  });
});

const BAUBLES: [number, number, string][] = [[228, 200, "#e23a55"], [158, 286, "#4fb3cf"], [246, 282, "#b98cf2"], [112, 380, "#ffc93c"], [196, 386, "#e23a55"], [284, 378, "#4fb3cf"]];

const TWINKLES = [[140, 178, 0], [264, 250, 0.8], [84, 362, 1.5], [314, 366, 0.4], [200, 108, 1.1], [232, 432, 1.9], [62, 430, 0.6]];

const MANDARINS = [
  [172, 236], [252, 226], [128, 322], [214, 326], [290, 330], [92, 420], [168, 424], [252, 418], [318, 424], [206, 152],
];

const strings = TIERS.map((_, tier) =>
  garland
    .filter((bulb) => bulb.tier === tier)
    .map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" "),
);

const BULB_COLORS: Record<string, string> = {
  gold: "#ffd75a",
  berry: "#ff5a6e",
  sky: "#6fd3f2",
  mandarin: "#ffa24a",
  snow: "#ffffff",
};

/** Each touch of the star switches the lights to the next show. */
const LIGHT_SHOWS = ["calm", "party", "rainbow"];

const onEnter = (action: () => void) => (event: KeyboardEvent) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  action();
};

type ChristmasTreeProps = {
  className?: string;
  /** Santa leans out further while his speech bubble is open. */
  talking: boolean;
  onSantaClick: () => void;
  /** Marks the top of Santa's hat when he is leaning out, so the speech bubble can find him. */
  santaTop: RefObject<SVGCircleElement | null>;
};

export function ChristmasTree({ className, talking, onSantaClick, santaTop }: ChristmasTreeProps) {
  const [show, setShow] = useState(0);
  const nextShow = () => {
    setShow((current) => (current + 1) % LIGHT_SHOWS.length);
    fireworks();
  };

  return (
    <svg
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMax meet"
      className={className}
      overflow="visible"
      data-lights={LIGHT_SHOWS[show]}
    >
      <defs>
        <linearGradient id="tree-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#35b37c" />
          <stop offset="1" stopColor="#14573d" />
        </linearGradient>
        <linearGradient id="tree-b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a9c6c" />
          <stop offset="1" stopColor="#0e4631" />
        </linearGradient>
        <radialGradient id="tree-mandarin" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffd08a" />
          <stop offset="0.55" stopColor="#ff8a1e" />
          <stop offset="1" stopColor="#d9620a" />
        </radialGradient>
        <radialGradient id="tree-star">
          <stop offset="0" stopColor="#fffbe0" />
          <stop offset="0.55" stopColor="#ffd75a" />
          <stop offset="1" stopColor="#ffab1a" />
        </radialGradient>
        <radialGradient id="tree-starglow">
          <stop offset="0" stopColor="#fff3b0" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffd75a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="tree-ground">
          <stop offset="0.4" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c9dcf6" />
        </radialGradient>
        {Object.entries(BULB_COLORS).map(([name, color]) => (
          <radialGradient key={name} id={`tree-halo-${name}`}>
            <stop offset="0" stopColor={color} stopOpacity="0.85" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </radialGradient>
        ))}
        <radialGradient id="tree-glass" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </radialGradient>
      </defs>

      <ellipse cx="200" cy="488" rx="190" ry="20" fill="url(#tree-ground)" />
      <rect x="180" y="430" width="40" height="58" rx="4" fill="#6b3f24" />
      <rect x="180" y="430" width="14" height="58" rx="4" fill="#8a5632" />
      {/* Santa keeps an eye on the presents from behind the tree */}
      <circle ref={santaTop} cx="78" cy="168" r="1" fill="none" />
      <g transform="translate(150 224)">
        <g
          className={styles.peek}
          data-talking={talking}
          role="button"
          tabIndex={0}
          aria-label={content.tree.santa}
          onClick={onSantaClick}
          onKeyDown={onEnter(onSantaClick)}
        >
          <path d="M-30 -12 C-26 -52 24 -56 32 -12Z" fill="#d42a45" />
          <path d="M-8 -46 C-34 -50 -46 -30 -44 -10" fill="none" stroke="#d42a45" strokeWidth="14" strokeLinecap="round" />
          <circle cx="-44" cy="-5" r="9" fill="#fff" />
          <ellipse cx="0" cy="2" rx="26" ry="22" fill="#f6c9a4" />
          <rect x="-35" y="-19" width="70" height="14" rx="7" fill="#fff" />
          <path d="M-28 2 C-30 38 -12 50 0 50 C12 50 30 38 28 2 C20 16 8 13 0 11 C-8 13 -20 16 -28 2Z" fill="#e8eefa" />
          <ellipse cx="-9" cy="13" rx="11" ry="5.5" fill="#fff" />
          <ellipse cx="9" cy="13" rx="11" ry="5.5" fill="#fff" />
          <circle cx="0" cy="8" r="5" fill="#f08a8a" />
          <ellipse cx="-17" cy="6" rx="5" ry="3" fill="#ff9fb0" opacity="0.7" />
          <ellipse cx="17" cy="6" rx="5" ry="3" fill="#ff9fb0" opacity="0.7" />
          <g className={styles.peekEyes}>
            <circle cx="-10" cy="-2" r="3.6" fill="#0b1433" />
            <circle cx="10" cy="-2" r="3.6" fill="#0b1433" />
            <circle cx="-11" cy="-3.2" r="1.2" fill="#fff" />
            <circle cx="9" cy="-3.2" r="1.2" fill="#fff" />
          </g>
          <path d="M-16 -9 Q-10 -13 -5 -10 M5 -10 Q10 -13 16 -9" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </g>
      </g>
      {[...TIERS].reverse().map((tier, index) => (
        <g key={tier.top}>
          <path d={tierPath(tier)} fill="#0a3324" transform="translate(0 10)" />
          <path
            d={tierPath(tier)}
            fill={index % 2 ? "url(#tree-a)" : "url(#tree-b)"}
            stroke="#fff"
            strokeOpacity="0.16"
            strokeWidth="2.5"
          />
        </g>
      ))}
      <path
        d="M200 56 C208 82 220 104 236 122 C226 130 218 118 210 126 C202 134 196 120 188 126 C180 132 172 126 164 122 C180 104 192 82 200 56Z"
        fill="#fff"
      />
      {strings.map((points) => (
        <polyline key={points} points={points} fill="none" stroke="#ffe9a8" strokeOpacity="0.55" strokeWidth="1.5" />
      ))}
      {MANDARINS.map(([x, y]) => (
        <Mandarin key={`${x}-${y}`} x={x} y={y}>
          <circle r="11" fill="url(#tree-mandarin)" />
          <path d="M0 -10 C2 -18 12 -18 14 -14 C10 -8 4 -8 0 -10Z" fill="#7fc36a" />
          <circle cx="-4" cy="-4" r="2.5" fill="#fff" opacity="0.75" />
        </Mandarin>
      ))}
      {BAUBLES.map(([x, y, color], index) => (
        <Bauble key={`${x}-${y}`} x={x} y={y} note={index}>
          <path d="M0 -22 V-10" stroke="#ffe9a8" strokeWidth="1.2" />
          <rect x="-3" y="-12.5" width="6" height="4" rx="1" fill="#ffd75a" />
          <circle r="9.5" fill={color} />
          <circle r="9.5" fill="url(#tree-glass)" />
          <ellipse cx="-3.4" cy="-3.8" rx="2.6" ry="1.7" fill="#fff" opacity="0.85" transform="rotate(-30 -3.4 -3.8)" />
        </Bauble>
      ))}
      {garland.map(({ x, y, bulb, delay }) => (
        <g
          key={`${x}-${y}`}
          className={styles.bulb}
          transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
          style={{ animationDelay: `-${delay}s` }}
        >
          <circle r="15" fill={`url(#tree-halo-${bulb})`} />
          <circle r="4.5" fill={BULB_COLORS[bulb]} />
          <circle cx="-1.3" cy="-1.3" r="1.4" fill="#fff" opacity="0.9" />
        </g>
      ))}
      <circle className={styles.starGlow} cx="200" cy="54" r="80" fill="url(#tree-starglow)" />
      <g
        className={styles.star}
        role="button"
        tabIndex={0}
        aria-label={content.tree.star}
        onClick={nextShow}
        onKeyDown={onEnter(nextShow)}
      >
      <path
        d="M200 6 L208 34 L232 24 L218 46 L244 56 L217 62 L228 86 L205 72 L200 98 L195 72 L172 86 L183 62 L156 56 L182 46 L168 24 L192 34Z"
        fill="url(#tree-star)"
        stroke="#fff6c9"
        strokeWidth="1.5"
      />
      <circle cx="200" cy="54" r="9" fill="#fff" />
      </g>
      {TWINKLES.map(([x, y, delay]) => (
        <path
          key={`${x}-${y}`}
          transform={`translate(${x} ${y})`}
          d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2Z"
          fill="#fff"
          opacity="0"
          pointerEvents="none"
        >
          <animate attributeName="opacity" values="0;1;0;0" keyTimes="0;0.15;0.35;1" dur="2.6s" begin={`${delay}s`} repeatCount="indefinite" />
        </path>
      ))}
    </svg>
  );
}
