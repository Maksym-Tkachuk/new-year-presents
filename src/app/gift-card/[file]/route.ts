import { allCardIds, parseCardId } from "@/config/cards";
import { GIFTS } from "@/config/gifts";
import { formatPoints } from "@/config/site";
import { makeGiftCard } from "@/lib/giftCard";

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () => allCardIds().map((id) => ({ file: `${id}.jpg` }));

/** The picture of a chosen gift that the guest sends. */
export async function GET(_request: Request, { params }: RouteContext<"/gift-card/[file]">) {
  const { gift, peeks } = parseCardId((await params).file);
  const picture = await makeGiftCard(GIFTS[gift], peeks > 0 ? `+${formatPoints(peeks)}` : null);
  return new Response(new Uint8Array(picture), { headers: { "Content-Type": "image/jpeg" } });
}
