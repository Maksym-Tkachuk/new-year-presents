import { content } from "@/config/content";
import type { Gift } from "@/config/gifts";
import { scatter } from "./scatter";

const WIDTH = 1080;
const HEIGHT = 1350;
const PHOTO = 700;
const PHOTO_Y = 610;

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

/** The largest size, up to `size`, at which the text fits on one line. */
function fitFont(ctx: CanvasRenderingContext2D, text: string, family: string, size: number, maxWidth: number) {
  ctx.font = `${size}px ${family}`;
  const width = ctx.measureText(text).width;
  if (width > maxWidth) ctx.font = `${Math.floor((size * maxWidth) / width)}px ${family}`;
}

function drawNight(ctx: CanvasRenderingContext2D) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, color("night-deep"));
  sky.addColorStop(0.6, color("night"));
  sky.addColorStop(1, color("dusk"));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Rays bursting from behind the photo
  ctx.save();
  ctx.translate(WIDTH / 2, PHOTO_Y);
  const glow = ctx.createRadialGradient(0, 0, 200, 0, 0, 800);
  glow.addColorStop(0, "rgb(255 201 60 / 0.6)");
  glow.addColorStop(1, "rgb(255 201 60 / 0)");
  ctx.fillStyle = glow;
  for (let ray = 0; ray < 18; ray += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 800, (ray * Math.PI) / 9, (ray * Math.PI) / 9 + 0.16);
    ctx.fill();
  }
  ctx.restore();

  // Snow, scattered the same way every time
  ctx.fillStyle = "#fff";
  for (let flake = 0; flake < 110; flake += 1) {
    ctx.globalAlpha = 0.25 + ((flake * 37) % 60) / 100;
    ctx.beginPath();
    ctx.arc(scatter(flake) * WIDTH, scatter(flake + 500) * HEIGHT, 2 + ((flake * 7) % 6), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** A bow with its knot at 0, 0. */
function drawBow(ctx: CanvasRenderingContext2D) {
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.fillStyle = color("berry-deep");
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(95, 120);
    ctx.lineTo(62, 114);
    ctx.lineTo(42, 140);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = color("berry");
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(50, -110, 185, -100, 165, -10);
    ctx.bezierCurveTo(155, 55, 60, 45, 0, 0);
    ctx.fill();
    ctx.fillStyle = color("berry-deep");
    ctx.beginPath();
    ctx.moveTo(18, -6);
    ctx.bezierCurveTo(55, -60, 125, -58, 118, -14);
    ctx.bezierCurveTo(110, 16, 55, 16, 18, -6);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = color("berry-light");
  ctx.beginPath();
  ctx.roundRect(-28, -28, 56, 56, 18);
  ctx.fill();
}

/** Draws a festive picture of the chosen gift, ready to be sent. */
export async function makeGiftCard({ title, image }: Gift): Promise<File> {
  const display = cssVar("--font-dela") || "sans-serif";
  const body = cssVar("--font-golos") || "sans-serif";
  const { card } = content;
  const [photo] = await Promise.all([
    image ? loadImage(`${process.env.NEXT_PUBLIC_BASE_PATH}${image}`) : null,
    document.fonts.load(`60px ${display}`, card.top + title),
    document.fonts.load(`40px ${body}`, card.bottom),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No canvas");

  drawNight(ctx);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = color("snow");
  fitFont(ctx, card.top, display, 68, WIDTH - 120);
  ctx.fillText(card.top, WIDTH / 2, 105);

  // The photo in a golden frame, slightly crooked, as on the site
  ctx.save();
  ctx.translate(WIDTH / 2, PHOTO_Y);
  ctx.rotate(-0.035);
  const gold = ctx.createLinearGradient(-400, -400, 400, 400);
  gold.addColorStop(0, color("gold-light"));
  gold.addColorStop(1, color("gold"));
  ctx.shadowColor = "rgb(3 6 24 / 0.65)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.roundRect(-PHOTO / 2 - 28, -PHOTO / 2 - 28, PHOTO + 56, PHOTO + 56, 56);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-PHOTO / 2, -PHOTO / 2, PHOTO, PHOTO, 34);
  ctx.clip();
  ctx.fillStyle = color("snow");
  ctx.fillRect(-PHOTO / 2, -PHOTO / 2, PHOTO, PHOTO);
  if (photo) {
    const scale = Math.min(PHOTO / photo.width, PHOTO / photo.height);
    const [width, height] = [photo.width * scale, photo.height * scale];
    ctx.drawImage(photo, -width / 2, -height / 2, width, height);
  } else {
    ctx.font = "340px sans-serif";
    ctx.fillText("🎁", 0, 20);
  }
  ctx.restore();
  // In the corner, so that it never covers a face
  ctx.translate(-PHOTO / 2 + 14, -PHOTO / 2 + 14);
  ctx.rotate(-0.7);
  drawBow(ctx);
  ctx.restore();

  ctx.fillStyle = color("gold-light");
  fitFont(ctx, title, display, 84, WIDTH - 120);
  ctx.fillText(title, WIDTH / 2, 1125);
  ctx.fillStyle = color("frost");
  fitFont(ctx, card.bottom, body, 42, WIDTH - 120);
  ctx.fillText(card.bottom, WIDTH / 2, 1235);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
  if (!blob) throw new Error("Can't make a picture");
  return new File([blob], "new-year-present.jpg", { type: "image/jpeg" });
}
