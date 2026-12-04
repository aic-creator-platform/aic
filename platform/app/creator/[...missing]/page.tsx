/* AIC Creator Platform: any creator address no route matches. Next only renders a segment's not-found.tsx for a
   notFound() call, so this catch-all makes one; real routes are more specific and always win. */
import { notFound } from 'next/navigation';

export default function Missing() {
  notFound();
}
