/** A short buzz on phones that support it (Android); silently does nothing elsewhere. */
export function buzz(pattern: number | number[]) {
  navigator.vibrate?.(pattern);
}
