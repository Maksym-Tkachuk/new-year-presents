/** Fetches a font at build time. Only the letters of `text`, as TTF: the picture generators can't read WOFF2. */
export async function loadGoogleFont(family: string, text: string) {
  const css = await fetch(`https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(text)}`);
  const url = (await css.text()).match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
  if (!url) throw new Error(`Google Fonts didn't return ${family}`);
  return (await fetch(url)).arrayBuffer();
}
