import { ImageResponse } from "next/og";
import { TICKET, ticketImage } from "@/components/PointsCard/art";
import { content } from "@/config/content";
import { GIFTS } from "@/config/gifts";
import { scatter } from "@/lib/scatter";

export const dynamic = "force-static";
export const dynamicParams = false;

/** The names end in .png because static hosts tell the file type by its extension. */
export const generateStaticParams = () => GIFTS.map((_, index) => ({ file: `${index + 1}.png` }));

/** Only the letters the picture needs, as TTF: the picture generator can't read WOFF2. */
async function loadFont(family: string, text: string) {
  const css = await fetch(`https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(text)}`);
  const url = (await css.text()).match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
  if (!url) throw new Error(`Google Fonts didn't return ${family}`);
  return (await fetch(url)).arrayBuffer();
}

const LIGHTS = ["#ffd75a", "#ff5a6e", "#6fd3f2", "#ffa24a", "#7be0b0"];

/** Night sky, golden rays, snow and a string of lights behind the ticket. */
function backdrop() {
  const rays = Array.from({ length: 20 }, (_, i) => {
    const at = (turn: number) => `${(600 + Math.cos(turn) * 900).toFixed(0)} ${(330 + Math.sin(turn) * 900).toFixed(0)}`;
    const start = (i * Math.PI) / 10;
    return `<path d="M600 330 L${at(start)} L${at(start + 0.16)}Z"/>`;
  }).join("");
  const snow = Array.from({ length: 90 }, (_, i) => {
    const [x, y, r] = [scatter(i) * 1200, scatter(i + 500) * 630, 2 + scatter(i + 900) * 5];
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" opacity="${(0.3 + scatter(i + 70) * 0.6).toFixed(2)}"/>`;
  }).join("");
  const wire = (x: number) => 14 + Math.abs(Math.sin((x / 400) * Math.PI)) * 34;
  const points = Array.from({ length: 61 }, (_, i) => `${i * 20},${wire(i * 20).toFixed(1)}`).join(" ");
  const lights = Array.from({ length: 15 }, (_, i) => {
    const x = 40 + i * 80;
    const color = LIGHTS[i % LIGHTS.length];
    return `<circle cx="${x}" cy="${wire(x) + 9}" r="34" fill="${color}" opacity="0.18"/><circle cx="${x}" cy="${wire(x) + 9}" r="20" fill="${color}" opacity="0.3"/><circle cx="${x}" cy="${wire(x) + 9}" r="10" fill="${color}"/><circle cx="${x - 3}" cy="${wire(x) + 6}" r="3" fill="#fff"/>`;
  }).join("");
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b24"/><stop offset="0.55" stop-color="#1c2c70"/><stop offset="1" stop-color="#7a5fb0"/></linearGradient>
<radialGradient id="g"><stop offset="0" stop-color="#ffd75a" stop-opacity="0.75"/><stop offset="1" stop-color="#ffd75a" stop-opacity="0"/></radialGradient></defs>
<rect width="1200" height="630" fill="url(#s)"/><ellipse cx="600" cy="330" rx="640" ry="400" fill="url(#g)"/><g fill="#ffe28a" opacity="0.16">${rays}</g>
<path d="M0 560 C260 500 460 590 700 550 C900 520 1050 580 1200 540 V630 H0Z" fill="#f5f9ff"/><g fill="#fff">${snow}</g>
<polyline points="${points}" fill="none" stroke="#0a3324" stroke-width="5"/>${lights}</svg>`)}`;
}

/** The picture Telegram shows in the message about points. */
export async function GET(_request: Request, { params }: RouteContext<"/ticket-card/[file]">) {
  const { points } = content;
  const looks = Number.parseInt((await params).file, 10);
  const total = points.total(looks);
  const [display, body] = await Promise.all([
    loadFont("Dela+Gothic+One", points.amount),
    loadFont("Golos+Text:wght@600", points.top + points.to + total),
  ]);
  const scale = 1.1;
  const [width, height] = [TICKET.width * scale, TICKET.height * scale];

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a picture, not a page */}
        <img src={backdrop()} width={1200} height={630} style={{ position: "absolute", left: 0, top: 0 }} />
        <div style={{ position: "relative", display: "flex", width, height, marginTop: 40, transform: "rotate(-3deg)" }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a picture, not a page */}
          <img src={ticketImage} width={width} height={height} style={{ position: "absolute", left: 0, top: 0 }} />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              width: width * 0.705,
              height,
              color: "#f5f9ff",
              fontFamily: "Golos",
              fontSize: 39,
            }}
          >
            <div style={{ display: "flex" }}>{points.top}</div>
            <div
              style={{
                display: "flex",
                fontFamily: "Dela",
                fontSize: 176,
                lineHeight: 1.12,
                color: "transparent",
                backgroundImage: "linear-gradient(180deg, #fffbe0 15%, #ffc93c 55%, #e08a12 95%)",
                backgroundClip: "text",
              }}
            >
              {points.amount}
            </div>
            <div style={{ display: "flex" }}>{points.to}</div>
            {looks > 1 && <div style={{ display: "flex", marginTop: 10, fontSize: 37, color: "#ffe28a" }}>{total}</div>}
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Dela", data: display },
        { name: "Golos", data: body, weight: 600 },
      ],
    },
  );
}
