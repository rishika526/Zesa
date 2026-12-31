'use client';

import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, Plus, Send, Trash2 } from 'lucide-react';
import { Proposal, ProposalDeliverable, ProposalMilestone } from '@/types';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import { formatINR, formatShortDate } from '@/modules/tax/formatters';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { StudioEditorialProposal } from '@/templates/proposals/StudioEditorialProposal';

function createBlankProposal(defaultClientId: string): Proposal {
  return {
    id: '',
    clientId: defaultClientId,
    title: 'New Studio Engagement Proposal',
    summary:
      'Bespoke design & engineering sprint tailored to your product roadmap.',
    validUntil: '2027-02-15',
    status: 'Draft',
    deliverables: [
      {
        id: 'del-new-1',
        title: 'Architecture & Visual Direction',
        description: 'System design, wireframes, and interactive prototype.',
        timeline: 'Weeks 1–2',
      },
    ],
    paymentSchedule: [
      {
        id: 'ps-new-1',
        title: 'Kickoff Deposit (50%)',
        percentage: 50,
        amount: 60000,
      },
      {
        id: 'ps-new-2',
        title: 'Final Delivery (50%)',
        percentage: 50,
        amount: 60000,
      },
    ],
    totalAmount: 120000,
    createdAt: new Date().toISOString().slice(0, 10),
  };
}

export function ProposalsView() {
  const searchParams = useSearchParams();
  const proposals = useWorkspaceStore((s) => s.proposals);
  const clients = useWorkspaceStore((s) => s.clients);
  const studio = useWorkspaceStore((s) => s.studio);
  const saveProposal = useWorkspaceStore((s) => s.saveProposal);

  const [editing, setEditing] = useState<Proposal | null>(() =>
    searchParams.get('new') === '1'
      ? createBlankProposal(clients[0]?.id || '')
      : null
  );

  const recalcTotal = (schedule: ProposalMilestone[]) =>
    schedule.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  if (editing) {
    const selectedClient = clients.find((c) => c.id === editing.clientId);

    const updateDeliverable = (
      id: string,
      patch: Partial<ProposalDeliverable>
    ) => {
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              deliverables: prev.deliverables.map((d) =>
                d.id === id ? { ...d, ...patch } : d
              ),
            }
          : null
      );
    };

    const addDeliverable = () => {
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              deliverables: [
                ...prev.deliverables,
                {
                  id: `del-${Date.now()}`,
                  title: 'New Deliverable',
                  description: 'Scope details',
                  timeline: 'Week 3',
                },
              ],
            }
          : null
      );
    };

    const removeDeliverable = (id: string) => {
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              deliverables: prev.deliverables.filter((d) => d.id !== id),
            }
          : null
      );
    };

    const updatePayment = (id: string, patch: Partial<ProposalMilestone>) => {
      setEditing((prev) => {
        if (!prev) return null;
        const nextSchedule = prev.paymentSchedule.map((p) =>
          p.id === id ? { ...p, ...patch } : p
        );
        return {
          ...prev,
          paymentSchedule: nextSchedule,
          totalAmount: recalcTotal(nextSchedule),
        };
      });
    };

    const handleSave = (sendToClient: boolean) => {
      const saved = saveProposal(
        {
          ...editing,
          id: editing.id || undefined,
        },
        sendToClient
      );
      setEditing(saved);
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            Back to Proposals
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSave(false)}
              className="rounded-full border border-[var(--border-stone)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
            >
              Save Draft
            </button>
            <button
              type="button"
              onClick={() => handleSave(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-cocoa)] px-4 py-2 text-xs font-medium text-[#FFFDF9] hover:bg-[var(--accent-cocoa-hover)] cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" strokeWidth={1.5} />
              Save & Send to Client Portal
            </button>
          </div>
        </div>

        {/* Split-Screen Editorial Proposal Studio */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Left Form Panel */}
          <div className="space-y-5 rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-5 xl:col-span-5">
            <h2 className="font-serif-editorial text-2xl text-[var(--ink-primary)]">
              Proposal Composer
            </h2>

            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
                  Proposal Title
                </label>
                <input
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({ ...editing, title: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-terracotta)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
                    Client
                  </label>
                  <select
                    value={editing.clientId}
                    onChange={(e) =>
                      setEditing({ ...editing, clientId: e.target.value })
                    }
                    className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-xs outline-none focus:border-[var(--accent-terracotta)]"
                  >
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} — {c.company}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
                    Valid Until
                  </label>
                  <input
                    type="date"
                    value={editing.validUntil}
                    onChange={(e) =>
                      setEditing({ ...editing, validUntil: e.target.value })
                    }
                    className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-xs outline-none focus:border-[var(--accent-terracotta)]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
                  Executive Summary
                </label>
                <textarea
                  rows={3}
                  value={editing.summary}
                  onChange={(e) =>
                    setEditing({ ...editing, summary: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-xs leading-relaxed outline-none focus:border-[var(--accent-terracotta)]"
                />
              </div>

              {/* Scope Deliverables */}
              <div className="border-t border-[var(--border-stone)] pt-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-semibold uppercase tracking-wider text-[11px] text-[var(--ink-muted)]">
                    Scope Deliverables
                  </span>
                  <button
                    type="button"
                    onClick={addDeliverable}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-terracotta)] hover:underline cursor-pointer"
                  >
                    <Plus className="h-3 w-3" /> Add Row
                  </button>
                </div>

                <div className="space-y-2.5">
                  {editing.deliverables.map((del) => (
                    <div
                      key={del.id}
                      className="space-y-2 rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)]/70 p-3"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          value={del.title}
                          onChange={(e) =>
                            updateDeliverable(del.id, { title: e.target.value })
                          }
                          placeholder="Deliverable title"
                          className="flex-1 rounded-lg border border-[var(--border-stone)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs outline-none"
                        />
                        <input
                          value={del.timeline}
                          onChange={(e) =>
                            updateDeliverable(del.id, {
                              timeline: e.target.value,
                            })
                          }
                          placeholder="Weeks 1–2"
                          className="w-24 rounded-lg border border-[var(--border-stone)] bg-[var(--bg-surface)] px-2 py-1.5 font-mono-tabular text-xs outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => removeDeliverable(del.id)}
                          className="p-1 text-[var(--ink-muted)] hover:text-[#9E4239] cursor-pointer"
                          aria-label="Remove deliverable"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        value={del.description}
                        onChange={(e) =>
                          updateDeliverable(del.id, {
                            description: e.target.value,
                          })
                        }
                        placeholder="Short description"
                        className="w-full rounded-lg border border-[var(--border-stone)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Schedule */}
              <div className="border-t border-[var(--border-stone)] pt-3">
                <span className="mb-2 block font-semibold uppercase tracking-wider text-[11px] text-[var(--ink-muted)]">
                  Payment Milestones (INR)
                </span>
                <div className="space-y-2">
                  {editing.paymentSchedule.map((ps) => (
                    <div
                      key={ps.id}
                      className="grid grid-cols-12 items-center gap-2"
                    >
                      <input
                        value={ps.title}
                        onChange={(e) =>
                          updatePayment(ps.id, { title: e.target.value })
                        }
                        className="col-span-6 rounded-lg border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs outline-none"
                      />
                      <input
                        type="number"
                        value={ps.percentage}
                        onChange={(e) =>
                          updatePayment(ps.id, {
                            percentage: Number(e.target.value) || 0,
                          })
                        }
                        className="col-span-2 rounded-lg border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-2 py-1.5 text-right font-mono-tabular text-xs outline-none"
                      />
                      <input
                        type="number"
                        value={ps.amount}
                        onChange={(e) =>
                          updatePayment(ps.id, {
                            amount: Number(e.target.value) || 0,
                          })
                        }
                        className="col-span-4 rounded-lg border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-right font-mono-tabular text-xs outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Live Editorial Preview */}
          <div className="xl:col-span-7">
            <StudioEditorialProposal
              proposal={editing}
              studio={studio}
              client={selectedClient}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif-editorial text-4xl text-[var(--ink-primary)]">
            Proposals
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Compose editorial proposals and send them straight to your client’s portal for e-signing.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setEditing(createBlankProposal(clients[0]?.id || ''))
          }
          className="inline-flex items-center gap-1.5 self-start rounded-full bg-[var(--accent-cocoa)] px-4 py-2 text-xs font-medium text-[#FFFDF9] hover:bg-[var(--accent-cocoa-hover)] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
          New Proposal
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {proposals.map((prop) => {
          const client = clients.find((c) => c.id === prop.clientId);
          return (
            <button
              key={prop.id}
              type="button"
              onClick={() => setEditing(prop)}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4C2B0] cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--accent-terracotta)]">
                    {client?.company}
                  </span>
                  <StatusBadge status={prop.status} />
                </div>
                <h2 className="font-serif-editorial mt-2 text-2xl text-[var(--ink-primary)]">
                  {prop.title}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-xs text-[var(--ink-secondary)]">
                  {prop.summary}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--border-stone)] pt-4 text-xs">
                <span className="text-[var(--ink-muted)]">
                  Valid until{' '}
                  <span className="font-mono-tabular text-[var(--ink-secondary)]">
                    {formatShortDate(prop.validUntil)}
                  </span>
                </span>
                <span className="font-mono-tabular text-base font-semibold text-[var(--ink-primary)]">
                  {formatINR(prop.totalAmount)}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
