/* AIC Creator Platform: a statement, as the summary row in a statements list and as the document itself.
   Used by /creator, /creator/statements and the admin statement view. Figures come from lib/data. */
import { Money } from '@/components/ui/Money';
import { monthName, monthOnly, moneyText } from '@/lib/format';
import { PLACEMENT_NAME } from '@/lib/placements';
import type { StatementDoc } from '@/lib/types';

/** the what and the amount of a statements row: "November statement / Ready to lock after Dec 14 ... $1,206.80 Settling" */
export function StatementSummary({ doc }: { doc: StatementDoc }) {
  const refund = doc.adjustments.find((a) => a.amount < 0);
  const note =
    doc.status === 'settling' ? (
      <small>{'Ready to lock after ' + doc.lockAfter}</small>
    ) : refund ? (
      <small>
        {'Includes a '}
        <span className="a-amount -neg">{moneyText(refund.amount)}</span>
        {' refund adjustment'}
      </small>
    ) : (
      <small>{doc.brand + ', ' + doc.campaign}</small>
    );
  return (
    <>
      <span className="m-statements__what">
        {monthOnly(doc.month) + ' statement'}
        {note}
      </span>
      {doc.status === 'settling' ? (
        <span className="m-statements__end">
          <span className="a-amount -settling">
            <Money v={doc.total} />
          </span>
          <span className="a-status -settling">Settling</span>
        </span>
      ) : (
        <span className="m-statements__end">
          <span className="a-amount">
            <Money v={doc.total} />
          </span>
          <StatusLocked />
        </span>
      )}
    </>
  );
}

function StatusLocked() {
  return (
    <span className="a-status -locked">
      <svg className="a-svg" aria-hidden="true">
        <use href="#i-lock" />
      </svg>
      Locked
    </span>
  );
}

/** the statement document; `added` and `total` are the adjustments an admin has just added, and the total with them */
export function StatementSheet({
  doc,
  label,
  refundNote,
  added = [],
  total = doc.total,
}: {
  doc: StatementDoc;
  label: string;
  refundNote: string;
  added?: { label: string; amount: number }[];
  total?: number;
}) {
  const settling = doc.status === 'settling';
  return (
    <article className="m-sheet" aria-label={label}>
      <div className="m-sheet__head">
        <div className="m-sheet__who">
          <p className="u-caps">Statement</p>
          <p className="m-sheet__name">{doc.creatorName}</p>
          <p className="m-sheet__meta">{'@' + doc.handle}</p>
          <p className="m-sheet__meta">{monthName(doc.month)}</p>
          <p className="m-sheet__meta">{doc.brand}</p>
        </div>
        {settling ? (
          <div className="m-sheet__status">
            <span className="a-status -settling">Settling</span>
            <small>{'Ready to lock after ' + doc.lockAfter}</small>
          </div>
        ) : (
          <div className="m-sheet__status">
            <StatusLocked />
            <small>{'Approved ' + doc.approvedOn}</small>
            <small>{'Locked ' + doc.lockedOn}</small>
          </div>
        )}
      </div>
      <div className="m-sheet__lines">
        {doc.lines.map((l) => (
          <p className="m-sheet__line" key={l.placement}>
            <span>{'Commission, ' + PLACEMENT_NAME[l.placement] + ', ' + l.rate + '% of ' + moneyText(l.base)}</span>
            <span className={settling ? 'a-amount -settling' : 'a-amount'}>
              <Money v={l.amount} />
            </span>
          </p>
        ))}
        {doc.retainer !== undefined && (
          <p className="m-sheet__line">
            <span>{'Retainer, ' + monthOnly(doc.month)}</span>
            <span className="a-amount">
              <Money v={doc.retainer} />
            </span>
          </p>
        )}
        {doc.adjustments.concat(added).map((a, i) => (
          <p className="m-sheet__line" key={i}>
            <span className="-adj">{a.label}</span>
            <span className={a.amount < 0 ? 'a-amount -neg' : 'a-amount'}>
              <Money v={a.amount} />
            </span>
          </p>
        ))}
      </div>
      <p className="m-sheet__total">
        <span>Total</span>
        <span className={settling ? 'a-amount -settling' : 'a-amount'}>
          <Money v={total} />
        </span>
      </p>
      <div className="m-sheet__notes">
        <p className="u-note">
          Attribution data uses a 14 day window, so sales figures keep updating for two weeks after each click.
        </p>
        <p className="u-note">{refundNote}</p>
      </div>
    </article>
  );
}
