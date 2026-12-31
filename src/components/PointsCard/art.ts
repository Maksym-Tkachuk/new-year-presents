/** The ticket without its words, as SVG text: the site and the Telegram picture both draw it. */
export const TICKET = { width: 860, height: 460 };

const { width: W, height: H } = TICKET;
const TEAR = 610;

/** Scalloped short sides and a notch at both ends of the tear line. */
function outline() {
  const teeth = 10;
  const step = (H - 40) / teeth;
  let path = `M20 0 H${TEAR - 22} A22 22 0 0 0 ${TEAR + 22} 0 H${W - 20} V20`;
  for (let i = 0; i < teeth; i += 1) path += ` a${step / 2} ${step / 2} 0 0 0 0 ${step}`;
  path += ` V${H} H${TEAR + 22} A22 22 0 0 0 ${TEAR - 22} ${H} H20 V${H - 20}`;
  for (let i = 0; i < teeth; i += 1) path += ` a${step / 2} ${step / 2} 0 0 0 0 ${-step}`;
  return `${path}Z`;
}

const rays = Array.from({ length: 24 }, (_, i) => {
  const at = (turn: number) => `${(305 + Math.cos(turn) * 700).toFixed(0)} ${(225 + Math.sin(turn) * 700).toFixed(0)}`;
  const start = (i * Math.PI) / 12;
  return `<path d="M305 225 L${at(start)} L${at(start + 0.13)}Z"/>`;
}).join("");

const snowflake = (x: number, y: number, size: number) =>
  `<g transform="translate(${x} ${y}) scale(${size})" stroke="url(#t-gold)" stroke-width="3" stroke-linecap="round" fill="none">${[0, 60, 120]
    .map((turn) => `<path transform="rotate(${turn})" d="M0 -22 V22 M-7 -17 L0 -10 L7 -17 M-7 17 L0 10 L7 17"/>`)
    .join("")}</g>`;

const sparkle = (x: number, y: number, size: number) =>
  `<path transform="translate(${x} ${y}) scale(${size})" d="M0 -12 L2.6 -2.6 L12 0 L2.6 2.6 L0 12 L-2.6 2.6 L-12 0 L-2.6 -2.6Z" fill="#fff6c9"/>`;

export const ticketSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
<linearGradient id="t-paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8354f"/><stop offset="0.5" stop-color="#b81e3a"/><stop offset="1" stop-color="#7a0f26"/></linearGradient>
<linearGradient id="t-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b8"/><stop offset="0.35" stop-color="#ffc93c"/><stop offset="0.6" stop-color="#c98512"/><stop offset="1" stop-color="#ffe28a"/></linearGradient>
<linearGradient id="t-box" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2fa877"/><stop offset="1" stop-color="#125039"/></linearGradient>
<radialGradient id="t-glow"><stop offset="0" stop-color="#ffe28a" stop-opacity="0.75"/><stop offset="1" stop-color="#ffc93c" stop-opacity="0"/></radialGradient>
<clipPath id="t-clip"><path d="${outline()}"/></clipPath>
</defs>
<g clip-path="url(#t-clip)">
<rect width="${W}" height="${H}" fill="url(#t-paper)"/>
<g fill="#ffd9a0" opacity="0.1">${rays}</g>
<circle cx="735" cy="235" r="150" fill="url(#t-glow)"/>
<rect x="34" y="24" width="${TEAR - 56}" height="${H - 48}" rx="22" fill="none" stroke="url(#t-gold)" stroke-width="5"/>
<rect x="46" y="36" width="${TEAR - 80}" height="${H - 72}" rx="14" fill="none" stroke="#ffe28a" stroke-opacity="0.45" stroke-width="2"/>
<path d="M${TEAR} 34 V${H - 34}" stroke="#ffe28a" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 15"/>
${snowflake(78, 68, 0.62)}${snowflake(524, 384, 0.85)}${snowflake(82, 388, 0.7)}${snowflake(534, 68, 0.62)}
<g transform="translate(735 262)">
<rect x="-70" y="-28" width="140" height="42" rx="6" fill="#0b1433"/>
<ellipse cx="-24" cy="-10" rx="18" ry="17" fill="#fff"/><ellipse cx="24" cy="-10" rx="18" ry="17" fill="#fff"/>
<circle cx="-30" cy="-8" r="9" fill="#0b1433"/><circle cx="18" cy="-8" r="9" fill="#0b1433"/>
<circle cx="-33" cy="-12" r="3" fill="#fff"/><circle cx="15" cy="-12" r="3" fill="#fff"/>
<rect x="-78" y="6" width="156" height="104" rx="8" fill="url(#t-box)"/>
<rect x="-14" y="6" width="28" height="104" fill="url(#t-gold)"/>
<rect x="-78" y="6" width="156" height="10" fill="#0b1433" opacity="0.25"/>
<g transform="translate(0 -34) rotate(-9)">
<rect x="-88" y="-28" width="176" height="32" rx="7" fill="#1f7a54"/><rect x="-82" y="-24" width="164" height="5" rx="2.5" fill="#fff" opacity="0.35"/>
<rect x="-14" y="-28" width="28" height="32" fill="url(#t-gold)"/>
<path d="M0 -28 C-18 -78 -78 -72 -62 -42 C-54 -28 -20 -26 0 -28 C20 -26 54 -28 62 -42 C78 -72 18 -78 0 -28Z" fill="url(#t-gold)"/>
<path d="M-8 -34 C-20 -58 -50 -58 -47 -44 C-42 -34 -22 -33 -8 -34Z M8 -34 C20 -58 50 -58 47 -44 C42 -34 22 -33 8 -34Z" fill="#7a4a06" opacity="0.4"/>
<rect x="-12" y="-42" width="24" height="18" rx="7" fill="#ffe28a"/>
</g></g>
${sparkle(655, 96, 1.3)}${sparkle(812, 128, 1)}${sparkle(660, 392, 0.9)}${sparkle(806, 410, 1.2)}${sparkle(468, 404, 0.8)}
</g>
</svg>`;

export const ticketImage = `data:image/svg+xml,${encodeURIComponent(ticketSvg)}`;
