import type { Metadata } from 'next';
import { getCreator, listCommissionRules } from '@/lib/data';
import { STANDIN } from '@/lib/routes';
import { CommissionRules } from './_components/CommissionRules';

export const metadata: Metadata = {
  title: 'Commission rules: AIC Creator Platform',
  description: 'What each creator earns, by placement, retainer or both.',
  robots: { index: false },
};

export default async function Page() {
  const [rules, me] = await Promise.all([listCommissionRules(), getCreator(STANDIN.creatorId)]);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-adminCommissions">
        <div className="o-appCol">
          <div className="o-pageHead">
            <h1 className="u-title">Commission rules</h1>
          </div>
          <p className="o-pageHead__intro">
            Set what each creator earns: a percentage of sales for each placement, a flat monthly retainer, or both.
          </p>
          <CommissionRules rules={rules} initial={me.name} />
        </div>
      </div>
    </main>
  );
}
