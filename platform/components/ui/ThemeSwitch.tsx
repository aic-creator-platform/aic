'use client';
/* AIC Creator Platform: the Dark mode switch (client ask, 5 Dec: dark is the default). It flips data-theme on <html>
   and keeps the choice for a year in the aic_theme cookie, which the head script in app/layout.tsx reads before
   paint. Sits in each account menu and in the public footer. It reads the theme from <html> itself, so every switch
   on the page stays in step. */
import { useSyncExternalStore } from 'react';
import { cx } from '@/lib/cx';

function subscribe(onChange: () => void) {
  const watch = new MutationObserver(onChange);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => watch.disconnect();
}
const isDark = () => document.documentElement.getAttribute('data-theme') !== 'light';
const isDarkOnServer = () => true;

export function ThemeSwitch({ className }: { className?: string }) {
  const dark = useSyncExternalStore(subscribe, isDark, isDarkOnServer);
  function flip(next: boolean) {
    const theme = next ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    document.cookie = 'aic_theme=' + theme + '; Path=/; SameSite=Lax; Max-Age=31536000';
  }
  return (
    <label className={cx('a-switch a-themeSwitch', className)}>
      <input type="checkbox" role="switch" checked={dark} onChange={(e) => flip(e.currentTarget.checked)} />
      <span className="a-switch__label">Dark mode</span>
    </label>
  );
}
