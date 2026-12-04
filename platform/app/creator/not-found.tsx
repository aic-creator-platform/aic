/* AIC Creator Platform: an unknown creator address, inside the creator shell (R09). The catch-all [...missing] route sends
   every unmatched path here; real routes always win over it. */
import type { Metadata } from 'next';
import { AppNotFound } from '@/components/partials/AppNotFound';

export const metadata: Metadata = {
  title: "We couldn't find that page: AIC Creator Platform",
  robots: { index: false },
};

export default function NotFound() {
  return <AppNotFound role="creator" />;
}
