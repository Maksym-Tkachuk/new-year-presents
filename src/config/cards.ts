import { GIFTS } from "./gifts";

/** Name of the card for a gift, by its number in the list, and how many presents were looked into. */
export const cardId = (gift: number, peeks: number) => `${gift + 1}-${peeks}`;

export function parseCardId(id: string) {
  const [gift, peeks] = id.split("-").map((part) => Number.parseInt(part, 10));
  return { gift: gift - 1, peeks };
}

/** Every card that may be needed: each gift with every possible number of looks. */
export const allCardIds = () =>
  GIFTS.flatMap((_, gift) => Array.from({ length: GIFTS.length + 1 }, (__, peeks) => cardId(gift, peeks)));
