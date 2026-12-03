'use client';
/* AIC Creator Platform: a navigation link that marks itself as the current page (aria-current). */
import { usePathname } from 'next/navigation';
import type { ComponentPropsWithoutRef } from 'react';

export function NavLink({ href, children, ...rest }: ComponentPropsWithoutRef<'a'> & { href: string }) {
  const here = usePathname().replace(/\/$/, '') || '/';
  return (
    <a {...rest} href={href} aria-current={href === here ? 'page' : undefined}>
      {children}
    </a>
  );
}
