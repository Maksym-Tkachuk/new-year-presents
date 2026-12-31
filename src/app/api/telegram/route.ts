import { content } from "@/config/content";
import { GIFTS } from "@/config/gifts";
import { NAME_MAX_LENGTH } from "@/config/site";
import { presentDesign } from "@/components/PresentBox/designs";
import type { Notice } from "@/lib/notify";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 30;
const recentByIp = new Map<string, number[]>();

/** Best effort: the memory is per server instance, enough to stop a stuck finger or a bored friend. */
function isRateLimited(ip: string) {
  const now = Date.now();
  const recent = (recentByIp.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return true;
  recentByIp.set(ip, [...recent, now]);
  if (recentByIp.size > 5000) recentByIp.clear();
  return false;
}

const isIndex = (value: unknown, length: number): value is number =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) < length;

function parseNotice(body: unknown): Notice | null {
  if (typeof body !== "object" || body === null) return null;
  const { event, name, present, gift, peeks } = body as Record<string, unknown>;
  if (event !== "peek" && event !== "chosen") return null;
  if (typeof name !== "string") return null;
  const cleanName = name.replace(/\s+/g, " ").trim();
  if (!cleanName || cleanName.length > NAME_MAX_LENGTH) return null;
  if (!isIndex(present, GIFTS.length) || !isIndex(gift, GIFTS.length)) return null;
  if (!isIndex(peeks, GIFTS.length + 1)) return null;
  return { event, name: cleanName, present, gift, peeks };
}

function toMessage({ event, name, present, gift, peeks }: Notice) {
  return content.telegram[event](name, presentDesign(present).name, GIFTS[gift].title, peeks);
}

export async function POST(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }

  const notice = parseNotice(await request.json().catch(() => null));
  if (!notice) return Response.json({ error: "bad_request" }, { status: 400 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (isRateLimited(ip)) return Response.json({ error: "too_many" }, { status: 429 });

  const message = toMessage(notice);
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chatId } = process.env;

  if (!token || !chatId) {
    if (process.env.NODE_ENV === "development") {
      console.info(`[telegram test mode]\n${message}`);
      return Response.json({ delivered: false });
    }
    console.error("TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set");
    return Response.json({ error: "not_configured" }, { status: 503 });
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: message }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error("Telegram refused the message", response.status, await response.text());
      return Response.json({ error: "telegram" }, { status: 502 });
    }
  } catch (error) {
    // Log the kind of failure only: the request URL contains the bot token.
    console.error("Telegram is unreachable", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "telegram" }, { status: 502 });
  }

  return Response.json({ delivered: true });
}
