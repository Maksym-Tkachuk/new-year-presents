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
    countdown: "До Нового року",
    days: (days: number) => `${days} дн.`,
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
    /** What Santa says: the first line by himself, the next ones when he is tapped. */
    sayings: [
      "Хо-хо-хо! Вибери один подарунок",
      "Подзвони в кульки, кожна звучить по-своєму",
      "Торкни зірку, і вогники затанцюють",
      "Мандарини вже стиглі. Струси один!",
    ],
    star: "Зірка. Натисни, щоб змінити вогники",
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
    send: `Надіслати ${HOST.dative}`,
    sent: "Готово, відкривай!",
    sendAgain: "Надіслати ще раз",
    inside: "Всередині",
    putBack: "Покласти назад",
    confirmTitle: "На 100% цей?",
    confirmNote: "Залишити можна тільки один. Решта втече.",
    confirm: "Так, на 100%",
    another: "Хочу інший",
  },
  finale: {
    knock: "Постукай по подарунку",
    knockMore: (left: number) => (left > 1 ? "Ще!" : "Ще разок!"),
    again: "Подарунок. Натисни, щоб посипалося конфеті",
    title: `Подарунок твій, ${GUEST.vocative}!`,
    globe: `Потруси кулю: що чекає у ${YEAR}?`,
    /** The snow globe tells one of these for every shake. */
    predictions: [
      "Рік принесе подорож, про яку ти давно мрієш",
      "Одне маленьке «так» обернеться великою радістю",
      "Найтепліші обійми цього року вже зовсім поруч",
      "Те, що здавалося складним, вийде з першого разу",
      "На тебе чекає ранок, коли нікуди не треба поспішати",
      "Хтось приготує тобі какао саме тоді, коли треба",
      "Твоя ідея спрацює краще, ніж ти думаєш",
      "Буде вечір, який захочеться згадувати весь рік",
      "Удача ходить поруч. Вона в смугастих шкарпетках",
      "Бажання, загадане сьогодні, вже збирається в дорогу",
    ],
    sendCard: `Надіслати ${HOST.dative}`,
    saved: "Листівку збережено на пристрій. Додай її до повідомлення в Telegram.",
  },
  sound: {
    turnOn: "Увімкнути звук",
    turnOff: "Вимкнути звук",
  },
  /** The golden ticket that pays for a look, on the site and in Telegram. */
  points: {
    /** Name of the link under the picture in Telegram. */
    link: `З Новим ${YEAR} роком!`,
    top: "Квиток на підглядання",
    amount: PRICE,
    to: `бала ${HOST.dative} від ${GUEST.genitive}`,
    total: (peeks: number) => `Разом: ${formatPoints(peeks)} бала`,
  },
  /** The picture of the chosen gift that the guest sends. */
  card: {
    top: `Мій подарунок на ${YEAR}`,
    bottom: `${GUEST.name} вибрала собі під ялинкою`,
    /** On the sticker, under the points paid for peeking. */
    points: "за підглядання",
  },
  /** Messages to the host. The cards say everything, so there are hardly any words. */
  telegram: {
    peek: "👀",
    // Only where the picture has to be attached by hand
    chosen: (gift: string) => `🎁 ${gift}`,
  },
};
