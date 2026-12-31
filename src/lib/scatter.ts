/** Looks random between 0 and 1, but is the same every time for the same number. */
export function scatter(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}
