'use client';

import React from 'react';
import { ArrowLeft, Eye } from 'lucide-react';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';

export function ClientPreviewBar() {
  const clients = useWorkspaceStore((s) => s.clients);
  const activeClientId = useWorkspaceStore((s) => s.activeClientId);
  const setActiveClientId = useWorkspaceStore((s) => s.setActiveClientId);
  const setRoleMode = useWorkspaceStore((s) => s.setRoleMode);

  return (
    <div className="no-print sticky top-0 z-30 border-b border-[var(--border-stone)] bg-[var(--bg-sidebar)]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-[var(--ink-secondary)]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-stone)] bg-[var(--bg-surface)] px-2.5 py-1 font-medium text-[var(--ink-primary)]">
            <Eye className="h-3.5 w-3.5 text-[var(--accent-terracotta)]" strokeWidth={1.5} />
            Client Portal Preview
          </span>
          <label htmlFor="client-preview-select" className="hidden sm:inline">
            Viewing as:
          </label>
          <select
            id="client-preview-select"
            value={activeClientId}
            onChange={(e) => setActiveClientId(e.target.value)}
            className="rounded-lg border border-[var(--border-stone)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] outline-none focus:border-[var(--accent-terracotta)]"
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} — {c.company}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setRoleMode('freelancer')}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-stone)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          Back to Freelancer Studio
        </button>
      </div>
    </div>
  );
}
