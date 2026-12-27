const WORDS = ['no', 'one', 'two', 'three', 'four', 'five'];
const word = (count: number) => WORDS[count] ?? String(count);

/** The line under the stamps. A river can have fewer than five species. */
export function salmonBookText(stamps: number, total: number): string {
  if (stamps >= total) {
    if (total === 1) return 'You met the salmon of this river!';
    if (total === 2) return 'You met both kinds of salmon!';
    return `You met all ${word(total)} kinds of salmon!`;
  }
  if (stamps === 0) return 'Tap a salmon to get its stamp.';
  if (stamps === 1) return 'Tap another salmon to get its stamp.';
  const left = total - stamps;
  if (left === 1) return 'One more stamp to go!';
  const start = word(left);
  return `${start[0].toUpperCase()}${start.slice(1)} more stamps to go!`;
}
