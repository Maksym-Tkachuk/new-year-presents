import { useSyncExternalStore } from "react";
import { GIFTS } from "@/config/gifts";

export type Phase = "welcome" | "game" | "tree" | "finale";

export type Quest = {
  phase: Phase;
  name: string;
  /** contents[present] is the index of the gift hidden in that present. */
  contents: number[];
  caught: number[];
  peeked: number[];
  chosen: number | null;
  /** The chosen present has been opened: next visits show the gift straight away. */
  opened: boolean;
};

const STORAGE_KEY = "new-year-presents";

const EMPTY: Quest = {
  phase: "welcome",
  name: "",
  contents: [],
  caught: [],
  peeked: [],
  chosen: null,
  opened: false,
};

const listeners = new Set<() => void>();
let current: Quest | null = null;

/** Saved progress survives a reload, so opened presents and the final choice are not lost. */
function load(): Quest {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has("reset")) {
      window.localStorage.removeItem(STORAGE_KEY);
      return EMPTY;
    }
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null") as Quest | null;
    if (!saved || saved.contents?.length !== GIFTS.length) return EMPTY;
    return saved;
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

export function markPeeked(present: number) {
  const { peeked } = getSnapshot();
  if (!peeked.includes(present)) update({ peeked: [...peeked, present] });
}

export function choosePresent(present: number) {
  update({ phase: "finale", chosen: present });
}

export const markOpened = () => update({ opened: true });
