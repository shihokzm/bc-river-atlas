'use client';
import { createContext, useContext, useState, useEffect } from 'react';

type BrowserSettings = {
  mode: 'standard' | 'kids';
  setMode: (v: 'standard' | 'kids') => void;
  theme: 'day' | 'night';
  setTheme: (v: 'day' | 'night') => void;
};

const DisplayContext = createContext<BrowserSettings | null>(null);

export function DisplaySettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mode, setMode] = useState<BrowserSettings['mode']>('standard');
  const [theme, setTheme] = useState<BrowserSettings['theme']>('day');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.mode = mode;
  }, [theme, mode]);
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
