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

/** Loads a card made while the site was built, ready to be shared as a file. */
export async function loadGiftCard(id: string) {
  const response = await fetch(siteUrl(`/gift-card/${id}.jpg`));
  if (!response.ok) throw new Error(`No gift card ${id} (${response.status})`);
  return new File([await response.blob()], "new-year-present.jpg", { type: "image/jpeg" });
}

/**
 * Sends the gift card. Phones share the picture itself. Computers and browsers that can't share pictures
 * open the host's chat with a link that Telegram shows as the same card.
 */
export async function shareGiftCard(id: string, card: File | null) {
  const onPhone = window.matchMedia("(pointer: coarse)").matches;
  if (card && onPhone && navigator.canShare?.({ files: [card] })) {
    try {
      await navigator.share({ files: [card] });
      return;
    } catch (error) {
      // Closed by the visitor. Anything else means that sharing doesn't work here.
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  messageHost(content.telegram.chosen, `/card/${id}/`);
}
