export type PresentDesign = {
  /** Agrees with «подарунок». Shown to visitors and used in the Telegram messages. */
  name: string;
  paper: string;
  ribbon: string;
  mark: string;
  pattern: "plain" | "dots" | "stripes" | "checks";
  width: number;
  height: number;
};

const DESIGNS: PresentDesign[] = [
  { name: "Червоний", paper: "berry", ribbon: "gold", mark: "berry-deep", pattern: "dots", width: 72, height: 50 },
  { name: "Помаранчевий", paper: "mandarin", ribbon: "plum", mark: "mandarin-deep", pattern: "plain", width: 56, height: 62 },
  { name: "Зелений", paper: "fir", ribbon: "berry", mark: "fir-deep", pattern: "stripes", width: 78, height: 42 },
  { name: "Блакитний", paper: "sky", ribbon: "berry", mark: "snow", pattern: "dots", width: 64, height: 56 },
  { name: "Жовтий", paper: "gold", ribbon: "berry", mark: "mandarin", pattern: "checks", width: 60, height: 50 },
  { name: "Фіолетовий", paper: "plum", ribbon: "mandarin", mark: "sky", pattern: "dots", width: 74, height: 44 },
  { name: "Білий", paper: "snow", ribbon: "fir", mark: "berry", pattern: "stripes", width: 64, height: 58 },
  { name: "Бірюзовий", paper: "lagoon", ribbon: "gold", mark: "night", pattern: "checks", width: 54, height: 54 },
  { name: "Смугастий", paper: "berry", ribbon: "fir", mark: "snow", pattern: "stripes", width: 66, height: 52 },
];

export const presentDesign = (present: number) => DESIGNS[present % DESIGNS.length];
