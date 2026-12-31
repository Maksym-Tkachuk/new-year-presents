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
    tollNote: `Надішли ${HOST.dative} ${PRICE} бала в Telegram і повертайся сюди відкривати.`,
    send: `Надіслати ${HOST.dative} ${PRICE}`,
    sent: "Готово, відкривай!",
    sendAgain: "Надіслати ще раз",
    copied: "Посилання скопійовано",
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
    sendCard: `Надіслати ${HOST.dative}`,
    saved: "Листівку збережено на пристрій. Додай її до повідомлення в Telegram.",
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
  /** The golden ticket that pays for a look, on the site and in Telegram. */
  points: {
    top: "Квиток на підглядання",
    amount: PRICE,
    to: `бала ${HOST.dative} від ${GUEST.genitive}`,
    total: (peeks: number) => `Разом: ${formatPoints(peeks)} бала`,
  },
  /** The picture of the chosen gift that the guest sends. */
  card: {
    top: `Мій подарунок на ${YEAR}`,
    bottom: `${GUEST.name} вибрала собі під ялинкою`,
  },
  /** Ready messages the guest sends to the host in Telegram. */
  telegram: {
    // Doesn't name the gift: the guest reads this before the lid opens.
    peek: (box: string, peeks: number) =>
      [
        `👀 Тримай ${PRICE} бала! Зазираю всередину.`,
        `Це ${box.toLowerCase()} подарунок.`,
        `Разом балів: ${formatPoints(peeks)}`,
      ].join("\n"),
    chosen: (box: string, gift: string, peeks: number) =>
      [
        "🎁 Мій подарунок вибрано!",
        `Це ${gift} (${box.toLowerCase()} подарунок)`,
        peeks > 0 ? `Бали за підглядання: ${formatPoints(peeks)}` : "Без підглядання",
      ].join("\n"),
  },
};
