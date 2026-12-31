import { useSyncExternalStore } from "react";
import { GIFTS } from "@/config/gifts";
import { notifyHost } from "./notify";

export type Phase = "welcome" | "game" | "tree" | "finale";
export type ReportStatus = "idle" | "sending" | "sent" | "test" | "failed";

export type Quest = {
  phase: Phase;
  name: string;
  /** contents[present] is the index of the gift hidden in that present. */
  contents: number[];
  caught: number[];
  peeked: number[];
  chosen: number | null;
  report: ReportStatus;
};

const STORAGE_KEY = "new-year-presents";

const EMPTY: Quest = {
  phase: "welcome",
  name: "",
  contents: [],
  caught: [],
  peeked: [],
  chosen: null,
  report: "idle",
};

const listeners = new Set<() => void>();
let current: Quest | null = null;

/** Saved progress survives a reload, so sent points and the final choice are not lost. */
function load(): Quest {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has("reset")) {
      window.localStorage.removeItem(STORAGE_KEY);
      return EMPTY;
    }
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null") as Quest | null;
    if (!saved || saved.contents?.length !== GIFTS.length) return EMPTY;
    // A reload interrupts a message that was on its way.
    return saved.report === "sending" ? { ...saved, report: "failed" } : saved;
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): Quest {
  current ??= load();
  return current;
}

function update(patch: Partial<Quest>) {
  current = { ...getSnapshot(), ...patch };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Private mode or full storage: the visit still works, it just isn't remembered.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useQuest = () => useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);

function shuffledGifts() {
  const order = GIFTS.map((_, index) => index);
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function startQuest(name: string) {
  update({ ...EMPTY, phase: "game", name, contents: shuffledGifts() });
}

export function takeToTree(caught: number[]) {
  update({ phase: "tree", caught });
}

export async function payForPeek(present: number) {
  const { name, contents, peeked } = getSnapshot();
  const { delivered } = await notifyHost({
    event: "peek",
    name,
    present,
    gift: contents[present],
    peeks: peeked.length + 1,
  });
  const latest = getSnapshot().peeked;
  if (!latest.includes(present)) update({ peeked: [...latest, present] });
  return delivered;
}

const RETRIES = 2;

/** Tells the host which present was chosen; quietly tries again before admitting failure. */
export async function reportChoice(attempt = 0) {
  const { name, contents, chosen, peeked } = getSnapshot();
  if (chosen === null) return;
  update({ report: "sending" });
  try {
    const { delivered } = await notifyHost({
      event: "chosen",
      name,
      present: chosen,
      gift: contents[chosen],
      peeks: peeked.length,
    });
    update({ report: delivered ? "sent" : "test" });
  } catch {
    if (attempt < RETRIES) window.setTimeout(() => void reportChoice(attempt + 1), 2000 * (attempt + 1));
    else update({ report: "failed" });
  }
}

export function choosePresent(present: number) {
  update({ phase: "finale", chosen: present });
  void reportChoice();
}
