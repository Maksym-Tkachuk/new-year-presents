# New Year presents

A one-page New Year greeting with a game: catch the presents Santa drops, put them under the tree, choose one.

```bash
npm install
npm run dev
```

## Change what's inside

- `src/config/gifts.ts`: the gifts. One present falls for every line; 5 to 9 works well.
- `src/config/content.ts`: every text on the site and in the Telegram messages.
- `src/config/site.ts`: the year, who the site is for, who gives the presents, points per look.

### Add a picture to a gift

Put the file into `public/gifts/`, then name it on the gift's line in `src/config/gifts.ts`:

```ts
{ title: "Навушники", image: "/gifts/navushnyky.jpg" },
```

Any shape works. Pictures are served as they are, so keep them small: about 1200 px and under 300 KB.

## Telegram

There is no bot. Put your Telegram username into `HOST.telegram` in `src/config/site.ts`: paying for a look then opens
your chat with a ready message. While it is empty, Telegram asks the guest which chat to use.

The chosen gift is sent as a picture card, drawn during the build (`src/lib/giftCard.ts`). Phones share the picture itself;
other browsers open your chat with a link that Telegram shows as the same card.

## Publish

Every push to `main` publishes the site to GitHub Pages (`.github/workflows/pages.yml`).
`npm run build` makes the same plain files in `out`, which any static host can serve.

## Links

- `/?reset` clears the saved progress in this browser. Useful for testing, because the final choice is remembered.
