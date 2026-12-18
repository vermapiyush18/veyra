import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { getSettings } from '@/lib/data/public';
import { createMetadata } from '@/lib/seo';
import './globals.css';
import './hearth.css';

const satoshi = localFont({
  src: [
    { path: './fonts/Satoshi-Variable.woff2', weight: '300 900', style: 'normal' },
    { path: './fonts/Satoshi-VariableItalic.woff2', weight: '300 900', style: 'italic' },
  ],
  variable: '--font-satoshi',
  display: 'swap',
  fallback: ['ui-sans-serif', 'system-ui', 'sans-serif'],
});

const instrumentSerif = localFont({
  src: [{ path: './fonts/InstrumentSerif-Italic.woff2', weight: '400', style: 'italic' }],
  variable: '--font-instrument-serif',
  display: 'swap',
  fallback: ['Georgia', 'Cambria', 'serif'],
});

const plexMono = localFont({
  src: [
    { path: './fonts/IBMPlexMono-Regular.woff2', weight: '400', style: 'normal' },
    { path: './fonts/IBMPlexMono-Medium.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
  fallback: ['ui-monospace', 'SFMono-Regular', 'monospace'],
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#050607',
  colorScheme: 'dark',
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const meta = createMetadata(settings);
  return {
    ...meta,
    title: {
      default: (meta.title as string) || 'Veyra — Creative digital studio',
      template: '%s | Veyra',
    },
    manifest: '/manifest.webmanifest',
    icons: {
      icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
      shortcut: ['/icon.svg'],
      apple: [{ url: '/icon.svg' }],
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${satoshi.variable} ${instrumentSerif.variable} ${plexMono.variable}`}>
      <body className="min-h-screen bg-void font-sans antialiased">{children}</body>
    </html>
  );
}
