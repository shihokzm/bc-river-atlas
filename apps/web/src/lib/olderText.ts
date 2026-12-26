const HOUR = 60 * 60 * 1000;

/** A reading this old, or older, gets the "Last reading ... ago" line. */
export const OLD_AFTER_HOURS = 3;

/** "Last reading 5 hours ago", or undefined while the reading is recent. */
export function olderText(observedAt: string, now: number): string | undefined {
  const hours = Math.floor((now - Date.parse(observedAt)) / HOUR);
  if (hours < OLD_AFTER_HOURS) return undefined;
  if (hours < 48) return `Last reading ${hours} hours ago`;
  return `Last reading ${Math.floor(hours / 24)} days ago`;
}
