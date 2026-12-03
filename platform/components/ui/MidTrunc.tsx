'use client';
/* AIC Creator Platform: a middle ellipsis that reads as one string (2b note 5): "amazon.com/dp/B0…_9_129".

   The CSS fallback truncates the start box, which can leave a gap before the kept end. Here the start is cut to what
   fits, measured with the element's own font, and the ellipsis is part of the same text. It refits when the fonts
   arrive and whenever the element's size changes (a tab, a sheet or a step coming into view included). */
import { useEffect, useRef, useState, type ElementType } from 'react';
import { cx } from '@/lib/cx';

let canvas: CanvasRenderingContext2D | null = null;

function textWidth(text: string, style: CSSStyleDeclaration): number {
  canvas ??= document.createElement('canvas').getContext('2d');
  if (!canvas) return 0;
  canvas.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
  const ls = parseFloat(style.letterSpacing) || 0;
  return canvas.measureText(text).width + ls * text.length;
}

/** the longest start that fits beside the end, with its ellipsis; null while the element has no width */
function fit(el: HTMLElement, startEl: HTMLElement, start: string, end: string): string | null {
  const cs = window.getComputedStyle(el);
  const box = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  if (box <= 0) return null;
  const st = window.getComputedStyle(startEl);
  const avail = box - textWidth(end, st) - 1;
  if (textWidth(start, st) <= avail) return start;
  let lo = 0;
  let hi = start.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (textWidth(start.slice(0, mid) + '…', st) <= avail) lo = mid;
    else hi = mid - 1;
  }
  return start.slice(0, lo) + '…';
}

export function MidTrunc({
  start,
  end,
  as: Tag = 'span',
  className,
}: {
  start: string;
  end: string;
  as?: ElementType;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const startRef = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState<string | null>(null);
  useEffect(() => {
    const el = ref.current;
    const startEl = startRef.current;
    if (!el || !startEl) return;
    let live = true;
    const refit = () => {
      const t = fit(el, startEl, start, end);
      if (live && t !== null) setShown(t);
    };
    refit();
    document.fonts?.ready.then(refit);
    const ro = new ResizeObserver(refit);
    ro.observe(el);
    return () => {
      live = false;
      ro.disconnect();
    };
  }, [start, end]);
  return (
    <Tag ref={ref} className={cx(className, 'a-midTrunc', shown !== null && 'is-fitted')}>
      <span ref={startRef} className="a-midTrunc__start">
        {shown ?? start}
      </span>
      <span className="a-midTrunc__end">{end}</span>
    </Tag>
  );
}
