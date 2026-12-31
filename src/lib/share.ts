import { content } from "@/config/content";
import { HOST } from "@/config/site";

/** Full address of a page of this site, including the folder it is published in. */
const siteUrl = (path = "/") => window.location.origin + process.env.NEXT_PUBLIC_BASE_PATH + path;

/**
 * Opens the host's chat in Telegram with a ready message, the visitor only presses send. Call it from a click.
 * Telegram shows the page at `path` as a card under the message.
 */
export function messageHost(text: string, path = "/") {
  const page = siteUrl(path);
  const link = HOST.telegram
    ? `https://t.me/${HOST.telegram}?text=${encodeURIComponent(`${text}\n${page}`)}`
    : `https://t.me/share/url?url=${encodeURIComponent(page)}&text=${encodeURIComponent(text)}`;
  window.open(link, "_blank", "noopener");
}

/**
 * Shares the gift card through the phone's share sheet. Where pictures can't be shared,
 * saves the card and opens the chat, so it can be attached by hand.
 */
export async function shareGiftCard(card: File | null, text: string): Promise<"shared" | "saved" | "dismissed"> {
  if (card && navigator.canShare?.({ files: [card] })) {
    try {
      await navigator.share({ files: [card], text });
      return "shared";
    } catch {
      return "dismissed";
    }
  }
  if (card) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(card);
    link.download = card.name;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  }
  messageHost(text);
  return card ? "saved" : "shared";
}

export type ShareResult = "shared" | "copied" | "dismissed";

/** Opens the phone's share sheet, or copies the link where there isn't one. */
export async function shareSite(): Promise<ShareResult> {
  const { title, text } = content.share;
  const url = siteUrl();

  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return "shared";
    } catch {
      return "dismissed";
    }
  }

  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    return "copied";
  } catch {
    return "dismissed";
  }
}
