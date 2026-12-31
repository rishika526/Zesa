'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  CheckCircle2,
  Copy,
  FileText,
  Plus,
  Send,
  Sparkles,
} from 'lucide-react';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import { calculateInvoiceGst } from '@/modules/tax/gst';
import {
  formatINR,
  formatRelativeTime,
  formatShortDate,
} from '@/modules/tax/formatters';
import { buildUpiPaymentUri } from '@/modules/tax/upi';
import { StatusBadge } from '@/components/shared/StatusBadge';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function OverviewView() {
  const studio = useWorkspaceStore((s) => s.studio);
  const clients = useWorkspaceStore((s) => s.clients);
  const projects = useWorkspaceStore((s) => s.projects);
  const milestones = useWorkspaceStore((s) => s.milestones);
  const invoices = useWorkspaceStore((s) => s.invoices);
  const activities = useWorkspaceStore((s) => s.activities);
  const revenueHistory = useWorkspaceStore((s) => s.revenueHistory);
  const submitMilestoneForReview = useWorkspaceStore(
    (s) => s.submitMilestoneForReview
  );
  const addToast = useWorkspaceStore((s) => s.addToast);

  const metrics = useMemo(() => {
    let collectedThisMonth = 0;
    let pendingPayouts = 0;
    let gstCollected = 0;

    invoices.forEach((inv) => {
      const gst = calculateInvoiceGst({
        lineItems: inv.lineItems,
        freelancerState: inv.freelancerState,
        clientState: inv.clientState,
        isExport: inv.isExport,
        tdsApplicable: inv.tdsApplicable,
        tdsRate: inv.tdsRate,
      });

      if (inv.status === 'Paid') {
        collectedThisMonth += gst.grandTotal;
        gstCollected += gst.totalTax;
      } else if (inv.status === 'Pending' || inv.status === 'Overdue') {
        pendingPayouts += gst.grandTotal;
      }
    });

    const activeEngagements = projects.filter((p) => p.status === 'Active').length;
    return {
      collectedThisMonth,
      pendingPayouts,
      activeEngagements,
      gstCollected,
    };
  }, [invoices, projects]);

  const actionableMilestones = useMemo(
    () =>
      milestones
        .filter((m) => m.status !== 'Billed')
        .slice(0, 5),
    [milestones]
  );

  const recentInvoices = useMemo(() => invoices.slice(0, 4), [invoices]);

  const handleCopyUpi = async (invoiceId: string) => {
    const inv = invoices.find((i) => i.id === invoiceId);
    if (!inv) return;
    const gst = calculateInvoiceGst({
      lineItems: inv.lineItems,
      freelancerState: inv.freelancerState,
      clientState: inv.clientState,
      isExport: inv.isExport,
      tdsApplicable: inv.tdsApplicable,
      tdsRate: inv.tdsRate,
    });
    const link = buildUpiPaymentUri({
      upiId: inv.upiId || studio.upiId,
      payeeName: studio.studioName,
      amount: gst.netPayableAfterTds,
      invoiceNumber: inv.invoiceNumber,
    });
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      // Clipboard may be restricted in headless contexts
    }
    addToast({
      title: `Copied UPI link for ${inv.invoiceNumber}`,
      description: `${formatINR(gst.netPayableAfterTds)} • ${inv.upiId || studio.upiId}`,
      variant: 'success',
    });
  };

  const [greeting, setGreeting] = useState('Good afternoon');
  const [todayLabel, setTodayLabel] = useState('');
  const [nowMs, setNowMs] = useState<number | undefined>(undefined);

  useEffect(() => {
    const timer = setTimeout(() => {
      setGreeting(getGreeting());
      setNowMs(Date.now());
      setTodayLabel(
        new Date().toLocaleDateString('en-IN', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      );
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const firstName = studio.freelancerName.split(' ')[0] || 'Aarav';

  return (
    <div className="space-y-8">
      {/* Editorial Greeting Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-tabular text-xs uppercase tracking-wider text-[var(--ink-muted)] min-h-4">
            {todayLabel || 'Studio Overview'}
          </p>
          <h1 className="font-serif-editorial mt-1 text-4xl text-[var(--ink-primary)] sm:text-5xl">
            {greeting}, {firstName}
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Proposals, milestones, and GST/UPI payouts in one calm workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/proposals?new=1"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-stone)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-hover)]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
            New Proposal
          </Link>
          <Link
            href="/invoices?new=1"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-cocoa)] px-4 py-2 text-xs font-medium text-[#FFFDF9] transition-colors hover:bg-[var(--accent-cocoa-hover)]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
            Create Invoice
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-5 transition-transform duration-200 hover:-translate-y-0.5">
          <p className="text-xs font-medium text-[var(--ink-secondary)]">
            Collected Total
          </p>
          <p className="font-mono-tabular mt-2.5 text-2xl font-semibold text-[var(--ink-primary)]">
            {formatINR(metrics.collectedThisMonth)}
          </p>
          <p className="mt-1.5 text-[11px] text-[#2E5A44]">
            Settled across UPI & Export SWIFT
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-5 transition-transform duration-200 hover:-translate-y-0.5">
          <p className="text-xs font-medium text-[var(--ink-secondary)]">
            Pending Payouts
          </p>
          <p className="font-mono-tabular mt-2.5 text-2xl font-semibold text-[var(--ink-primary)]">
            {formatINR(metrics.pendingPayouts)}
          </p>
          <p className="mt-1.5 text-[11px] text-[#9A552E]">
            Awaiting client settlement
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-5 transition-transform duration-200 hover:-translate-y-0.5">
          <p className="text-xs font-medium text-[var(--ink-secondary)]">
            Active Engagements
          </p>
          <p className="font-mono-tabular mt-2.5 text-2xl font-semibold text-[var(--ink-primary)]">
            {metrics.activeEngagements}
          </p>
          <p className="mt-1.5 text-[11px] text-[var(--ink-muted)]">
            Across {clients.length} studio clients
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-5 transition-transform duration-200 hover:-translate-y-0.5">
          <p className="text-xs font-medium text-[var(--ink-secondary)]">
            GST Collected (FY 26–27)
          </p>
          <p className="font-mono-tabular mt-2.5 text-2xl font-semibold text-[var(--ink-primary)]">
            {formatINR(metrics.gstCollected)}
          </p>
          <p className="mt-1.5 text-[11px] text-[var(--ink-muted)]">
            CGST/SGST & IGST reconciled
          </p>
        </div>
      </div>

      {/* Revenue Chart */}
      <section className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif-editorial text-2xl text-[var(--ink-primary)]">
              6-Month Cashflow & GST
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              Monthly collections in INR alongside GST component
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-[var(--ink-secondary)]">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#2E241F]" />
              Collected
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#B8735B]" />
              GST
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={revenueHistory}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5D8CB"
              />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6F6258', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#9C8E82', fontSize: 11 }}
                tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
              />
              <Tooltip
                cursor={{ fill: '#F3EAE0', opacity: 0.6 }}
                contentStyle={{
                  backgroundColor: '#FFFDF9',
                  borderColor: '#E5D8CB',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: '#1F1A17',
                }}
                formatter={(value) => formatINR(Number(value ?? 0))}
              />
              <Bar
                dataKey="collected"
                name="Collected"
                fill="#2E241F"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              />
              <Bar
                dataKey="gst"
                name="GST"
                fill="#B8735B"
                radius={[6, 6, 0, 0]}
                maxBarSize={24}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Split Section: Milestones & Recent Invoices */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Milestones Due & In Review */}
        <section className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-serif-editorial text-2xl text-[var(--ink-primary)]">
                Milestones Due & In Review
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Submit deliverables directly to Client Portal
              </p>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-terracotta)] hover:underline"
            >
              All projects <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[var(--border-stone)]">
            {actionableMilestones.map((ms) => {
              const client = clients.find((c) => c.id === ms.clientId);
              return (
                <div
                  key={ms.id}
                  className="flex flex-col justify-between gap-3 py-3.5 first:pt-1 last:pb-1 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium text-[var(--ink-primary)]">
                        {ms.title}
                      </p>
                      <StatusBadge status={ms.status} />
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                      {client?.company} • Due {formatShortDate(ms.dueDate)} •{' '}
                      <span className="font-mono-tabular font-medium text-[var(--ink-primary)]">
                        {formatINR(ms.amount)}
                      </span>
                    </p>
                  </div>

                  {ms.status === 'In Progress' ||
                  ms.status === 'Revision Requested' ? (
                    <button
                      type="button"
                      onClick={() => submitMilestoneForReview(ms.id)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      <Send className="h-3 w-3" strokeWidth={1.5} />
                      Submit for Review
                    </button>
                  ) : (
                    <Link
                      href="/projects"
                      className="shrink-0 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                    >
                      Open →
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Invoices */}
        <section className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-serif-editorial text-2xl text-[var(--ink-primary)]">
                Recent Invoices
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                One-click UPI link copy for quick client reminders
              </p>
            </div>
            <Link
              href="/invoices"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-terracotta)] hover:underline"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[var(--border-stone)]">
            {recentInvoices.map((inv) => {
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
                <div
                  key={inv.id}
                  className="flex flex-col justify-between gap-3 py-3.5 first:pt-1 last:pb-1 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular text-xs font-semibold text-[var(--ink-primary)]">
                        {inv.invoiceNumber}
                      </span>
                      <StatusBadge status={inv.status} />
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                      {client?.company} •{' '}
                      <span className="font-mono-tabular font-medium text-[var(--ink-primary)]">
                        {formatINR(gst.grandTotal)}
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyUpi(inv.id)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
                  >
                    <Copy className="h-3 w-3" strokeWidth={1.5} />
                    Copy UPI Link
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Live Client Activity Timeline */}
      <section className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles
              className="h-4 w-4 text-[var(--accent-terracotta)]"
              strokeWidth={1.5}
            />
            <h2 className="font-serif-editorial text-2xl text-[var(--ink-primary)]">
              Live Client Activity
            </h2>
          </div>
          <span className="rounded-full bg-[#E6EFE9] px-2.5 py-0.5 text-[11px] font-medium text-[#2E5A44]">
            Synced with Client Portal
          </span>
        </div>

        <div className="space-y-3">
          {activities.slice(0, 8).map((act) => (
            <div
              key={act.id}
              className="flex flex-col justify-between gap-2 rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)]/60 px-4 py-3 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-full bg-[var(--bg-accent-soft)] p-1.5 text-[var(--accent-terracotta)]">
                  {act.actor === 'client' ? (
                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                  ) : (
                    <FileText className="h-3.5 w-3.5" strokeWidth={1.6} />
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-[var(--ink-primary)]">
                    {act.title}
                  </p>
                  <p className="text-[11px] text-[var(--ink-secondary)]">
                    {act.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 pl-8 sm:pl-0">
                {typeof act.amount === 'number' && (
                  <span className="font-mono-tabular text-xs font-medium text-[var(--ink-primary)]">
                    {formatINR(act.amount)}
                  </span>
                )}
                <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                  {formatRelativeTime(act.timestamp, nowMs)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
