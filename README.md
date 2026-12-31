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

Any shape or size works, it is resized for phones automatically.

## Connect Telegram

1. In Telegram, open **@BotFather**, send `/newbot`, and copy the token.
2. Open your new bot and press **Start**, otherwise it can't write to you.
3. Open `https://api.telegram.org/bot<TOKEN>/getUpdates` and copy the number in `"chat":{"id":…}`.
4. Copy `.env.example` to `.env.local` and fill in `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`.
5. Restart the server.

Until then `npm run dev` runs in test mode: presents open and messages are printed in the terminal.
A production build without the two values refuses to open presents and shows an error.

## Publish

It needs a host that runs Next.js (the bot token stays on the server), for example Vercel.
Set the two Telegram values there, plus `SITE_URL` with the site's address for link previews.

## Links

- `/?reset` clears the saved progress in this browser. Useful for testing, because the final choice is remembered.
