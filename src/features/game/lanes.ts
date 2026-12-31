/** Four slopes: two on the left, two on the right. Order matches the text in content.game.lanes. */
export const LANES = [
  { side: "left", reach: "up" },
  { side: "left", reach: "down" },
  { side: "right", reach: "up" },
  { side: "right", reach: "down" },
] as const;

export type Lane = 0 | 1 | 2 | 3;

export const SCREEN = { width: 360, height: 300, ground: 262 };

export const laneAt = (side: "left" | "right", reach: "up" | "down") =>
  LANES.findIndex((lane) => lane.side === side && lane.reach === reach) as Lane;

type Point = { x: number; y: number };

/** Where a present rests after each hop, for the left side; the right side mirrors it. */
const PATHS: Record<"up" | "down", Point[]> = {
  up: [
    { x: 56, y: 40 },
    { x: 56, y: 67 },
    { x: 72, y: 75 },
    { x: 88, y: 82 },
    { x: 104, y: 88 },
    { x: 120, y: 104 },
  ],
  down: [
    { x: 18, y: 40 },
    { x: 18, y: 141 },
    { x: 44, y: 152 },
    { x: 70, y: 163 },
    { x: 98, y: 174 },
    { x: 120, y: 190 },
  ],
};

const mirror = (lane: Lane, x: number) => (LANES[lane].side === "left" ? x : SCREEN.width - x);

export const dropPoint = (lane: Lane) => mirror(lane, PATHS[LANES[lane].reach][0].x);

export const basketPoint = (lane: Lane): Point => {
  const { x, y } = PATHS[LANES[lane].reach].at(-1)!;
  return { x: mirror(lane, x), y };
};

/** Share of each hop spent moving; the remainder is the rest. */
const MOVING = 0.6;

/** The moment a present touches the basket. From here until progress 1 it can be caught. */
export const CATCHABLE_FROM = (PATHS.up.length - 2 + MOVING) / (PATHS.up.length - 1);

/**
 * Presents move the way the old handhelds did: a quick hop, then a rest.
 * `progress` runs from 0 (leaving the sleigh) to 1 (past the basket).
 */
export function positionAt(lane: Lane, progress: number) {
  const path = PATHS[LANES[lane].reach];
  const hops = path.length - 1;
  const travelled = Math.min(Math.max(progress, 0), 1) * hops;
  const hop = Math.min(Math.floor(travelled), hops - 1);
  const t = Math.min((travelled - hop) / MOVING, 1);
  const eased = 1 - (1 - t) ** 3;
  const from = path[hop];
  const to = path[hop + 1];
  const lift = hop === 0 ? 0 : Math.sin(t * Math.PI) * 5;
  const direction = LANES[lane].side === "left" ? 1 : -1;

  return {
    x: mirror(lane, from.x + (to.x - from.x) * eased),
    y: from.y + (to.y - from.y) * eased - lift,
    rotate: direction * 90 * (hop + eased - 1) * (hop === 0 ? 0 : 1),
  };
}

/** The lane straight below an upper one, on the same side. */
export const lowerLane = (lane: Lane): Lane | null =>
  LANES[lane].reach === "up" ? laneAt(LANES[lane].side, "down") : null;

/** A present that slipped off an upper slope drops to the lower basket. `t` runs from 0 to 1. */
export function fallPosition(lane: Lane, t: number) {
  const from = basketPoint(lane);
  const to = basketPoint(lowerLane(lane) ?? lane);
  const k = Math.min(Math.max(t, 0), 1);
  const direction = LANES[lane].side === "left" ? 1 : -1;
  return {
    x: from.x,
    y: from.y + (to.y - from.y) * k * k,
    rotate: positionAt(lane, 1).rotate + direction * 140 * k,
  };
}
