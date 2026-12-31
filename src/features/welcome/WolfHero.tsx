"use client";

import { motion } from "motion/react";

const FUR = "url(#hero-fur)";
const FUR_DARK = "#5b6c8a";
const CREAM = "#f6f8fd";
const INK = "#0b1433";

function Boot({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="-9" y="200" width="18" height="30" rx="6" fill="#16224f" />
      <path d="M-12 228 H11 V242 Q11 250 3 250 H-22 Q-28 250 -27 244 Q-26 236 -12 234Z" fill="url(#hero-boot)" />
      <path d="M-25 246 Q-12 252 6 248" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
      <rect x="-14" y="222" width="27" height="10" rx="5" fill="#fff" />
    </g>
  );
}

/** The wolf from the game, drawn large for the greeting: Santa hat, basket full of presents. */
export function WolfHero({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 262" className={className} overflow="visible" aria-hidden="true">
      <defs>
        <linearGradient id="hero-fur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b4c2d8" />
          <stop offset="1" stopColor="#74879f" />
        </linearGradient>
        <linearGradient id="hero-jumper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff5a6e" />
          <stop offset="1" stopColor="#b81d38" />
        </linearGradient>
        <linearGradient id="hero-boot" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff5a6e" />
          <stop offset="1" stopColor="#a8152f" />
        </linearGradient>
        <linearGradient id="hero-basket" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e3a665" />
          <stop offset="1" stopColor="#a8683a" />
        </linearGradient>
        <linearGradient id="hero-scarf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe28a" />
          <stop offset="1" stopColor="#ffb020" />
        </linearGradient>
        <radialGradient id="hero-eye" cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#3a4a86" />
          <stop offset="1" stopColor={INK} />
        </radialGradient>
      </defs>

      <ellipse cx="120" cy="251" rx="78" ry="9" fill={INK} opacity="0.22" />

      {/* Tail */}
      <motion.g
        style={{ originX: 0, originY: 1 }}
        animate={{ rotate: [0, 9, -4, 9, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut" }}
      >
        <path d="M150 214 C196 224 226 192 212 150 C206 132 188 138 191 154 C196 178 180 190 150 186Z" fill={FUR_DARK} />
        <path d="M212 150 C206 132 188 138 191 154 C194 164 200 168 207 168 C212 164 214 158 212 150Z" fill={CREAM} />
      </motion.g>

      <Boot x={103} />
      <g transform="translate(240 0) scale(-1 1)">
        <Boot x={103} />
      </g>

      <motion.g
        animate={{ y: [0, -3, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* Jumper */}
        <path d="M80 152 C74 182 80 206 88 216 H152 C160 206 166 182 160 152 C150 138 90 138 80 152Z" fill="url(#hero-jumper)" />
        <path d="M82 206 H158 L152 216 H88Z" fill="#8f1429" />
        <path d="M79 190 l8 -7 8 7 8 -7 8 7 8 -7 8 7 8 -7 8 7 8 -7 8 7" fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" opacity="0.9" />

        {/* Scarf */}
        <path d="M140 150 L158 147 L164 184 L147 187Z" fill="url(#hero-scarf)" />
        <path d="M148 187 l-1 7 M154 186 l0 7 M160 185 l1 7" stroke="#ffb020" strokeWidth="3" strokeLinecap="round" />
        <path d="M82 138 C100 152 140 152 158 138 L161 152 C140 167 100 167 79 152Z" fill="url(#hero-scarf)" />
        <path d="M84 146 C102 158 138 158 156 146" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="2.5" strokeLinecap="round" />

        {/* Ear */}
        <path d="M68 86 L50 14 L112 50Z" fill={FUR} strokeLinejoin="round" stroke={FUR} strokeWidth="6" />
        <path d="M72 68 L60 30 L96 52Z" fill="#ff9fb0" />

        {/* Head */}
        <path d="M68 92 L46 104 L66 110 L50 126 L78 126Z" fill={FUR} />
        <path d="M172 92 L194 104 L174 110 L190 126 L162 126Z" fill={FUR} />
        <ellipse cx="120" cy="96" rx="54" ry="47" fill={FUR} />
        <path d="M120 80 C102 66 78 82 82 108 C86 132 106 141 120 141 C134 141 154 132 158 108 C162 82 138 66 120 80Z" fill={CREAM} />

        {/* Santa hat */}
        <path d="M98 48 C108 6 162 2 182 44 C187 55 186 64 183 72 L170 64 C170 56 168 53 164 56Z" fill="url(#hero-jumper)" />
        <path d="M96 52 Q130 32 168 58" fill="none" stroke="#fff" strokeWidth="15" strokeLinecap="round" />
        <circle cx="182" cy="76" r="10" fill="#fff" />

        {/* Face */}
        <ellipse cx="91" cy="118" rx="8" ry="5" fill="#ff9fb0" opacity="0.6" />
        <ellipse cx="149" cy="118" rx="8" ry="5" fill="#ff9fb0" opacity="0.6" />
        <motion.g
          animate={{ scaleY: [1, 1, 0.1, 1] }}
          transition={{ duration: 3.6, times: [0, 0.92, 0.96, 1], repeat: Infinity }}
        >
          {[102, 138].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="99" rx="10" ry="12" fill="#fff" />
              <ellipse cx={x + (x < 120 ? 1.5 : -1.5)} cy="100" rx="7" ry="8.5" fill="url(#hero-eye)" />
              <circle cx={x - 1.5} cy="96" r="2.8" fill="#fff" />
              <circle cx={x + 3} cy="103" r="1.3" fill="#fff" opacity="0.8" />
            </g>
          ))}
        </motion.g>
        <path d="M92 84 Q101 79 110 83 M130 83 Q139 79 148 84" fill="none" stroke={FUR_DARK} strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="120" cy="123" rx="21" ry="14" fill="#fff" />
        <path d="M116 129 Q120 140 124 129 Q120 127 116 129Z" fill="#ff7d95" />
        <path d="M120 119 V125 M120 125 Q113 133 105 127 M120 125 Q127 133 135 127" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M111 110 Q120 105 129 110 Q127 118 120 120 Q113 118 111 110Z" fill={INK} />
        <ellipse cx="117" cy="111" rx="3" ry="1.6" fill="#fff" opacity="0.7" />

        {/* Presents in the basket */}
        <motion.g
          animate={{ y: [0, -2.5, 0] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <g transform="rotate(-10 104 168)">
            <rect x="95" y="158" width="19" height="22" rx="2" fill="#4fb3cf" />
            <rect x="102" y="158" width="5" height="22" fill="#fff" />
          </g>
          <rect x="111" y="150" width="20" height="30" rx="2" fill="#ffc93c" />
          <rect x="118.5" y="150" width="5" height="30" fill="#d42a45" />
          <path d="M121 150 C114 140 108 146 112 150Z M121 150 C128 140 134 146 130 150Z" fill="#d42a45" />
          <g transform="rotate(9 138 168)">
            <rect x="129" y="160" width="18" height="20" rx="2" fill="#7d4296" />
            <rect x="135.5" y="160" width="5" height="20" fill="#ff8a1e" />
          </g>
        </motion.g>

        {/* Basket */}
        <path d="M90 182 H150 L143 207 Q120 213 97 207Z" fill="url(#hero-basket)" />
        <path d="M93 191 H147 M95 199 H145 M105 183 L108 209 M120 183 V210 M135 183 L132 209" stroke="#7a4a2b" strokeWidth="1.80" opacity="0.55" />
        <rect x="85" y="175" width="70" height="10" rx="5" fill="#f0b877" />
        <rect x="88" y="177" width="64" height="2.5" rx="1.25" fill="#fff" opacity="0.45" />

        {/* Arms */}
        <path d="M84 160 C70 176 76 196 94 197" fill="none" stroke="url(#hero-jumper)" strokeWidth="16" strokeLinecap="round" />
        <path d="M156 160 C170 176 164 196 146 197" fill="none" stroke="url(#hero-jumper)" strokeWidth="16" strokeLinecap="round" />
        <circle cx="96" cy="197" r="9.5" fill={CREAM} />
        <circle cx="144" cy="197" r="9.5" fill={CREAM} />
      </motion.g>
    </svg>
  );
}
