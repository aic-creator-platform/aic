'use client';
/* AIC Creator Platform: the brand's date range in the top bar panel (its button shows only on a screen that
   redraws for the range). The panel holds the shared picker (components/ui/DateRange.tsx): presets, a custom range
   and "Compare to". Outside the brand chrome, use <DateRangeButton>, which has its own popover. */
import { useDateRange } from '@/components/providers/DateRangeProvider';
import { usePanels } from '@/components/providers/ChromeProvider';
import { RangePicker } from '@/components/ui/DateRange';
import { PanelTrigger } from './Panels';

export function TopBarRange() {
  const { range, offered } = useDateRange();
  return (
    <PanelTrigger
      panel="panel-range"
      className="a-button -secondary o-appTop__range m-dateBtn__trigger"
      aria-label={'Date range, ' + range.label.toLowerCase() + ', ' + range.dates}
      hidden={!offered}
    >
      <span className="m-dateBtn__label">{range.label}</span>
      <span className="m-dateBtn__dates">{range.dates}</span>
      <svg className="a-svg" aria-hidden="true">
        <use href="#i-chev" />
      </svg>
    </PanelTrigger>
  );
}

export function RangeOptions({ foot }: { foot: string }) {
  const { range, compare, setRange, setCompare } = useDateRange();
  const { closePanel, panel } = usePanels();
  /* the picker (with its calendar table) exists only while its panel is open: a lighter bar, and no hidden table
     in front of the page's own */
  if (panel !== 'panel-range') return null;
  return (
    <div className="m-picker -inPanel">
      <RangePicker
        /* a fresh draft each time the range changes */
        key={range.key + range.start + range.end + compare}
        range={range}
        compare={compare}
        foot={foot}
        onCancel={() => closePanel(true)}
        onApply={(r, c) => {
          setRange(r);
          setCompare(c);
          closePanel(true);
        }}
      />
    </div>
  );
}
