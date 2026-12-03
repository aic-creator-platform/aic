'use client';
/* AIC Creator Platform: the brand's date range, from the top bar (its button shows only on a screen that redraws
   for the range) or from the brand overview's own head. */
import { useDateRange } from '@/components/providers/DateRangeProvider';
import { usePanels } from '@/components/providers/ChromeProvider';
import { PanelTrigger } from './Panels';

export function TopBarRange() {
  const { range, offered } = useDateRange();
  return (
    <PanelTrigger
      panel="panel-range"
      className="a-button -secondary o-appTop__range"
      aria-label={'Date range, ' + range.label.toLowerCase()}
      hidden={!offered}
    >
      <span>{range.label}</span>
      <svg className="a-svg" aria-hidden="true">
        <use href="#i-chev" />
      </svg>
    </PanelTrigger>
  );
}

export function RangeOptions({ foot }: { foot: string }) {
  const { ranges, range, setDays } = useDateRange();
  const { closePanel } = usePanels();
  return (
    <>
      <div className="m-range" role="group" aria-label="Date range">
        {ranges.map((r) => (
          <button
            key={r.days}
            className="m-range__opt"
            type="button"
            aria-pressed={r.days === range.days ? 'true' : 'false'}
            onClick={() => {
              setDays(r.days);
              closePanel(true);
            }}
          >
            <span>{r.label}</span>
            <small>{r.dates}</small>
            <svg className="a-svg" aria-hidden="true">
              <use href="#i-check" />
            </svg>
          </button>
        ))}
      </div>
      <p className="m-range__foot">{foot}</p>
    </>
  );
}
