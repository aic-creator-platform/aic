/* AIC Creator Platform: the root layout. One stylesheet for every route, the self-hosted fonts preloaded, the
   favicons, and the one-line head script: `js` gates every hidden start state, and `is-loading` holds the Home
   sequence until the hero lifts it (only Home has the hero, so only Home gets the flag; with reduced motion,
   never). The route group layouts add the chrome. */
import type { Metadata, Viewport } from 'next';
import { preload } from 'react-dom';
import { ToastProvider } from '@/components/providers/ToastProvider';
import './globals.css';

export const metadata: Metadata = {
  icons: {
    icon: [
      { url: '/brand/favicon.ico', sizes: '48x48' },
      { url: '/brand/favicon-32.png', type: 'image/png', sizes: '32x32' },
    ],
    apple: '/brand/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

/* Runs before first paint, so nothing flashes before hydration: `js` turns on the reveal start states, and on Home
   (with motion allowed) `is-loading` holds the load sequence until the hero lifts it. */
const HEAD_SCRIPT =
  "document.documentElement.className+=' js'+(location.pathname==='/'&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)?' is-loading':'');";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  preload('/fonts/host-grotesk-latin-wght.woff2', { as: 'font', type: 'font/woff2', crossOrigin: '' });
  preload('/fonts/montserrat-latin-wght.woff2', { as: 'font', type: 'font/woff2', crossOrigin: '' });
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }} />
      </head>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
