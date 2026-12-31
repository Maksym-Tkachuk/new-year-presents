export type Gift = {
  title: string;
  /** Необов'язковий рядок дрібним текстом під назвою. */
  note?: string;
  /**
   * Необов'язкове фото. Поклади файл у public/gifts і впиши шлях,
   * наприклад: image: "/gifts/navushnyky.jpg"
   */
  image?: string;
};

/**
 * Що лежить у подарунках. У грі падає по одному подарунку на кожен рядок (найкраще від 5 до 9),
 * а вміст для кожного гостя перемішується.
 */
export const GIFTS: Gift[] = [
  { title: "Зимові ботінки", image: "/gifts/winter-boots.webp" },
  { title: "Навушники Marshall Minor IV", image: "/gifts/marshall-minor-iv.webp" },
  { title: "Костюм", image: "/gifts/knit-set.webp" },
  { title: "Обіймашки", image: "/gifts/hug.webp" },
  { title: "Пояс-грілка", image: "/gifts/heating-belt.webp" },
  { title: "Фотосесія", image: "/gifts/photoshoot.webp" },
  { title: "Пальто", image: "/gifts/coat.webp" },
];
