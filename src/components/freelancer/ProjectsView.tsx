'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  MessageSquareWarning,
  Plus,
  Send,
} from 'lucide-react';
import { MilestoneStatus } from '@/types';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import { formatINR, formatShortDate } from '@/modules/tax/formatters';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { SlideOverDrawer } from '@/components/shared/SlideOverDrawer';

const MILESTONE_TABS: Array<'All' | MilestoneStatus> = [
  'All',
  'In Progress',
  'In Review',
  'Approved',
  'Billed',
];

export function ProjectsView() {
  const router = useRouter();
  const projects = useWorkspaceStore((s) => s.projects);
  const clients = useWorkspaceStore((s) => s.clients);
  const milestones = useWorkspaceStore((s) => s.milestones);
  const addMilestone = useWorkspaceStore((s) => s.addMilestone);
  const submitMilestoneForReview = useWorkspaceStore(
    (s) => s.submitMilestoneForReview
  );
  const setInvoicePrefill = useWorkspaceStore((s) => s.setInvoicePrefill);

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null
  );
  const [statusTab, setStatusTab] = useState<'All' | MilestoneStatus>('All');
  const [addDrawerOpen, setAddDrawerOpen] = useState(false);

  // Add Milestone form
  const [msTitle, setMsTitle] = useState('');
  const [msDescription, setMsDescription] = useState('');
  const [msDueDate, setMsDueDate] = useState('2027-01-25');
  const [msAmount, setMsAmount] = useState('50000');
  const [msDeliverableUrl, setMsDeliverableUrl] = useState('');

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) || null,
    [projects, selectedProjectId]
  );

  const projectMilestones = useMemo(() => {
    if (!selectedProject) return [];
    return milestones.filter((m) => {
      if (m.projectId !== selectedProject.id) return false;
      if (statusTab === 'All') return true;
      return m.status === statusTab;
    });
  }, [milestones, selectedProject, statusTab]);

  const handleConvertToInvoice = (milestoneId: string) => {
    const ms = milestones.find((m) => m.id === milestoneId);
    if (!ms) return;
    const project = projects.find((p) => p.id === ms.projectId);
    setInvoicePrefill({
      clientId: ms.clientId,
      projectId: ms.projectId,
      milestoneId: ms.id,
      description: `${project?.title ? project.title + ' — ' : ''}${ms.title}`,
      amount: ms.amount,
    });
    router.push('/invoices?new=1');
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !msTitle.trim()) return;
    addMilestone({
      projectId: selectedProject.id,
      clientId: selectedProject.clientId,
      title: msTitle.trim(),
      description: msDescription.trim() || 'Deliverable milestone.',
      dueDate: msDueDate,
      amount: Number(msAmount) || 0,
      status: 'In Progress',
      deliverableUrl: msDeliverableUrl.trim() || undefined,
    });
    setMsTitle('');
    setMsDescription('');
    setMsAmount('50000');
    setMsDeliverableUrl('');
    setAddDrawerOpen(false);
  };

  if (selectedProject) {
    const client = clients.find((c) => c.id === selectedProject.clientId);
    const allForProject = milestones.filter(
      (m) => m.projectId === selectedProject.id
    );
    const billedOrApproved = allForProject
      .filter((m) => m.status === 'Billed' || m.status === 'Approved')
      .reduce((sum, m) => sum + m.amount, 0);
    const progressPct = Math.min(
      100,
      Math.round((billedOrApproved / Math.max(1, selectedProject.budget)) * 100)
    );

    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => setSelectedProjectId(null)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          Back to All Projects
        </button>

        {/* Project Hero Card */}
        <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusBadge status={selectedProject.status} />
                <span className="text-xs text-[var(--ink-secondary)]">
                  {client?.name} • {client?.company}
                </span>
              </div>
              <h1 className="font-serif-editorial mt-2 text-3xl text-[var(--ink-primary)] sm:text-4xl">
                {selectedProject.title}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-[var(--ink-secondary)]">
                {selectedProject.description}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setAddDrawerOpen(true)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--accent-cocoa)] px-4 py-2 text-xs font-medium text-[#FFFDF9] hover:bg-[var(--accent-cocoa-hover)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
              Add Milestone
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[var(--border-stone)] pt-5 sm:grid-cols-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Total Budget
              </p>
              <p className="font-mono-tabular mt-1 text-lg font-semibold">
                {formatINR(selectedProject.budget)}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Approved / Billed
              </p>
              <p className="font-mono-tabular mt-1 text-lg font-semibold text-[#2E5A44]">
                {formatINR(billedOrApproved)}
              </p>
            </div>
            <div>
              <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                <span>Completion</span>
                <span className="font-mono-tabular text-[var(--ink-primary)]">
                  {progressPct}%
                </span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-sidebar)]">
                <div
                  className="h-full rounded-full bg-[var(--accent-terracotta)] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {MILESTONE_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusTab(tab)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                statusTab === tab
                  ? 'bg-[var(--accent-cocoa)] text-[#FFFDF9]'
                  : 'border border-[var(--border-stone)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Milestones List */}
        <div className="space-y-3">
          {projectMilestones.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-8 text-center text-xs text-[var(--ink-muted)]">
              No milestones in this status.
            </div>
          ) : (
            projectMilestones.map((ms) => (
              <div
                key={ms.id}
                className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-5"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                        {ms.title}
                      </h3>
                      <StatusBadge status={ms.status} />
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      {ms.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[var(--ink-muted)]">
                      <span>
                        Due:{' '}
                        <span className="font-mono-tabular text-[var(--ink-primary)]">
                          {formatShortDate(ms.dueDate)}
                        </span>
                      </span>
                      <span>
                        Fee:{' '}
                        <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                          {formatINR(ms.amount)}
                        </span>
                      </span>
                      {ms.deliverableUrl && (
                        <a
                          href={ms.deliverableUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[var(--accent-terracotta)] hover:underline"
                        >
                          Deliverable Preview
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    {ms.revisionNote && (
                      <div className="mt-2 flex items-start gap-2 rounded-xl border border-[#EBC7C2] bg-[#F5E2DF]/60 px-3 py-2 text-xs text-[#9E4239]">
                        <MessageSquareWarning className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          <strong>Client revision note:</strong> {ms.revisionNote}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {(ms.status === 'In Progress' ||
                      ms.status === 'Revision Requested') && (
                      <button
                        type="button"
                        onClick={() => submitMilestoneForReview(ms.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" strokeWidth={1.5} />
                        Send to Client for Approval
                      </button>
                    )}

                    {ms.status !== 'Billed' && (
                      <button
                        type="button"
                        onClick={() => handleConvertToInvoice(ms.id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-cocoa)] px-3.5 py-2 text-xs font-medium text-[#FFFDF9] hover:bg-[var(--accent-cocoa-hover)] cursor-pointer"
                      >
                        Convert to GST Invoice
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add Milestone Drawer */}
        <SlideOverDrawer
          open={addDrawerOpen}
          onClose={() => setAddDrawerOpen(false)}
          title="Add Milestone"
          subtitle={selectedProject.title}
        >
          <form onSubmit={handleAddMilestone} className="space-y-4 text-xs">
            <div>
              <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
                Milestone Title *
              </label>
              <input
                required
                value={msTitle}
                onChange={(e) => setMsTitle(e.target.value)}
                placeholder="e.g. Mobile Checkout & Performance Pass"
                className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-terracotta)]"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
                Deliverable Description
              </label>
              <textarea
                rows={3}
                value={msDescription}
                onChange={(e) => setMsDescription(e.target.value)}
                placeholder="What will the client review and approve?"
                className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-terracotta)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
                  Amount (INR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={msAmount}
                  onChange={(e) => setMsAmount(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-sm outline-none focus:border-[var(--accent-terracotta)]"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
                  Due Date
                </label>
                <input
                  type="date"
                  value={msDueDate}
                  onChange={(e) => setMsDueDate(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-sm outline-none focus:border-[var(--accent-terracotta)]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
                Deliverable Preview URL (optional)
              </label>
              <input
                type="url"
                value={msDeliverableUrl}
                onChange={(e) => setMsDeliverableUrl(e.target.value)}
                placeholder="https://staging.example.com"
                className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-terracotta)]"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-[var(--accent-cocoa)] py-2.5 text-xs font-medium text-[#FFFDF9] hover:bg-[var(--accent-cocoa-hover)] cursor-pointer"
            >
              Save Milestone
            </button>
          </form>
        </SlideOverDrawer>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-editorial text-4xl text-[var(--ink-primary)]">
          Projects & Milestones
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          Track deliverables, send milestones to Client Portal for approval, and convert to GST invoices.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {projects.map((project) => {
          const client = clients.find((c) => c.id === project.clientId);
          const projMilestones = milestones.filter(
            (m) => m.projectId === project.id
          );
          const billed = projMilestones
            .filter((m) => m.status === 'Billed' || m.status === 'Approved')
            .reduce((sum, m) => sum + m.amount, 0);
          const pct = Math.min(
            100,
            Math.round((billed / Math.max(1, project.budget)) * 100)
          );

          return (
            <button
              key={project.id}
              type="button"
              onClick={() => setSelectedProjectId(project.id)}
              className="group flex flex-col justify-between rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4C2B0] cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--accent-terracotta)]">
                    {client?.company}
                  </span>
                  <StatusBadge status={project.status} />
                </div>
                <h2 className="font-serif-editorial mt-2 text-2xl text-[var(--ink-primary)] group-hover:text-[var(--accent-cocoa)]">
                  {project.title}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {project.description}
                </p>
              </div>

              <div className="mt-6 border-t border-[var(--border-stone)] pt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--ink-secondary)]">
                    {projMilestones.length} milestone
                    {projMilestones.length === 1 ? '' : 's'}
                  </span>
                  <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                    {formatINR(billed)} / {formatINR(project.budget)}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-sidebar)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent-terracotta)]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
