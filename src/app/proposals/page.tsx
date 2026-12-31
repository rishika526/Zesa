import { Suspense } from 'react';
import { ProposalsView } from '@/components/freelancer/ProposalsView';

export default function ProposalsPage() {
  return (
    <Suspense fallback={<div className="py-12 text-xs text-[var(--ink-muted)]">Loading Proposal Studio...</div>}>
      <ProposalsView />
    </Suspense>
  );
}
