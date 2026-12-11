/* the printable brand report, white-labelled from the platform settings. Brand and admin print routes both
   render it; the print stylesheet (the print section of app/styles/money.css) hides the app chrome around it. */
import type { CSSProperties } from 'react';
import Link from 'next/link';
import type { BrandReport } from '@/lib/data';
import type { PlatformSettings } from '@/lib/types';
import { ReportPrintButton } from './ReportPrintButton';

const usd = (v: number) =>
  (v < 0 ? '−' : '') +
  '$' +
  Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const whole = (v: number) => Math.round(v).toLocaleString('en-US');

function niceMax(v: number) {
  if (v <= 0) return 100;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

function Chart({ series }: { series: BrandReport['series'] }) {
  const W = 680;
  const H = 220;
  const L = 56;
  const B = 28;
  const T = 10;
  const max = niceMax(Math.max(...series.map((s) => s.final + s.settling)));
  const step = (W - L - 8) / series.length;
  const bw = Math.max(4, step * 0.64);
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const ticks = [0, max / 2, max];
  const every = series.length > 10 ? Math.ceil(series.length / 8) : 1;
  return (
    <svg className="r-report__chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Sales by day, final and settling">
      <defs>
        <pattern id="r-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="var(--wl-accent-tint)" />
          <line x1="0" y1="0" x2="0" y2="6" stroke="var(--wl-accent)" strokeWidth="2.4" />
        </pattern>
      </defs>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W} y1={y(t)} y2={y(t)} className="r-report__grid" />
          <text x={L - 8} y={y(t) + 4} textAnchor="end" className="r-report__axis">
            {'$' + whole(t)}
          </text>
        </g>
      ))}
      {series.map((s, i) => {
        const x = L + 4 + i * step + (step - bw) / 2;
        return (
          <g key={s.label}>
            {s.final > 0 && <rect x={x} y={y(s.final)} width={bw} height={y(0) - y(s.final)} fill="var(--wl-main)" />}
            {s.settling > 0 && (
              <rect
                x={x}
                y={y(s.final + s.settling)}
                width={bw}
                height={y(0) - y(s.settling)}
                fill="url(#r-hatch)"
                stroke="var(--wl-accent)"
                strokeWidth="1"
              />
            )}
            {i % every === 0 && (
              <text x={x + bw / 2} y={H - 8} textAnchor="middle" className="r-report__axis">
                {s.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function ReportDoc({
  report,
  whiteLabel,
  backHref,
}: {
  report: BrandReport;
  whiteLabel: PlatformSettings['whiteLabel'];
  backHref: string;
}) {
  const k = report.kpis;
  const style = { '--wl-main': whiteLabel.main, '--wl-accent': whiteLabel.accent } as CSSProperties;
  return (
    <div className="r-reportWrap">
      <div className="r-reportBar m-toolbar">
        <Link href={backHref} className="a-button -secondary">
          Back to reports
        </Link>
        <ReportPrintButton />
      </div>
      <article className="r-report" style={style} aria-labelledby="r-title">
        <header className="r-report__head">
          <div className="r-report__mark">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={'/brand/' + whiteLabel.logoFile} alt="" width={40} height={40} />
            <span>{whiteLabel.productName}</span>
          </div>
          <div className="r-report__title">
            <p className="r-report__kind">{report.kind} report</p>
            <h1 id="r-title">{report.brand}</h1>
            <p className="r-report__period">{report.label}</p>
          </div>
        </header>
        <p className="r-report__note">{report.statusNote}</p>

        <dl className="r-report__kpis">
          <div>
            <dt>Sales, final</dt>
            <dd>{usd(k.salesFinal)}</dd>
          </div>
          <div>
            <dt>Sales, settling</dt>
            <dd>{usd(k.salesSettling)}</dd>
          </div>
          <div>
            <dt>Clicks</dt>
            <dd>{whole(k.clicks)}</dd>
          </div>
          <div>
            <dt>Creator commission</dt>
            <dd>{usd(k.commission)}</dd>
          </div>
          <div>
            <dt>Active creators</dt>
            <dd>{whole(k.activeCreators)}</dd>
          </div>
        </dl>

        <section className="r-report__block" aria-labelledby="r-chart">
          <div className="r-report__blockHead">
            <h2 id="r-chart">Sales by day</h2>
            <p className="r-report__legend">
              <span className="r-report__key -final" /> Final <span className="r-report__key -settling" /> Settling
            </p>
          </div>
          <Chart series={report.series} />
        </section>

        <section className="r-report__block" aria-labelledby="r-creators">
          <h2 id="r-creators">Top creators</h2>
          {report.creators.length ? (
            <table className="r-report__table">
              <thead>
                <tr>
                  <th scope="col">Creator</th>
                  <th scope="col">Clicks</th>
                  <th scope="col">Sales</th>
                  <th scope="col">Commission</th>
                </tr>
              </thead>
              <tbody>
                {report.creators.map((c) => (
                  <tr key={c.name}>
                    <th scope="row">{c.name}</th>
                    <td>{whole(c.clicks)}</td>
                    <td>{usd(c.sales)}</td>
                    <td>{usd(c.commission)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="r-report__empty">No creator sales in this period.</p>
          )}
        </section>

        <section className="r-report__block" aria-labelledby="r-places">
          <h2 id="r-places">Placements</h2>
          <table className="r-report__table">
            <thead>
              <tr>
                <th scope="col">Placement</th>
                <th scope="col">Clicks</th>
                <th scope="col">Sales, final</th>
                <th scope="col">Settling</th>
                <th scope="col">Commission</th>
              </tr>
            </thead>
            <tbody>
              {report.places.map((p) => (
                <tr key={p.placement}>
                  <th scope="row">{p.name}</th>
                  <td>{whole(p.clicks)}</td>
                  <td>{usd(p.sales)}</td>
                  <td>{usd(p.settling)}</td>
                  <td>{usd(p.commission)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="r-report__block" aria-labelledby="r-statements">
          <h2 id="r-statements">Creator statements, {report.statements.month}</h2>
          <table className="r-report__table">
            <thead>
              <tr>
                <th scope="col">Status</th>
                <th scope="col">Statements</th>
                <th scope="col">Total</th>
              </tr>
            </thead>
            <tbody>
              {report.statements.rows.map((r) => (
                <tr key={r.status}>
                  <th scope="row">{r.status}</th>
                  <td>{r.count}</td>
                  <td>{usd(r.total)}</td>
                </tr>
              ))}
              <tr className="-total">
                <th scope="row">All statements</th>
                <td>{report.statements.count}</td>
                <td>{usd(report.statements.total)}</td>
              </tr>
            </tbody>
          </table>
        </section>

        <footer className="r-report__foot">
          <span>Generated {report.generated}</span>
          <span>Prepared by {whiteLabel.productName}</span>
        </footer>
      </article>
    </div>
  );
}
