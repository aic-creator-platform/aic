/* AIC Creator Platform: what each row side sheet needs from lib/data (the reporting period, the creators with
   commission rules, the statement months), read on the server and handed to the table as its `sheet`. */
import { getReportingPeriod, getStatementMonths, listCommissionRules } from '@/lib/data';
import { ROUTES } from '@/lib/routes';
import type { SheetConfig } from './RowSheets';

/** brand creators, and a campaign's Creators tab (`campaign` fills the Campaign line) */
export async function brandCreatorSheet(campaign?: string): Promise<SheetConfig> {
  const p = await getReportingPeriod();
  const d = p.days;
  const note =
    'Final sales are from clicks ' +
    d[0] +
    ' to ' +
    d[p.finalDays - 1] +
    '. Settling is from clicks since ' +
    d[p.finalDays] +
    '.';
  return { kind: 'brandCreator', note, campaign };
}

/** admin creators: one per view; `status` is the pill for a view whose table has no Status column */
export async function adminCreatorSheet(
  variant: 'active' | 'invited' | 'applied',
  status?: string,
): Promise<SheetConfig> {
  const [p, rules, sm] = await Promise.all([getReportingPeriod(), listCommissionRules(), getStatementMonths()]);
  const d = p.days;
  return {
    kind: 'adminCreator',
    variant,
    status,
    note: 'Clicks are from the last 30 days. Final sales are from clicks ' + d[0] + ' to ' + d[p.finalDays - 1] + '.',
    rules: rules.map((r) => r.creator),
    statementsHref: ROUTES.adminStatements + '?month=' + (sm.months.find((m) => m.settling)?.month ?? sm.current),
  };
}

/** admin statements, one per month table ("October 2026") */
export async function adminStatementSheet(month: string): Promise<SheetConfig> {
  const [rules, sm] = await Promise.all([listCommissionRules(), getStatementMonths()]);
  return { kind: 'adminStatement', month, rules: rules.map((r) => r.creator), lockAfter: sm.lockAfter };
}
