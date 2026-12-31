import { content } from "@/config/content";

export type ShareResult = "shared" | "copied" | "dismissed";

/** Opens the phone's share sheet, or copies the link where there isn't one. */
export async function shareSite(): Promise<ShareResult> {
  const { title, text } = content.share;
  const url = window.location.origin;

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
