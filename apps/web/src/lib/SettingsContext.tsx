'use client';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react';
import { isNight } from './isNight';

type BrowserSettings = {
  mode: 'standard' | 'kids';
  setMode: (v: 'standard' | 'kids') => void;
  theme: 'day' | 'night';
  setTheme: (v: 'day' | 'night') => void;
};

// Looks at the sun every minute, and when the visitor comes back to the page.
function watchSun(onChange: () => void) {
  const every = setInterval(onChange, 60_000);
  document.addEventListener('visibilitychange', onChange);
  return () => {
    clearInterval(every);
    document.removeEventListener('visibilitychange', onChange);
  };
}
const sunTheme = () => (isNight(Date.now()) ? 'night' : 'day');

const DisplayContext = createContext<BrowserSettings | null>(null);

export function DisplaySettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mode, setMode] = useState<BrowserSettings['mode']>('standard');
  // Day and night follow the sun in BC until the visitor presses the button.
  // Their choice stays until the page is closed.
  const [chosenTheme, setTheme] = useState<BrowserSettings['theme'] | null>(
    null,
  );
  // Null on the server: the page is built once, at any time of the day.
  const autoTheme = useSyncExternalStore(watchSun, sunTheme, () => null);
  const knownTheme = chosenTheme ?? autoTheme;
  const theme = knownTheme ?? 'day';

  useEffect(() => {
    if (knownTheme) document.documentElement.dataset.theme = knownTheme;
    document.documentElement.dataset.mode = mode;
  }, [knownTheme, mode]);
  return (
    <DisplayContext.Provider value={{ mode, setMode, theme, setTheme }}>
      {children}
    </DisplayContext.Provider>
  );
}

export function useSettings() {
  const settings = useContext(DisplayContext);
  if (!settings) {
    throw new Error('Please use it in the DisplaySettingsProvider');
  }
  return settings;
}
