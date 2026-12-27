export type Mode = 'standard' | 'kids';

/** The name in localStorage. app/layout.tsx uses it too. */
export const MODE_KEY = 'bc-river-atlas:mode';

// Reading and writing fail when the browser blocks storage. The mode then
// lasts until the page is closed.
export function readMode(): Mode {
  try {
    return localStorage.getItem(MODE_KEY) === 'kids' ? 'kids' : 'standard';
  } catch {
    return 'standard';
  }
}

export function saveMode(mode: Mode) {
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch {
    // Nothing to do.
  }
}
