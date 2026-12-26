import type { Metadata } from 'next';
import { Figtree, Nunito } from 'next/font/google';
import { isNight } from '@/src/lib/isNight';
import './globals.css';

const figtree = Figtree({
  variable: '--font-figtree',
  subsets: ['latin'],
});

const nunito = Nunito({
  variable: '--font-nunito',
  subsets: ['latin'],
});

// Runs before the first paint, so the page does not open white at night.
const THEME_SCRIPT = `document.documentElement.dataset.theme=(${isNight.toString()})(Date.now())?'night':'day'`;

export const metadata: Metadata = {
  title: 'BC River Atlas',
  description:
    'An interactive 3D atlas of BC rivers: water level, discharge and salmon records.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      // The script below changes data-theme before React starts.
      suppressHydrationWarning
      data-theme="day"
      data-mode="standard"
      className={`${figtree.variable} ${nunito.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
