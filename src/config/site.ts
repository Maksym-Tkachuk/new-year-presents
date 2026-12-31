export const YEAR = 2027;

/** Who gives the presents and receives the points, in the grammatical case the texts need. */
export const HOST = {
  dative: "Максиму",
  /**
   * Telegram username without @. Messages then open straight in this chat.
   * While it is empty, Telegram asks the guest which chat to use.
   */
  telegram: "MksymTkachuk",
};

/** Who the site is for. `vocative` is the form used to address her: «Валюшо!»; `genitive` follows «від». */
export const GUEST = { name: "Валюша", vocative: "Валюшо", genitive: "Валюші" };

/** Price of looking inside one present. */
export const POINTS_PER_PEEK = 0.2;

export const NAME_MAX_LENGTH = 40;

/** "0,4": Ukrainian uses a decimal comma. */
export const formatPoints = (peeks: number) =>
  (POINTS_PER_PEEK * peeks).toFixed(1).replace(".", ",");
