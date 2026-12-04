import type { Metadata } from 'next';
import { getCommissionSetup, getCreator } from '@/lib/data';
import { STANDIN } from '@/lib/routes';
import { CommissionRules } from './_components/CommissionRules';

export const metadata: Metadata = {
  title: 'Commission rules: AIC Creator Platform',
  description: 'What each creator earns, by placement, retainer or both.',
  robots: { index: false },
};

export default async function Page() {
  const [setup, me] = await Promise.all([getCommissionSetup(), getCreator(STANDIN.creatorId)]);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-adminCommissions">
        <div className="o-appCol">
          <div className="o-pageHead">
            <h1 className="u-title">Commission rules</h1>
          </div>
          <p className="o-pageHead__intro">
            Set what each creator earns: a percentage of sales for each placement, a flat monthly retainer, or both.
            Creators start on their campaign&apos;s default rates; anything you change for one creator is an override.
          </p>
          <CommissionRules setup={setup} initial={me.name} />
        </div>
      </div>
    </main>
  );
}
