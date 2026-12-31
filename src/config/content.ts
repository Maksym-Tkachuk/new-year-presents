import { formatPoints, GUEST, HOST, YEAR } from "./site";

const PRICE = `+${formatPoints(1)}`;

/** Every line of text on the site, in one place. */
export const content = {
  meta: {
    title: `${GUEST.vocative}, з Новим ${YEAR} роком!`,
    description: "Лови подарунки, які скидає Санта, клади їх під ялинку й вибирай один собі.",
  },
  welcome: {
    title: `З Новим роком, ${GUEST.vocative}!`,
    /** What the wolf says. The first line appears by itself, the rest when he is tapped. */
    lines: [
      "Привіт! Санта скидає подарунки. Лови їх, і один залишиш собі.",
      "Тисни червону кнопку вгорі. Кошик я вже тримаю!",
      "Ой, лоскотно! Ходімо ловити, поки Санта не полетів.",
      "Підказка: дивись, куди котиться подарунок, і тисни в той бік.",
    ],
    buddy: "Вовчик. Натисни, щоб він щось сказав",
    start: "Ловити подарунки",
  },
  game: {
    title: "Ну, постривай!",
    howTo: "Тисни туди, куди котиться подарунок. Почни з будь-якої кнопки.",
    progress: (caught: number, left: number) =>
      left > 0 ? `Спіймано ${caught}, ще ${left}` : `Спіймано ${caught}`,
    outOf: (total: number) => `з ${total}`,
    screenLabel: "Екран гри: Санта скидає подарунки на чотири гірки, а вовк ловить їх кошиком",
    lanes: ["Угорі ліворуч", "Внизу ліворуч", "Угорі праворуч", "Внизу праворуч"],
  },
  results: {
    all: (total: number) => `Спіймано всі ${total}!`,
    some: (caught: number, total: number) => `Спіймано ${caught} з ${total}`,
    none: "Усі втекли",
    allNote: "Санті більше нічого скидати.",
    someNote: "Поклади спіймане під ялинку або поверни Санті й спробуй спіймати всі.",
    noneNote: "Під ялинку потрібен хоча б один.",
    keep: "Покласти під ялинку",
    retry: "Спробувати спіймати всі",
    retryNone: "Спробувати ще раз",
  },
  tree: {
    title: "Вибери один подарунок",
    sayTitle: "Хо-хо-хо! Вибери один подарунок",
    santa: "Санта. Натисни, щоб він підказав, що робити",
    peeks: (peeks: number) => `${HOST.dative} надіслано ${formatPoints(peeks)} бала`,
  },
  dialog: {
    close: "Закрити",
    offerTitle: (name: string) => `${name} подарунок`,
    offerNote: "Він почув, що ти поруч.",
    take: "Забрати цей подарунок",
    check: "Спершу глянути, що всередині",
    tollTitle: `Зазирнути коштує ${PRICE}`,
    tollNote: `Надішли ${HOST.dative} ${PRICE} бала в Telegram, і кришка відкриється.`,
    send: `Надіслати ${HOST.dative} ${PRICE}`,
    sending: "Надсилаємо…",
    sendFailed: `Бали не дійшли до ${HOST.genitive}. Перевір інтернет і надішли ще раз.`,
    testMode: "Тестовий режим: Telegram ще не підключено, тож нічого не надіслано.",
    copied: "Посилання скопійовано",
    inside: "Всередині",
    putBack: "Покласти назад",
    confirmTitle: "На 100% цей?",
    confirmNote: "Залишити можна тільки один. Решта втече.",
    confirm: "Так, на 100%",
    another: "Хочу інший",
  },
  finale: {
    title: `Подарунок твій, ${GUEST.vocative}!`,
    failed: `${HOST.name} ще не знає: повідомлення не дійшло.`,
    retry: "Повідомити ще раз",
    share: "Поділитися з друзями",
  },
  sound: {
    turnOn: "Увімкнути звук",
    turnOff: "Вимкнути звук",
  },
  share: {
    title: `З Новим ${YEAR} роком!`,
    text: "Санта скидає подарунки. Спіймай і собі:",
  },
  /** What arrives in the host's Telegram. */
  telegram: {
    peek: (guest: string, box: string, gift: string, peeks: number) =>
      [
        `👀 ${PRICE} бала від: ${guest}`,
        `${box} подарунок, всередині: ${gift}`,
        `Разом від цього гостя: ${formatPoints(peeks)}`,
      ].join("\n"),
    chosen: (guest: string, box: string, gift: string, peeks: number) =>
      [
        "🎁 Подарунок вибрано",
        `Хто: ${guest}`,
        `Що: ${gift} (${box.toLowerCase()} подарунок)`,
        peeks > 0 ? `Бали за підглядання: ${formatPoints(peeks)}` : "Без підглядання",
      ].join("\n"),
  },
};
