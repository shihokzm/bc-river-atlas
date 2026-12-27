import type { Metadata } from 'next';
import { Figtree, Nunito } from 'next/font/google';
import { isNight } from '@/src/lib/isNight';
import { MODE_KEY } from '@/src/lib/savedMode';
import './globals.css';

const figtree = Figtree({
  variable: '--font-figtree',
  subsets: ['latin'],
});

const nunito = Nunito({
  variable: '--font-nunito',
  subsets: ['latin'],
});

// Runs before the first paint, so the page does not open white at night, or in
// Standard after a visit in Kids mode.
const LOOK_SCRIPT = `{const look=document.documentElement.dataset;look.theme=(${isNight.toString()})(Date.now())?'night':'day';try{if(localStorage.getItem('${MODE_KEY}')==='kids')look.mode='kids'}catch{}}`;

export const metadata: Metadata = {
  title: 'BC River Atlas',
  description:
    'An interactive 3D atlas of BC rivers: water level, discharge and salmon records.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      // The script below changes data-theme and data-mode before React starts.
      suppressHydrationWarning
      data-theme="day"
      data-mode="standard"
      className={`${figtree.variable} ${nunito.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: LOOK_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
