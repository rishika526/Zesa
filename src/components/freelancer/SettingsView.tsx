'use client';

import React, { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import { INDIAN_STATES } from '@/modules/tax/gst';

export function SettingsView() {
  const studio = useWorkspaceStore((s) => s.studio);
  const updateStudio = useWorkspaceStore((s) => s.updateStudio);
  const resetDemoData = useWorkspaceStore((s) => s.resetDemoData);

  const [form, setForm] = useState(studio);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateStudio(form);
  };

  const handleReset = () => {
    resetDemoData();
    setForm(useWorkspaceStore.getState().studio);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif-editorial text-4xl text-[var(--ink-primary)]">
            Studio Settings
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Configure your home state, GSTIN, UPI ID, and bank details used across proposals and invoices.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 self-start rounded-full border border-[var(--border-stone)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
          Reset Demo Data
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
              Studio / Business Name
            </label>
            <input
              value={form.studioName}
              onChange={(e) => setForm({ ...form, studioName: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-terracotta)]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
              Freelancer Full Name
            </label>
            <input
              value={form.freelancerName}
              onChange={(e) =>
                setForm({ ...form, freelancerName: e.target.value })
              }
              className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-terracotta)]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
              Home State (for GST Intra vs. Inter-state)
            </label>
            <select
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-terracotta)]"
            >
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
              GSTIN
            </label>
            <input
              value={form.gstin}
              onChange={(e) =>
                setForm({ ...form, gstin: e.target.value.toUpperCase() })
              }
              className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-sm uppercase outline-none focus:border-[var(--accent-terracotta)]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
              Default UPI ID
            </label>
            <input
              value={form.upiId}
              onChange={(e) => setForm({ ...form, upiId: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-sm outline-none focus:border-[var(--accent-terracotta)]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
              LUT Number (for 0% Export)
            </label>
            <input
              value={form.lutNumber}
              onChange={(e) => setForm({ ...form, lutNumber: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-sm outline-none focus:border-[var(--accent-terracotta)]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
            Studio Address
          </label>
          <input
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-terracotta)]"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-[var(--border-stone)] pt-5 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
              Bank Name
            </label>
            <input
              value={form.bankName}
              onChange={(e) => setForm({ ...form, bankName: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
              Account Number
            </label>
            <input
              value={form.accountNumber}
              onChange={(e) =>
                setForm({ ...form, accountNumber: e.target.value })
              }
              className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-sm outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
              IFSC Code
            </label>
            <input
              value={form.ifscCode}
              onChange={(e) =>
                setForm({ ...form, ifscCode: e.target.value.toUpperCase() })
              }
              className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-sm uppercase outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-cocoa)] px-6 py-2.5 text-xs font-medium text-[#FFFDF9] hover:bg-[var(--accent-cocoa-hover)] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" strokeWidth={1.6} />
            Save Studio Profile
          </button>
        </div>
      </form>
    </div>
  );
}
