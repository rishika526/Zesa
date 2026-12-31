'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, Plus, Printer, Send, Trash2 } from 'lucide-react';
import { Invoice, InvoiceLineItem } from '@/types';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import {
  calculateInvoiceGst,
  COMMON_SAC_CODES,
  INDIAN_STATES,
} from '@/modules/tax/gst';
import { formatINR, formatShortDate } from '@/modules/tax/formatters';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { EditorialCreamInvoice } from '@/templates/invoices/EditorialCreamInvoice';

export function InvoicesView() {
  const searchParams = useSearchParams();
  const invoices = useWorkspaceStore((s) => s.invoices);
  const clients = useWorkspaceStore((s) => s.clients);
  const studio = useWorkspaceStore((s) => s.studio);
  const invoicePrefill = useWorkspaceStore((s) => s.invoicePrefill);
  const setInvoicePrefill = useWorkspaceStore((s) => s.setInvoicePrefill);
  const issueInvoice = useWorkspaceStore((s) => s.issueInvoice);

  const createNewInvoice = (prefill?: typeof invoicePrefill): Invoice => {
    const targetClient =
      clients.find((c) => c.id === prefill?.clientId) || clients[0];
    const nextNum = `ZYS-2026-0${15 + invoices.length}`;
    return {
      id: '',
      invoiceNumber: nextNum,
      clientId: targetClient?.id || '',
      projectId: prefill?.projectId,
      milestoneId: prefill?.milestoneId,
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      status: 'Pending',
      freelancerState: studio.state,
      clientState: targetClient?.state || 'Karnataka',
      isExport: targetClient?.isExport || false,
      lineItems: [
        {
          id: `li-new`,
          description:
            prefill?.description || 'Product Design & Frontend Engineering Sprint',
          sacCode: '998314',
          quantity: 1,
          rate: prefill?.amount || 75000,
        },
      ],
      tdsApplicable: false,
      tdsRate: 10,
      upiId: studio.upiId,
      notes: 'Thank you for your business. Payment via UPI or NEFT.',
    };
  };

  const [editing, setEditing] = useState<Invoice | null>(() =>
    searchParams.get('new') === '1' ? createNewInvoice(invoicePrefill) : null
  );

  useEffect(() => {
    if (invoicePrefill) setInvoicePrefill(null);
  }, [invoicePrefill, setInvoicePrefill]);

  const summary = useMemo(() => {
    let collected = 0;
    let awaiting = 0;
    let overdue = 0;
    invoices.forEach((inv) => {
      const gst = calculateInvoiceGst({
        lineItems: inv.lineItems,
        freelancerState: inv.freelancerState,
        clientState: inv.clientState,
        isExport: inv.isExport,
        tdsApplicable: inv.tdsApplicable,
        tdsRate: inv.tdsRate,
      });
      if (inv.status === 'Paid') collected += gst.grandTotal;
      else if (inv.status === 'Overdue') overdue += gst.grandTotal;
      else if (inv.status === 'Pending') awaiting += gst.grandTotal;
    });
    return { collected, awaiting, overdue };
  }, [invoices]);

  if (editing) {
    const selectedClient = clients.find((c) => c.id === editing.clientId);

    const handleClientChange = (clientId: string) => {
      const client = clients.find((c) => c.id === clientId);
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              clientId,
              clientState: client?.state || prev.clientState,
              isExport: client?.isExport || false,
            }
          : null
      );
    };

    const updateLineItem = (id: string, patch: Partial<InvoiceLineItem>) => {
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              lineItems: prev.lineItems.map((li) =>
                li.id === id ? { ...li, ...patch } : li
              ),
            }
          : null
      );
    };

    const addLineItem = () => {
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              lineItems: [
                ...prev.lineItems,
                {
                  id: `li-${Date.now()}`,
                  description: 'Additional Consulting Scope',
                  sacCode: '998314',
                  quantity: 1,
                  rate: 25000,
                },
              ],
            }
          : null
      );
    };

    const removeLineItem = (id: string) => {
      setEditing((prev) =>
        prev && prev.lineItems.length > 1
          ? {
              ...prev,
              lineItems: prev.lineItems.filter((li) => li.id !== id),
            }
          : prev
      );
    };

    const handleSaveAndIssue = () => {
      const saved = issueInvoice({
        ...editing,
        id: editing.id || undefined,
        status: editing.status === 'Paid' ? 'Paid' : 'Pending',
      });
      setEditing(saved);
    };

    return (
      <div className="space-y-5">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            Back to Invoices
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-stone)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" strokeWidth={1.5} />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={handleSaveAndIssue}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-cocoa)] px-4 py-2 text-xs font-medium text-[#FFFDF9] hover:bg-[var(--accent-cocoa-hover)] cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" strokeWidth={1.5} />
              Save & Issue Invoice
            </button>
          </div>
        </div>

        {/* Split-Screen GST & UPI Invoice Studio */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Left Form Panel */}
          <div className="no-print space-y-4 rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-5 xl:col-span-5">
            <h2 className="font-serif-editorial text-2xl text-[var(--ink-primary)]">
              GST & UPI Invoice Studio
            </h2>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
                    Client
                  </label>
                  <select
                    value={editing.clientId}
                    onChange={(e) => handleClientChange(e.target.value)}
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
                    Invoice Number
                  </label>
                  <input
                    value={editing.invoiceNumber}
                    onChange={(e) =>
                      setEditing({ ...editing, invoiceNumber: e.target.value })
                    }
                    className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-xs outline-none focus:border-[var(--accent-terracotta)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
                    Issue Date
                  </label>
                  <input
                    type="date"
                    value={editing.issueDate}
                    onChange={(e) =>
                      setEditing({ ...editing, issueDate: e.target.value })
                    }
                    className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={editing.dueDate}
                    onChange={(e) =>
                      setEditing({ ...editing, dueDate: e.target.value })
                    }
                    className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-xs outline-none"
                  />
                </div>
              </div>

              {/* State & GST Auto-Split Controls */}
              <div className="rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)]/70 p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold uppercase tracking-wider text-[10px] text-[var(--ink-muted)]">
                    GST Tax Jurisdiction
                  </span>
                  <label className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--ink-primary)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.isExport}
                      onChange={(e) =>
                        setEditing({ ...editing, isExport: e.target.checked })
                      }
                      className="accent-[var(--accent-cocoa)]"
                    />
                    Export (0% LUT)
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] text-[var(--ink-secondary)]">
                      Freelancer State
                    </label>
                    <select
                      value={editing.freelancerState}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          freelancerState: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-[var(--border-stone)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs outline-none"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-[var(--ink-secondary)]">
                      Client State
                    </label>
                    {editing.isExport ? (
                      <input
                        value={editing.clientState}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            clientState: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-[var(--border-stone)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs outline-none"
                      />
                    ) : (
                      <select
                        value={editing.clientState}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            clientState: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-[var(--border-stone)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs outline-none"
                      >
                        {INDIAN_STATES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              </div>

              {/* Line Items */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold uppercase tracking-wider text-[11px] text-[var(--ink-muted)]">
                    Line Items
                  </span>
                  <button
                    type="button"
                    onClick={addLineItem}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-terracotta)] hover:underline cursor-pointer"
                  >
                    <Plus className="h-3 w-3" /> Add Item
                  </button>
                </div>

                {editing.lineItems.map((li) => (
                  <div
                    key={li.id}
                    className="space-y-2 rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)]/70 p-3"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        value={li.description}
                        onChange={(e) =>
                          updateLineItem(li.id, { description: e.target.value })
                        }
                        placeholder="Service description"
                        className="flex-1 rounded-lg border border-[var(--border-stone)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeLineItem(li.id)}
                        className="p-1 text-[var(--ink-muted)] hover:text-[#9E4239] cursor-pointer"
                        aria-label="Remove line item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <select
                        value={li.sacCode}
                        onChange={(e) =>
                          updateLineItem(li.id, { sacCode: e.target.value })
                        }
                        className="rounded-lg border border-[var(--border-stone)] bg-[var(--bg-surface)] px-2 py-1.5 font-mono-tabular text-xs outline-none"
                      >
                        {COMMON_SAC_CODES.map((sac) => (
                          <option key={sac.code} value={sac.code}>
                            SAC {sac.code}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={1}
                        value={li.quantity}
                        onChange={(e) =>
                          updateLineItem(li.id, {
                            quantity: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        placeholder="Qty"
                        className="rounded-lg border border-[var(--border-stone)] bg-[var(--bg-surface)] px-2 py-1.5 text-right font-mono-tabular text-xs outline-none"
                      />
                      <input
                        type="number"
                        min={0}
                        value={li.rate}
                        onChange={(e) =>
                          updateLineItem(li.id, {
                            rate: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        placeholder="Rate ₹"
                        className="rounded-lg border border-[var(--border-stone)] bg-[var(--bg-surface)] px-2 py-1.5 text-right font-mono-tabular text-xs outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* TDS & UPI */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex items-center gap-2 rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)]/70 px-3 py-2.5 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.tdsApplicable}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        tdsApplicable: e.target.checked,
                        tdsRate: e.target.checked ? 10 : 0,
                      })
                    }
                    className="accent-[var(--accent-cocoa)]"
                  />
                  TDS 10% u/s 194J
                </label>

                <input
                  value={editing.upiId}
                  onChange={(e) =>
                    setEditing({ ...editing, upiId: e.target.value })
                  }
                  placeholder="UPI ID (e.g. aarav.studio@okhdfcbank)"
                  className="rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-xs outline-none"
                />
              </div>
            </div>
          </div>

          {/* Right Live A4 Invoice Preview */}
          <div className="xl:col-span-7">
            <EditorialCreamInvoice
              invoice={editing}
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
            Invoices & UPI
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Automatic CGST/SGST vs. IGST calculation with live scannable UPI QR codes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditing(createNewInvoice())}
          className="inline-flex items-center gap-1.5 self-start rounded-full bg-[var(--accent-cocoa)] px-4 py-2 text-xs font-medium text-[#FFFDF9] hover:bg-[var(--accent-cocoa-hover)] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
          Create GST Invoice
        </button>
      </div>

      {/* Summary Metrics Bar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--ink-secondary)]">Collected</p>
          <p className="font-mono-tabular mt-1.5 text-2xl font-semibold text-[#2E5A44]">
            {formatINR(summary.collected)}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--ink-secondary)]">
            Awaiting Payment
          </p>
          <p className="font-mono-tabular mt-1.5 text-2xl font-semibold text-[#9A552E]">
            {formatINR(summary.awaiting)}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--ink-secondary)]">Overdue</p>
          <p className="font-mono-tabular mt-1.5 text-2xl font-semibold text-[#9E4239]">
            {formatINR(summary.overdue)}
          </p>
        </div>
      </div>

      {/* Invoice List */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)]">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--border-stone)] bg-[var(--bg-sidebar)]/50 text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="px-5 py-3 font-medium">Invoice</th>
                <th className="px-5 py-3 font-medium">Client</th>
                <th className="px-5 py-3 font-medium">Tax Type</th>
                <th className="px-5 py-3 font-medium">Due Date</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-stone)] text-xs">
              {invoices.map((inv) => {
                const client = clients.find((c) => c.id === inv.clientId);
                const gst = calculateInvoiceGst({
                  lineItems: inv.lineItems,
                  freelancerState: inv.freelancerState,
                  clientState: inv.clientState,
                  isExport: inv.isExport,
                  tdsApplicable: inv.tdsApplicable,
                  tdsRate: inv.tdsRate,
                });

                return (
                  <tr
                    key={inv.id}
                    onClick={() => setEditing(inv)}
                    className="transition-colors hover:bg-[var(--bg-canvas)]/70 cursor-pointer"
                  >
                    <td className="px-5 py-4 font-mono-tabular font-semibold text-[var(--ink-primary)]">
                      {inv.invoiceNumber}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-[var(--ink-primary)]">
                        {client?.company}
                      </p>
                      <p className="text-[11px] text-[var(--ink-secondary)]">
                        {client?.name}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-[var(--ink-secondary)]">
                      {gst.taxLabel}
                    </td>
                    <td className="px-5 py-4 font-mono-tabular text-[var(--ink-secondary)]">
                      {formatShortDate(inv.dueDate)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={inv.status} />
                    </td>
                    <td className="px-5 py-4 text-right font-mono-tabular text-sm font-semibold text-[var(--ink-primary)]">
                      {formatINR(gst.grandTotal)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
