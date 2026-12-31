import styles from "./Characters.module.css";

/** Santa in his sleigh, flying left. Drawn around (0, 0), about 120 × 80 units. */
export function Santa({ tone = "colour" }: { tone?: "colour" | "lcd" }) {
  return (
    <g className={tone === "lcd" ? styles.lcd : styles.colour}>
      {/* Sack */}
      <path d="M10 10 C4 -14 12 -26 26 -28 L24 -35 L38 -34 L34 -27 C50 -20 54 -4 46 12Z" fill="var(--c-sack)" stroke="var(--c-light)" strokeWidth="1.5" />
      <path d="M23 -28 L36 -27" stroke="var(--c-second)" strokeWidth="3" strokeLinecap="round" />

      {/* Coat */}
      <path d="M-24 14 C-24 -6 -16 -16 -6 -16 C8 -16 14 -4 14 14Z" fill="var(--c-main)" stroke="var(--c-light)" strokeWidth="1.5" />
      <path d="M-14 -4 C-24 -2 -32 0 -38 -6" fill="none" stroke="var(--c-main)" strokeWidth="8" strokeLinecap="round" />
      <circle cx="-40" cy="-8" r="5" fill="var(--c-ink)" />

      {/* Head */}
      <circle cx="-9" cy="-27" r="11" fill="var(--c-skin)" stroke="var(--c-ink)" strokeWidth="1" />
      <path d="M-21 -26 C-22 -8 -10 -4 -2 -8 C6 -12 5 -22 2 -28 C-2 -20 -10 -20 -14 -22 C-16 -20 -20 -22 -21 -26Z" fill="var(--c-light)" stroke="var(--c-ink)" strokeWidth="1.2" />
      <circle cx="-14.5" cy="-28" r="1.7" fill="var(--c-ink)" />
      <circle cx="-19.5" cy="-24" r="2.6" fill="var(--c-main)" stroke="var(--c-ink)" strokeWidth="0.8" />
      <path d="M-20 -33 C-16 -48 2 -50 16 -38 C8 -40 4 -36 3 -31Z" fill="var(--c-main)" />
      <rect x="-22" y="-36" width="27" height="6" rx="3" fill="var(--c-light)" stroke="var(--c-ink)" strokeWidth="1" transform="rotate(4 -9 -33)" />
      <circle cx="17" cy="-36" r="4.5" fill="var(--c-light)" stroke="var(--c-ink)" strokeWidth="1" />

      {/* Sleigh */}
      <path d="M-52 2 C-60 -6 -50 -14 -46 -6 C-42 4 -36 6 -28 6 H40 C48 6 50 -4 52 -12 L60 -10 C60 14 54 28 40 28 H-30 C-46 28 -46 12 -52 2Z" fill="var(--c-ink)" stroke="var(--c-light)" strokeWidth="1.5" />
      <path d="M-34 14 H44" stroke="var(--c-second)" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 8" />
      <path d="M-24 28 V36 M26 28 V36 M-50 28 C-52 36 -44 37 -38 37 H46" fill="none" stroke="var(--c-ink)" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  );
}
