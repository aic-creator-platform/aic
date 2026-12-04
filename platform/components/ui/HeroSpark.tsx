/* AIC Creator Platform: the soft area behind a hero figure (simpler screens, 4 Dec). Shape only, no axes: the
   period's values as a filled curve that rises to the right edge, with a dot on the last value. The real chart,
   with its axis and tooltips, stays in the screen's details. Decorative, so hidden from screen readers. */
export function HeroSpark({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const max = Math.max(...values, 1);
  const w = 100;
  const h = 100;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, h - (v / max) * h * 0.86] as const);
  /* a gentle curve through the points (midpoint smoothing) */
  let line = 'M' + pts[0][0] + ' ' + pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    line += ' C' + mx + ' ' + y0 + ' ' + mx + ' ' + y1 + ' ' + x1 + ' ' + y1;
  }
  const last = pts[pts.length - 1];
  return (
    <div className="s-hero__spark" aria-hidden="true">
      <svg viewBox={'0 0 ' + w + ' ' + h} preserveAspectRatio="none">
        <defs>
          <linearGradient id="s-spark-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--c-accent)" stopOpacity="0.1" />
            <stop offset="1" stopColor="var(--c-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="s-hero__sparkFill" d={line + ' L' + w + ' ' + h + ' L0 ' + h + ' Z'} />
        <path className="s-hero__sparkLine" d={line} />
      </svg>
      <i className="s-hero__sparkDot" style={{ top: last[1] + '%' }} />
    </div>
  );
}
