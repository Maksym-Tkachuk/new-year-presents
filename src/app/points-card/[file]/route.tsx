import { ImageResponse } from "next/og";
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

/** The picture Telegram shows under the message about points. */
export async function GET(_request: Request, { params }: RouteContext<"/points-card/[file]">) {
  const { points } = content;
  const total = points.total(Number.parseInt((await params).file, 10));
  const [display, body] = await Promise.all([
    loadFont("Dela+Gothic+One", points.amount),
    loadFont("Golos+Text:wght@600", points.top + points.to + total),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(180deg, #070b24, #101f4d 60%, #2a4a86)",
        }}
      >
        {Array.from({ length: 70 }, (_, flake) => (
          <div
            key={flake}
            style={{
              position: "absolute",
              left: scatter(flake) * 1200,
              top: scatter(flake + 500) * 630,
              width: 5 + ((flake * 7) % 9),
              height: 5 + ((flake * 7) % 9),
              borderRadius: 20,
              background: "#fff",
              opacity: 0.25 + ((flake * 37) % 60) / 100,
            }}
          />
        ))}
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            width: 860,
            height: 460,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            transform: "rotate(-3deg)",
            borderRadius: 44,
            background: "linear-gradient(150deg, #ffe28a, #ffc93c 55%, #ffb020)",
            boxShadow: "0 30px 70px rgba(3, 6, 24, 0.6)",
            color: "#0b1433",
            fontFamily: "Golos",
            fontSize: 38,
          }}
        >
          <div style={{ position: "absolute", left: -36, top: 194, width: 72, height: 72, borderRadius: 36, background: "#12235a" }} />
          <div style={{ position: "absolute", right: -36, top: 194, width: 72, height: 72, borderRadius: 36, background: "#12235a" }} />
          <div style={{ display: "flex" }}>{points.top}</div>
          <div style={{ display: "flex", fontFamily: "Dela", fontSize: 170, lineHeight: 1.15, color: "#9c1830" }}>
            {points.amount}
          </div>
          <div style={{ display: "flex", fontSize: 44 }}>{points.to}</div>
          <div style={{ display: "flex", marginTop: 20, paddingTop: 16, borderTop: "4px dashed rgba(11, 20, 51, 0.3)" }}>
            {total}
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
