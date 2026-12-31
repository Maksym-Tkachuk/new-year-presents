import { content } from "@/config/content";
import type { Gift } from "@/config/gifts";
import { scatter } from "./scatter";

type Ctx = CanvasRenderingContext2D;

const WIDTH = 1080;
const HEIGHT = 1350;
const MIDDLE = WIDTH / 2;
const PHOTO = 700;
const PHOTO_Y = 702;
const BANNER_Y = 1096;
const LIGHTS = ["#ffd75a", "#ff5a6e", "#6fd3f2", "#ffa24a", "#7be0b0"];

const cssVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const color = (name: string) => cssVar(`--color-${name}`);

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Can't load ${src}`));
    image.src = src;
  });
}

function linear(ctx: Ctx, box: [number, number, number, number], stops: [number, string][]) {
  const gradient = ctx.createLinearGradient(...box);
  stops.forEach(([at, value]) => gradient.addColorStop(at, value));
  return gradient;
}

const goldFoil = (ctx: Ctx, box: [number, number, number, number]) =>
  linear(ctx, box, [[0, "#fff6c9"], [0.25, "#ffc93c"], [0.5, "#c07a10"], [0.72, "#ffe28a"], [1, "#d9940f"]]);

/** Soft round light. `rgb` is "255 201 60". */
function glow(ctx: Ctx, x: number, y: number, radius: number, rgb: string, strength: number) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, `rgb(${rgb} / ${strength})`);
  light.addColorStop(1, `rgb(${rgb} / 0)`);
  ctx.fillStyle = light;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function dot(ctx: Ctx, x: number, y: number, radius: number, fill: string | CanvasGradient) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function sparkle(ctx: Ctx, x: number, y: number, size: number, fill = "#fff6c9") {
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const reach = i % 2 ? size * 0.2 : size;
    ctx.lineTo(x + Math.sin((i * Math.PI) / 4) * reach, y - Math.cos((i * Math.PI) / 4) * reach);
  }
  ctx.closePath();
  ctx.fill();
}

/** The largest size, up to `size`, at which the text fits on one line. Returns the text's width. */
function fitFont(ctx: Ctx, text: string, family: string, size: number, maxWidth: number) {
  ctx.font = `${size}px ${family}`;
  const width = ctx.measureText(text).width;
  if (width <= maxWidth) return width;
  ctx.font = `${Math.floor((size * maxWidth) / width)}px ${family}`;
  return ctx.measureText(text).width;
}

function drawNight(ctx: Ctx) {
  ctx.fillStyle = linear(ctx, [0, 0, 0, HEIGHT], [[0, "#070b24"], [0.35, "#16266a"], [0.62, "#4a3f9a"], [0.8, "#a86bb4"], [0.92, "#f0a3b4"]]);
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  glow(ctx, 120, 330, 520, "61 224 181", 0.4);
  glow(ctx, 980, 300, 560, "122 108 255", 0.55);

  ctx.save();
  ctx.translate(MIDDLE, PHOTO_Y);
  const beam = ctx.createRadialGradient(0, 0, 250, 0, 0, 900);
  beam.addColorStop(0, "rgb(255 215 90 / 0.75)");
  beam.addColorStop(1, "rgb(255 201 60 / 0)");
  ctx.fillStyle = beam;
  for (let ray = 0; ray < 24; ray += 1) {
    const start = (ray * Math.PI) / 12;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 900, start, start + (ray % 2 ? 0.07 : 0.15));
    ctx.fill();
  }
  ctx.restore();
  glow(ctx, MIDDLE, PHOTO_Y, 640, "255 210 100", 0.55);

  for (let i = 0; i < 22; i += 1) {
    const [x, y] = [scatter(i + 40) * WIDTH, 180 + scatter(i + 340) * 950];
    dot(ctx, x, y, 14 + scatter(i + 640) * 34, `rgb(255 226 138 / ${0.06 + scatter(i) * 0.14})`);
  }
}

function drawFir(ctx: Ctx, x: number, y: number, size: number) {
  ctx.fillStyle = "#0d3d2c";
  for (const [top, half] of [[-1, 0.34], [-0.72, 0.46], [-0.42, 0.58]]) {
    ctx.beginPath();
    ctx.moveTo(x, y + top * size);
    ctx.lineTo(x + half * size * 0.62, y + (top + 0.48) * size);
    ctx.lineTo(x - half * size * 0.62, y + (top + 0.48) * size);
    ctx.fill();
  }
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x + size * 0.09, y - size * 0.78);
  ctx.lineTo(x, y - size * 0.83);
  ctx.lineTo(x - size * 0.09, y - size * 0.78);
  ctx.fill();
}

function drawHouse(ctx: Ctx, x: number, y: number, wall: string) {
  glow(ctx, x, y - 30, 130, "255 215 90", 0.6);
  ctx.fillStyle = wall;
  ctx.fillRect(x - 42, y - 58, 84, 62);
  ctx.fillStyle = "#ffe28a";
  ctx.fillRect(x - 28, y - 42, 21, 23);
  ctx.fillRect(x + 7, y - 42, 21, 23);
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.moveTo(x - 56, y - 54);
  ctx.lineTo(x, y - 104);
  ctx.lineTo(x + 56, y - 54);
  ctx.fill();
}

function drawVillage(ctx: Ctx) {
  ctx.fillStyle = "#b9caf0";
  ctx.beginPath();
  ctx.moveTo(0, 1190);
  ctx.bezierCurveTo(260, 1120, 420, 1210, 640, 1180);
  ctx.bezierCurveTo(820, 1150, 960, 1130, WIDTH, 1185);
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.lineTo(0, HEIGHT);
  ctx.fill();
  drawFir(ctx, 50, 1200, 130);
  drawFir(ctx, 235, 1200, 95);
  drawHouse(ctx, 140, 1210, color("berry"));
  drawHouse(ctx, 935, 1205, color("plum"));
  drawFir(ctx, 1030, 1205, 140);
  drawFir(ctx, 845, 1205, 90);
  ctx.fillStyle = linear(ctx, [0, 1190, 0, HEIGHT], [[0, "#ffffff"], [1, "#d5e2fa"]]);
  ctx.beginPath();
  ctx.moveTo(0, 1225);
  ctx.bezierCurveTo(300, 1165, 720, 1165, WIDTH, 1225);
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.lineTo(0, HEIGHT);
  ctx.fill();
}

/** Fir branches, lights and baubles along the top edge. */
function drawGarland(ctx: Ctx) {
  const wire = (x: number) => 26 + Math.abs(Math.sin((x / (WIDTH / 2)) * Math.PI)) * 62;
  ctx.lineCap = "round";
  for (let i = 0; i < 1500; i += 1) {
    const x = scatter(i) * (WIDTH + 40) - 20;
    const y = wire(x) + (scatter(i + 2000) - 0.5) * 24;
    const turn = (scatter(i + 4000) - 0.5) * 2.7 + Math.PI / 2;
    const length = 26 + scatter(i + 6000) * 40;
    ctx.strokeStyle = ["#0d4a35", "#14694a", "#1f8a60", "#0a3526", "#38a877"][i % 5];
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(turn) * length, y + Math.sin(turn) * length * (i % 3 ? 1 : -1));
    ctx.stroke();
  }
  for (const [x, drop, fill] of [[92, 62, "#d42a45"], [330, 44, "#ffc93c"], [540, 66, "#4fb3cf"], [750, 44, "#ffc93c"], [990, 62, "#d42a45"]] as const) {
    const y = wire(x) + drop + 24;
    ctx.strokeStyle = "#ffe28a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, wire(x));
    ctx.lineTo(x, y - 30);
    ctx.stroke();
    ctx.fillStyle = "#ffd75a";
    ctx.fillRect(x - 9, y - 41, 18, 13);
    dot(ctx, x, y, 33, fill);
    const glass = ctx.createRadialGradient(x - 12, y - 13, 2, x, y, 35);
    glass.addColorStop(0, "rgb(255 255 255 / 0.85)");
    glass.addColorStop(0.35, "rgb(255 255 255 / 0)");
    glass.addColorStop(1, "rgb(0 0 0 / 0.4)");
    dot(ctx, x, y, 33, glass);
  }
  for (let i = 0; i < 14; i += 1) {
    const x = 40 + i * 77;
    const y = wire(x) + 12 + (i % 2) * 20;
    const light = LIGHTS[i % LIGHTS.length];
    ctx.save();
    ctx.shadowColor = light;
    ctx.shadowBlur = 38;
    dot(ctx, x, y, 11, light);
    dot(ctx, x, y, 11, light);
    ctx.restore();
    dot(ctx, x - 3, y - 3, 4, "#fff");
  }
}

function drawPhoto(ctx: Ctx, photo: HTMLImageElement | null) {
  const half = PHOTO / 2;
  const frame = (margin: number, radius: number) => {
    ctx.beginPath();
    ctx.roundRect(-half - margin, -half - margin, PHOTO + margin * 2, PHOTO + margin * 2, radius);
  };
  ctx.save();
  ctx.shadowColor = "rgb(3 6 24 / 0.7)";
  ctx.shadowBlur = 70;
  ctx.shadowOffsetY = 26;
  ctx.fillStyle = goldFoil(ctx, [-half, -half, half, half]);
  frame(50, 62);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = linear(ctx, [-half, -half, half, half], [[0, "#d42a45"], [1, "#7a0f26"]]);
  frame(40, 54);
  ctx.fill();
  ctx.fillStyle = goldFoil(ctx, [half, -half, -half, half]);
  frame(10, 32);
  ctx.fill();

  // Pearls on the red border
  const side = PHOTO + 50;
  for (let i = 0; i < 18; i += 1) {
    const at = -side / 2 + (side * i) / 18;
    for (const [x, y] of [[at, -side / 2], [side / 2, at], [-at, side / 2], [-side / 2, -at]]) {
      dot(ctx, x, y, 8, i % 2 ? "#ffd75a" : "#fff8e1");
      dot(ctx, x - 2, y - 2, 2.6, "#fff");
    }
  }

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-half, -half, PHOTO, PHOTO, 24);
  ctx.clip();
  ctx.fillStyle = color("snow");
  ctx.fillRect(-half, -half, PHOTO, PHOTO);
  if (photo) {
    const scale = Math.max(PHOTO / photo.width, PHOTO / photo.height);
    const [width, height] = [photo.width * scale, photo.height * scale];
    ctx.drawImage(photo, -width / 2, -height / 2, width, height);
  } else {
    ctx.font = "340px sans-serif";
    ctx.fillText("🎁", 0, 20);
  }
  // Gloss
  ctx.fillStyle = linear(ctx, [-half, -half, half * 0.4, half * 0.4], [[0, "rgb(255 255 255 / 0.28)"], [0.35, "rgb(255 255 255 / 0.04)"], [0.36, "rgb(255 255 255 / 0)"]]);
  ctx.fillRect(-half, -half, PHOTO, PHOTO);
  ctx.restore();
}

/** A satin bow with its knot at 0, 0. */
function drawBow(ctx: Ctx) {
  const satin = linear(ctx, [0, -100, 0, 60], [[0, "#ff8a98"], [0.45, "#d42a45"], [1, "#8a1430"]]);
  ctx.save();
  ctx.shadowColor = "rgb(3 6 24 / 0.55)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.fillStyle = satin;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(60, -130, 215, -118, 192, -12);
    ctx.bezierCurveTo(180, 66, 70, 52, 0, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.fillStyle = "#7a0f26";
    ctx.beginPath();
    ctx.moveTo(24, -6);
    ctx.bezierCurveTo(64, -68, 146, -66, 138, -16);
    ctx.bezierCurveTo(128, 20, 64, 18, 24, -6);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = goldFoil(ctx, [-34, -34, 34, 34]);
  ctx.beginPath();
  ctx.roundRect(-34, -34, 68, 68, 22);
  ctx.fill();
}

/** A round golden sticker with the points paid for peeking. */
function drawSticker(ctx: Ctx, amount: string, label: string, display: string, body: string) {
  ctx.save();
  ctx.shadowColor = "rgb(3 6 24 / 0.6)";
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = goldFoil(ctx, [-110, -110, 110, 110]);
  ctx.beginPath();
  for (let i = 0; i < 36; i += 1) {
    const reach = i % 2 ? 98 : 114;
    ctx.lineTo(Math.cos((i * Math.PI) / 18) * reach, Math.sin((i * Math.PI) / 18) * reach);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  dot(ctx, 0, 0, 86, "#9c1830");
  ctx.fillStyle = "#ffe28a";
  fitFont(ctx, amount, display, 56, 140);
  ctx.fillText(amount, 0, -12);
  ctx.fillStyle = "#fff";
  fitFont(ctx, label, body, 24, 138);
  ctx.fillText(label, 0, 32);
}

/** The name of the gift on a satin ribbon with folded ends. */
function drawBanner(ctx: Ctx, title: string, display: string) {
  const text = fitFont(ctx, title, display, 78, 800);
  const half = Math.max(text / 2 + 62, 290);
  const top = BANNER_Y - 66;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(MIDDLE, 0);
    ctx.scale(side, 1);
    ctx.fillStyle = "#8a1430";
    ctx.beginPath();
    ctx.moveTo(half - 50, top + 28);
    ctx.lineTo(half + 58, top + 28);
    ctx.lineTo(half + 26, top + 94);
    ctx.lineTo(half + 58, top + 160);
    ctx.lineTo(half - 50, top + 160);
    ctx.fill();
    ctx.fillStyle = "#4a0716";
    ctx.beginPath();
    ctx.moveTo(half, top + 132);
    ctx.lineTo(half - 50, top + 160);
    ctx.lineTo(half - 50, top + 132);
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  ctx.shadowColor = "rgb(3 6 24 / 0.55)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = linear(ctx, [0, top, 0, top + 132], [[0, "#ff6478"], [0.3, "#d42a45"], [1, "#9c1830"]]);
  ctx.fillRect(MIDDLE - half, top, half * 2, 132);
  ctx.restore();
  ctx.fillStyle = goldFoil(ctx, [MIDDLE - half, 0, MIDDLE + half, 0]);
  ctx.fillRect(MIDDLE - half, top + 9, half * 2, 5);
  ctx.fillRect(MIDDLE - half, top + 118, half * 2, 5);
  ctx.fillStyle = "rgb(70 5 20 / 0.7)";
  ctx.fillText(title, MIDDLE, BANNER_Y + 5);
  ctx.fillStyle = "#fff8e1";
  ctx.fillText(title, MIDDLE, BANNER_Y);
}

/** Draws a festive picture of the chosen gift, ready to be sent. `points` were paid for peeking, if any. */
export async function makeGiftCard({ title, image }: Gift, points: string | null): Promise<File> {
  const display = cssVar("--font-dela") || "sans-serif";
  const body = cssVar("--font-golos") || "sans-serif";
  const { card } = content;
  const [photo] = await Promise.all([
    image ? loadImage(`${process.env.NEXT_PUBLIC_BASE_PATH}${image}`) : null,
    document.fonts.load(`60px ${display}`, card.top + title + points),
    document.fonts.load(`40px ${body}`, card.bottom + card.points),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No canvas");
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  drawNight(ctx);
  drawVillage(ctx);
  for (let i = 0; i < 130; i += 1) {
    dot(ctx, scatter(i) * WIDTH, scatter(i + 500) * HEIGHT, 2 + scatter(i + 900) * 6, `rgb(255 255 255 / ${0.35 + scatter(i + 70) * 0.6})`);
  }

  ctx.save();
  ctx.translate(MIDDLE, PHOTO_Y);
  ctx.rotate(-0.026);
  drawPhoto(ctx, photo);
  ctx.save();
  // On the frame only, so that it never covers a face
  ctx.translate(0, -PHOTO / 2 - 34);
  ctx.scale(0.66, 0.66);
  drawBow(ctx);
  ctx.restore();
  if (points) {
    ctx.translate(PHOTO / 2 + 6, -PHOTO / 2 + 24);
    ctx.rotate(0.2);
    drawSticker(ctx, points, card.points, display, body);
  }
  ctx.restore();

  drawGarland(ctx);
  fitFont(ctx, card.top, display, 66, 780);
  ctx.fillStyle = "rgb(3 6 24 / 0.75)";
  ctx.fillText(card.top, MIDDLE, 207);
  ctx.fillStyle = linear(ctx, [0, 168, 0, 236], [[0, "#fffbe0"], [0.5, "#ffc93c"], [1, "#e08a12"]]);
  ctx.fillText(card.top, MIDDLE, 202);

  drawBanner(ctx, title, display);
  ctx.fillStyle = color("berry-deep");
  fitFont(ctx, card.bottom, body, 44, 860);
  ctx.fillText(card.bottom, MIDDLE, 1284);

  for (const [x, y, size] of [[70, 560, 30], [1012, 640, 38], [54, 860, 22], [1026, 930, 24], [70, 270, 26], [1010, 262, 22]]) {
    glow(ctx, x, y, size * 2.2, "255 240 190", 0.6);
    sparkle(ctx, x, y, size);
  }

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
  if (!blob) throw new Error("Can't make a picture");
  return new File([blob], "new-year-present.jpg", { type: "image/jpeg" });
}
