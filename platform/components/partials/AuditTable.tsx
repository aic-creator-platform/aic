/* AIC Creator Platform: audit trail rows (R24), shared by Admin > Audit log and Brand > Settings > Activity.
   One row per change: who, the action, the target, the value before and after, and when. At 390 each row stacks
   into a card so nothing scrolls sideways. */
import { Icon } from '@/components/ui/Icon';
import { MONTHS } from '@/lib/format';
import type { AuditEvent } from '@/lib/audit-targets';

/** the action's pill, by its key */
const TONE: Record<string, string> = {
  'rate.changed': '-settling',
  'retainer.changed': '-settling',
  'statement.adjusted': '-adjust',
  'statement.approved': '-final',
  'statement.locked': '-locked',
  'statement.paid': '-final',
  'payout.sent': '-final',
  'invite.accepted': '-final',
  'amazon.connected': '-final',
  'amazon.reconnected': '-final',
  'social.connected': '-final',
  'amazon.sync_failed': '-fail',
};

/** "Dec 3, 4:12 pm", read from the ISO time as recorded (no time zone shift, so server and browser agree) */
export function auditTime(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso);
  if (!m) return iso;
  const h = Number(m[4]);
  return MONTHS[Number(m[2]) - 1] + ' ' + Number(m[3]) + ', ' + (h % 12 || 12) + ':' + m[5] + (h < 12 ? ' am' : ' pm');
}

function Change({ before, after }: { before: string | null; after: string | null }) {
  if (before === null && after === null) {
    return (
      <span className="m-audit__none">
        <span aria-hidden="true">–</span>
        <span className="sr-only">No value change</span>
      </span>
    );
  }
  return (
    <span className="m-audit__change">
      {before !== null ? (
        <>
          <span className="sr-only">From </span>
          <span className="m-audit__before">{before}</span>
          <Icon name="i-arrow" className="a-svg m-audit__arrow" />
          <span className="sr-only"> to </span>
        </>
      ) : null}
      {after !== null ? <strong className="m-audit__after">{after}</strong> : null}
    </span>
  );
}

export function AuditTable({
  events,
  label,
  showBrand = true,
}: {
  events: AuditEvent[];
  label: string;
  /** add the brand under the target (the admin log spans brands; a brand's own Activity does not need it) */
  showBrand?: boolean;
}) {
  return (
    <div className="m-audit__box">
      <table className="m-audit__t">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr>
            <th scope="col">Who</th>
            <th scope="col">Action</th>
            <th scope="col">Target</th>
            <th scope="col">Change</th>
            <th scope="col" className="-r">
              When
            </th>
          </tr>
        </thead>
        <tbody>
          {events.map((e) => (
            <tr key={e.id} className="m-audit__row" data-brand={e.brand ?? ''} data-type={e.target.type}>
              <td className="m-audit__who">
                <span className="m-audit__name">{e.actor.name}</span>
                <small>{e.actor.email ? e.actor.role + ', ' + e.actor.email : e.actor.role}</small>
              </td>
              <td className="m-audit__act">
                <span className={'a-status ' + (TONE[e.action.key] ?? '-neutral')}>{e.action.label}</span>
              </td>
              <td className="m-audit__target">
                <small>{e.target.type + (showBrand && e.brand ? ', ' + e.brand : '')}</small>
                <span className="m-audit__label">{e.target.label}</span>
                {e.note ? <small className="m-audit__note">{e.note}</small> : null}
              </td>
              <td className="m-audit__chg">
                <Change before={e.before} after={e.after} />
              </td>
              <td className="m-audit__when">
                <time dateTime={e.at}>{auditTime(e.at)}</time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
