'use client';

import React, { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  FileSignature,
  Printer,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import { calculateInvoiceGst } from '@/modules/tax/gst';
import { formatINR, formatShortDate } from '@/modules/tax/formatters';
import { buildUpiPaymentUri } from '@/modules/tax/upi';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { StudioEditorialProposal } from '@/templates/proposals/StudioEditorialProposal';
import { EditorialCreamInvoice } from '@/templates/invoices/EditorialCreamInvoice';

type ClientTab = 'deliverables' | 'proposals' | 'invoices';

export function ClientPortalView() {
  const studio = useWorkspaceStore((s) => s.studio);
  const clients = useWorkspaceStore((s) => s.clients);
  const activeClientId = useWorkspaceStore((s) => s.activeClientId);
  const projects = useWorkspaceStore((s) => s.projects);
  const milestones = useWorkspaceStore((s) => s.milestones);
  const proposals = useWorkspaceStore((s) => s.proposals);
  const invoices = useWorkspaceStore((s) => s.invoices);

  const approveMilestone = useWorkspaceStore((s) => s.approveMilestone);
  const requestMilestoneRevision = useWorkspaceStore(
    (s) => s.requestMilestoneRevision
  );
  const acceptProposal = useWorkspaceStore((s) => s.acceptProposal);
  const simulateUpiPayment = useWorkspaceStore((s) => s.simulateUpiPayment);
  const addToast = useWorkspaceStore((s) => s.addToast);

  const [activeTab, setActiveTab] = useState<ClientTab>('deliverables');
  const [revisionOpenId, setRevisionOpenId] = useState<string | null>(null);
  const [revisionText, setRevisionText] = useState('');
  const [signatureInputs, setSignatureInputs] = useState<
    Record<string, string>
  >({});
  const [printInvoiceId, setPrintInvoiceId] = useState<string | null>(null);

  const client = useMemo(
    () => clients.find((c) => c.id === activeClientId) || clients[0],
    [clients, activeClientId]
  );

  const clientProjects = useMemo(
    () => projects.filter((p) => p.clientId === client?.id),
    [projects, client]
  );

  const clientMilestones = useMemo(
    () => milestones.filter((m) => m.clientId === client?.id),
    [milestones, client]
  );

  const clientProposals = useMemo(
    () =>
      proposals.filter(
        (p) => p.clientId === client?.id && p.status !== 'Draft'
      ),
    [proposals, client]
  );

  const clientInvoices = useMemo(
    () =>
      invoices.filter(
        (i) => i.clientId === client?.id && i.status !== 'Draft'
      ),
    [invoices, client]
  );

  const summary = useMemo(() => {
    const totalMilestones = clientMilestones.length;
    const completedMilestones = clientMilestones.filter(
      (m) => m.status === 'Approved' || m.status === 'Billed'
    ).length;
    const progressPct = totalMilestones
      ? Math.round((completedMilestones / totalMilestones) * 100)
      : 0;

    const pendingApprovals =
      clientMilestones.filter((m) => m.status === 'In Review').length +
      clientProposals.filter((p) => p.status === 'Sent').length;

    const balanceDue = clientInvoices
      .filter((i) => i.status === 'Pending' || i.status === 'Overdue')
      .reduce((sum, inv) => {
        const gst = calculateInvoiceGst({
          lineItems: inv.lineItems,
          freelancerState: inv.freelancerState,
          clientState: inv.clientState,
          isExport: inv.isExport,
          tdsApplicable: inv.tdsApplicable,
          tdsRate: inv.tdsRate,
        });
        return sum + gst.netPayableAfterTds;
      }, 0);

    return { progressPct, pendingApprovals, balanceDue };
  }, [clientMilestones, clientProposals, clientInvoices]);

  if (!client) return null;

  const firstName = client.name.split(' ')[0];

  const handleCopyUpiId = async (upiId: string) => {
    try {
      await navigator.clipboard.writeText(upiId);
    } catch {
      // Clipboard fallback
    }
    addToast({
      title: `Copied UPI ID: ${upiId}`,
      variant: 'success',
    });
  };

  const handlePrintInvoice = (invoiceId: string) => {
    setPrintInvoiceId(invoiceId);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const printableInvoice = clientInvoices.find((i) => i.id === printInvoiceId);

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6">
      {/* Hidden print-only sheet when printing a specific invoice */}
      {printableInvoice && (
        <div className="hidden print:block">
          <EditorialCreamInvoice
            invoice={printableInvoice}
            studio={studio}
            client={client}
          />
        </div>
      )}

      <div className="no-print space-y-8">
        {/* Studio Header + Portal Hero */}
        <header className="rounded-3xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-stone)] pb-5">
            <div>
              <p className="font-mono-tabular text-[10px] uppercase tracking-[0.22em] text-[var(--accent-terracotta)]">
                Client Workspace • {studio.studioName}
              </p>
              <h1 className="font-serif-editorial mt-1.5 text-3xl text-[var(--ink-primary)] sm:text-4xl">
                Welcome back, {firstName} — {client.company}
              </h1>
            </div>

            {clientProjects[0] && (
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3.5 py-1.5 text-xs">
                <span className="h-2 w-2 rounded-full bg-[#2E5A44]" />
                <span className="font-medium text-[var(--ink-primary)]">
                  {clientProjects[0].title}
                </span>
              </div>
            )}
          </div>

          {/* 3 Clean Summary Cards */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-canvas)]/70 p-4">
              <p className="text-xs text-[var(--ink-secondary)]">
                Project Progress
              </p>
              <p className="font-mono-tabular mt-1.5 text-2xl font-semibold text-[var(--ink-primary)]">
                {summary.progressPct}%
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-canvas)]/70 p-4">
              <p className="text-xs text-[var(--ink-secondary)]">
                Pending Approvals
              </p>
              <p className="font-mono-tabular mt-1.5 text-2xl font-semibold text-[#9A552E]">
                {summary.pendingApprovals}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-canvas)]/70 p-4">
              <p className="text-xs text-[var(--ink-secondary)]">Balance Due</p>
              <p className="font-mono-tabular mt-1.5 text-2xl font-semibold text-[var(--ink-primary)]">
                {formatINR(summary.balanceDue)}
              </p>
            </div>
          </div>
        </header>

        {/* 3 Seamless Client Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-stone)] pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('deliverables')}
            className={`rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'deliverables'
                ? 'bg-[var(--accent-cocoa)] text-[#FFFDF9]'
                : 'border border-[var(--border-stone)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            Deliverables & Milestones ({clientMilestones.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('proposals')}
            className={`rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'proposals'
                ? 'bg-[var(--accent-cocoa)] text-[#FFFDF9]'
                : 'border border-[var(--border-stone)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            Proposals ({clientProposals.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('invoices')}
            className={`rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'invoices'
                ? 'bg-[var(--accent-cocoa)] text-[#FFFDF9]'
                : 'border border-[var(--border-stone)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            Invoices & Pay via UPI ({clientInvoices.length})
          </button>
        </div>

        {/* Tab 1: Deliverables & Milestones */}
        {activeTab === 'deliverables' && (
          <div className="space-y-4">
            {clientMilestones.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-10 text-center text-xs text-[var(--ink-muted)]">
                No milestones published for {client.company} yet.
              </div>
            ) : (
              clientMilestones.map((ms) => (
                <div
                  key={ms.id}
                  className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                          {ms.title}
                        </h3>
                        <StatusBadge status={ms.status} />
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                        {ms.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[var(--ink-muted)]">
                        <span>
                          Target Date:{' '}
                          <span className="font-mono-tabular text-[var(--ink-primary)]">
                            {formatShortDate(ms.dueDate)}
                          </span>
                        </span>
                        <span>
                          Milestone Value:{' '}
                          <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                            {formatINR(ms.amount)}
                          </span>
                        </span>
                        {ms.deliverableUrl && (
                          <a
                            href={ms.deliverableUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-[var(--accent-terracotta)] hover:underline"
                          >
                            View Deliverable
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>

                    {ms.status === 'In Review' && (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => approveMilestone(ms.id)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#2E5A44] px-4 py-2 text-xs font-medium text-[#FFFDF9] hover:opacity-90 cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve Milestone
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRevisionOpenId(
                              revisionOpenId === ms.id ? null : ms.id
                            );
                            setRevisionText('');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Request Revision
                        </button>
                      </div>
                    )}
                  </div>

                  {revisionOpenId === ms.id && (
                    <div className="mt-4 space-y-2.5 rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] p-4">
                      <label className="block text-xs font-medium text-[var(--ink-primary)]">
                        Share revision notes for {studio.freelancerName}
                      </label>
                      <textarea
                        rows={2}
                        value={revisionText}
                        onChange={(e) => setRevisionText(e.target.value)}
                        placeholder="e.g. Please adjust mobile spacing on step 2..."
                        className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-surface)] px-3 py-2 text-xs outline-none focus:border-[var(--accent-terracotta)]"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setRevisionOpenId(null)}
                          className="rounded-full px-3 py-1.5 text-xs text-[var(--ink-secondary)] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!revisionText.trim()) return;
                            requestMilestoneRevision(
                              ms.id,
                              revisionText.trim()
                            );
                            setRevisionOpenId(null);
                            setRevisionText('');
                          }}
                          className="rounded-full bg-[var(--accent-cocoa)] px-4 py-1.5 text-xs font-medium text-[#FFFDF9] cursor-pointer"
                        >
                          Send Revision Note
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Proposals */}
        {activeTab === 'proposals' && (
          <div className="space-y-6">
            {clientProposals.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-10 text-center text-xs text-[var(--ink-muted)]">
                No proposals shared with {client.company} yet.
              </div>
            ) : (
              clientProposals.map((prop) => {
                const sigValue =
                  signatureInputs[prop.id] ?? client.name;
                return (
                  <div key={prop.id} className="space-y-4">
                    <StudioEditorialProposal
                      proposal={prop}
                      studio={studio}
                      client={client}
                    />

                    {prop.status === 'Sent' && (
                      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-accent-soft)]/50 p-5 sm:flex-row sm:items-center">
                        <div>
                          <p className="flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-primary)]">
                            <FileSignature className="h-4 w-4 text-[var(--accent-terracotta)]" />
                            Accept & E-Sign Proposal
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                            Type your full name below to sign and kick off this engagement.
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <input
                            value={sigValue}
                            onChange={(e) =>
                              setSignatureInputs({
                                ...signatureInputs,
                                [prop.id]: e.target.value,
                              })
                            }
                            placeholder="Your full name"
                            className="rounded-xl border border-[var(--border-stone)] bg-[var(--bg-surface)] px-3.5 py-2 font-serif-editorial text-lg italic outline-none focus:border-[var(--accent-terracotta)]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!sigValue.trim()) return;
                              acceptProposal(prop.id, sigValue.trim());
                            }}
                            className="rounded-full bg-[var(--accent-cocoa)] px-5 py-2.5 text-xs font-medium text-[#FFFDF9] hover:bg-[var(--accent-cocoa-hover)] cursor-pointer"
                          >
                            Accept & Sign Proposal
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 3: Invoices & Pay via UPI */}
        {activeTab === 'invoices' && (
          <div className="space-y-6">
            {clientInvoices.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-10 text-center text-xs text-[var(--ink-muted)]">
                No invoices issued to {client.company} yet.
              </div>
            ) : (
              clientInvoices.map((inv) => {
                const gst = calculateInvoiceGst({
                  lineItems: inv.lineItems,
                  freelancerState: inv.freelancerState,
                  clientState: inv.clientState,
                  isExport: inv.isExport,
                  tdsApplicable: inv.tdsApplicable,
                  tdsRate: inv.tdsRate,
                });

                const upiUri = buildUpiPaymentUri({
                  upiId: inv.upiId || studio.upiId,
                  payeeName: studio.studioName,
                  amount: gst.netPayableAfterTds,
                  invoiceNumber: inv.invoiceNumber,
                });

                return (
                  <div
                    key={inv.id}
                    className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-6"
                  >
                    <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-stone)] pb-5 sm:flex-row sm:items-center">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono-tabular text-base font-semibold text-[var(--ink-primary)]">
                            {inv.invoiceNumber}
                          </span>
                          <StatusBadge status={inv.status} />
                        </div>
                        <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                          Issued {formatShortDate(inv.issueDate)} • Due{' '}
                          {formatShortDate(inv.dueDate)} • {gst.taxLabel}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="text-right">
                          <p className="text-[11px] text-[var(--ink-muted)]">
                            Amount Payable
                          </p>
                          <p className="font-mono-tabular text-xl font-semibold text-[var(--ink-primary)]">
                            {formatINR(gst.netPayableAfterTds)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handlePrintInvoice(inv.id)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                        >
                          <Printer className="h-3.5 w-3.5" strokeWidth={1.5} />
                          Download / Print
                        </button>
                      </div>
                    </div>

                    {/* Itemized Summary */}
                    <div className="mt-4 space-y-1.5 text-xs">
                      {inv.lineItems.map((li) => (
                        <div
                          key={li.id}
                          className="flex justify-between text-[var(--ink-secondary)]"
                        >
                          <span>
                            {li.description} (SAC {li.sacCode})
                          </span>
                          <span className="font-mono-tabular text-[var(--ink-primary)]">
                            {formatINR(li.quantity * li.rate)}
                          </span>
                        </div>
                      ))}
                      <div className="flex justify-between border-t border-[var(--border-stone)]/70 pt-2 text-[var(--ink-secondary)]">
                        <span>GST ({gst.taxLabel})</span>
                        <span className="font-mono-tabular text-[var(--ink-primary)]">
                          {formatINR(gst.totalTax)}
                        </span>
                      </div>
                    </div>

                    {/* Pay via UPI Card or Paid Receipt */}
                    {inv.status === 'Paid' ? (
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C6DEC9] bg-[#E6EFE9]/70 p-4 text-xs text-[#2E5A44]">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>
                            <strong>Payment Settled</strong> •{' '}
                            {formatShortDate(inv.paidAt || '')}
                          </span>
                        </div>
                        {inv.paymentReference && (
                          <span className="font-mono-tabular">
                            Ref: {inv.paymentReference}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="mt-5 flex flex-col justify-between gap-5 rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] p-5 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-4">
                          <div className="shrink-0 rounded-xl border border-[var(--border-stone)] bg-[#FFFDF9] p-2">
                            <QRCodeSVG
                              value={upiUri}
                              size={92}
                              bgColor="#FFFDF9"
                              fgColor="#1F1A17"
                              level="M"
                            />
                          </div>
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-terracotta)]">
                              Pay via UPI
                            </p>
                            <p className="mt-0.5 font-mono-tabular text-sm font-medium text-[var(--ink-primary)]">
                              {inv.upiId || studio.upiId}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyUpiId(inv.upiId || studio.upiId)
                              }
                              className="mt-2 inline-flex items-center gap-1 rounded-full border border-[var(--border-stone)] bg-[var(--bg-surface)] px-3 py-1 text-[11px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                            >
                              <Copy className="h-3 w-3" />
                              Copy UPI ID
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => simulateUpiPayment(inv.id)}
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent-cocoa)] px-5 py-2.5 text-xs font-medium text-[#FFFDF9] hover:bg-[var(--accent-cocoa-hover)] cursor-pointer"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Simulate UPI Payment Complete
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        <footer className="border-t border-[var(--border-stone)] pt-6 text-center text-xs text-[var(--ink-muted)]">
          Powered by{' '}
          <span className="font-serif-editorial text-base text-[var(--ink-primary)]">
            Zysa
          </span>{' '}
          • Calm Business OS for Independent Studios
        </footer>
      </div>
    </div>
  );
}
