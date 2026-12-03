'use client';
/* AIC Creator Platform: an element that settles in once it comes into view (is-inview). data-reveal stays on it,
   because the CSS's start states hang on it ("rows" lifts each line of a two-line heading). */
import { useRef, type ComponentPropsWithoutRef, type ElementType } from 'react';
import { cx } from '@/lib/cx';
import { useInViewOnce } from '@/lib/hooks/useInView';

type Props = ComponentPropsWithoutRef<'div'> & { as?: ElementType; rows?: boolean };

export function Reveal({ as: Tag = 'div', rows = false, className, children, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInViewOnce(ref);
  return (
    <Tag ref={ref} {...rest} className={cx(className, inView && 'is-inview')} data-reveal={rows ? 'rows' : ''}>
      {children}
    </Tag>
  );
}
