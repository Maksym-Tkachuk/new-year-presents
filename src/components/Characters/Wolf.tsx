import styles from "./Characters.module.css";

type WolfProps = {
  side: "left" | "right";
  reach: "up" | "down";
  tone?: "colour" | "lcd";
};

/**
 * The catcher. Drawn with the feet at (0, 0), about 170 units tall.
 * The basket rim is centred at (∓60, -154) when reaching up and (∓60, -70) when reaching down.
 */
export function Wolf({ side, reach, tone = "colour" }: WolfProps) {
  const basketY = reach === "up" ? -154 : -70;
  const arm = reach === "up" ? "M-12 -88 C-40 -84 -52 -100 -52 -128" : "M-12 -88 C-30 -86 -40 -74 -46 -58";
  const backArm = reach === "up" ? "M10 -90 C-20 -70 -62 -84 -66 -128" : "M8 -88 C-8 -52 -40 -40 -62 -48";

  return (
    <g className={tone === "lcd" ? styles.lcd : styles.colour} transform={side === "right" ? "scale(-1 1)" : undefined}>
      {/* Tail */}
      <path d="M12 -52 C40 -44 54 -62 48 -88 C62 -70 62 -30 14 -34Z" fill="var(--c-fur-dark)" />
      <path d="M48 -88 C53 -80 55 -73 54 -65 L44 -72Z" fill="var(--c-light)" />

      <path d={backArm} fill="none" stroke="var(--c-fur-dark)" strokeWidth="9" strokeLinecap="round" />

      {/* Legs and felt boots */}
      <path d="M-17 -56 H17 L18 -16 H4 L0 -40 L-4 -16 H-18Z" fill="var(--c-legs)" />
      <path d="M-20 -22 H-3 V0 H-28 C-30 -8 -20 -8 -20 -22Z" fill="var(--c-main)" stroke="var(--c-light)" strokeWidth="1.5" />
      <path d="M3 -22 H20 V0 H-4 C-5 -8 3 -8 3 -22Z" fill="var(--c-main)" stroke="var(--c-light)" strokeWidth="1.5" />

      {/* Jumper */}
      <path d="M-19 -98 C-24 -80 -24 -64 -22 -50 H22 C24 -64 24 -80 19 -98Z" fill="var(--c-main)" />
      <path d="M-22.5 -78 l5.6 -5 5.6 5 5.6 -5 5.6 5 5.6 -5 5.6 5 5.6 -5 5.6 5" fill="none" stroke="var(--c-second)" strokeWidth="3" strokeLinejoin="round" />
      <path d="M-22.5 -58 H22.5" stroke="var(--c-second)" strokeWidth="4" />

      {/* Ears */}
      <path d="M-15 -138 L-14 -168 L4 -146Z M2 -146 L18 -168 L20 -134Z" fill="var(--c-fur-dark)" stroke="var(--c-fur-dark)" strokeWidth="3" strokeLinejoin="round" />
      <path d="M-11 -146 L-11 -158 L-3 -148Z M8 -148 L15 -158 L16 -142Z" fill="var(--c-light)" />

      {/* Head */}
      <path d="M-18 -134 C-14 -152 18 -154 22 -130 L30 -118 L21 -116 L25 -106 L14 -106 C4 -100 -14 -102 -18 -112Z" fill="var(--c-fur)" />
      <path d="M-12 -127 C-26 -128 -44 -124 -46 -116 C-46 -106 -26 -102 -8 -106 C0 -110 -2 -124 -12 -127Z" fill="var(--c-light)" stroke="var(--c-fur-dark)" strokeWidth="1.5" />
      <ellipse cx="-44" cy="-119" rx="6" ry="4.6" fill="var(--c-ink)" />
      <path d="M-38 -110 C-28 -106 -18 -107 -10 -114" fill="none" stroke="var(--c-ink)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M-24 -108 l2 6 3 -6.5Z" fill="var(--c-light)" stroke="var(--c-ink)" strokeWidth="1" strokeLinejoin="round" />
      <ellipse cx="-9" cy="-134" rx="6" ry="7" fill="var(--c-light)" stroke="var(--c-ink)" strokeWidth="1.2" />
      <circle cx="-11.5" cy="-134" r="3" fill="var(--c-ink)" />
      <path d="M-18 -144 L-3 -142" stroke="var(--c-ink)" strokeWidth="3" strokeLinecap="round" />

      {/* Scarf */}
      <path d="M-20 -104 C-8 -96 10 -96 22 -104 L24 -94 C10 -86 -10 -86 -21 -94Z" fill="var(--c-second)" stroke="var(--c-ink)" strokeWidth="1.2" />
      <path d="M16 -96 C28 -92 34 -84 44 -88 L46 -78 C34 -72 22 -80 13 -88Z" fill="var(--c-second)" stroke="var(--c-ink)" strokeWidth="1.2" />

      {/* Basket and the arm in front */}
      <g transform={`translate(-60 ${basketY})`}>
        <path d="M-23 0 H23 L16 24 C8 28 -8 28 -16 24Z" fill="var(--c-wood)" stroke="var(--c-ink)" strokeWidth="2" strokeLinejoin="round" />
        <path d="M-20 9 H20 M-18 17 H18 M-10 2 L-7 26 M0 2 V27 M10 2 L7 26" stroke="var(--c-ink)" strokeWidth="1.6" opacity="0.7" />
        <rect x="-26" y="-3" width="52" height="7" rx="3.5" fill="var(--c-wood)" stroke="var(--c-ink)" strokeWidth="2" />
      </g>
      <path d={arm} fill="none" stroke="var(--c-light)" strokeWidth="13" strokeLinecap="round" />
      <path d={arm} fill="none" stroke="var(--c-fur)" strokeWidth="10" strokeLinecap="round" />
    </g>
  );
}
