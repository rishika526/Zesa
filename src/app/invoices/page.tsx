import { Suspense } from 'react';
import { InvoicesView } from '@/components/freelancer/InvoicesView';

export default function InvoicesPage() {
  return (
    <Suspense fallback={<div className="py-12 text-xs text-[var(--ink-muted)]">Loading GST & UPI Invoice Studio...</div>}>
      <InvoicesView />
    </Suspense>
  );
}
