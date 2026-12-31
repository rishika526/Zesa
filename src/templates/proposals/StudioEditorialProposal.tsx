'use client';

import React from 'react';
import { Client, Proposal, StudioProfile } from '@/types';
import { formatINR, formatShortDate } from '@/modules/tax/formatters';
import { StatusBadge } from '@/components/shared/StatusBadge';

interface StudioEditorialProposalProps {
  proposal: Proposal;
  studio: StudioProfile;
  client?: Client;
}

export function StudioEditorialProposal({
  proposal,
  studio,
  client,
}: StudioEditorialProposalProps) {
  return (
    <div className="rounded-2xl border border-[var(--border-stone)] bg-[#FFFDF9] p-7 text-[var(--ink-primary)] sm:p-10">
      {/* Editorial Cover Header */}
      <div className="border-b border-[var(--border-stone)] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-tabular text-[10px] uppercase tracking-[0.22em] text-[var(--accent-terracotta)]">
            Project Proposal • {studio.studioName}
          </span>
          <StatusBadge status={proposal.status} />
        </div>
        <h2 className="font-serif-editorial mt-3 text-3xl leading-tight text-[var(--ink-primary)] sm:text-4xl">
          {proposal.title || 'Untitled Engagement Proposal'}
        </h2>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-[var(--ink-secondary)]">
          <span>
            Prepared for:{' '}
            <strong className="font-medium text-[var(--ink-primary)]">
              {client ? `${client.name} (${client.company})` : 'Select a client'}
            </strong>
          </span>
          <span>
            Valid until:{' '}
            <span className="font-mono-tabular text-[var(--ink-primary)]">
              {formatShortDate(proposal.validUntil)}
            </span>
          </span>
        </div>
      </div>

      {/* Executive Summary */}
      <div className="mt-6">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          Executive Summary
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
          {proposal.summary || 'Scope summary will appear here as you compose.'}
        </p>
      </div>

      {/* Deliverables & Timeline */}
      <div className="mt-7">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          Scope & Timeline
        </h3>
        <div className="mt-3 divide-y divide-[var(--border-stone)] rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)]/40">
          {proposal.deliverables.length === 0 ? (
            <p className="p-4 text-xs text-[var(--ink-muted)]">
              No deliverables added yet.
            </p>
          ) : (
            proposal.deliverables.map((del, idx) => (
              <div
                key={del.id}
                className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-xs font-semibold text-[var(--ink-primary)]">
                    0{idx + 1}. {del.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                    {del.description}
                  </p>
                </div>
                <span className="shrink-0 self-start rounded-full border border-[var(--border-stone)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono-tabular text-[11px] text-[var(--ink-secondary)] sm:self-center">
                  {del.timeline}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Investment Schedule */}
      <div className="mt-7">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          Investment & Milestone Schedule
        </h3>
        <div className="mt-3 overflow-hidden rounded-xl border border-[var(--border-stone)]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--bg-sidebar)]/60 text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              <tr>
                <th className="px-4 py-2.5 font-medium">Milestone</th>
                <th className="px-4 py-2.5 text-right font-medium">Share</th>
                <th className="px-4 py-2.5 text-right font-medium">Fee (INR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-stone)]">
              {proposal.paymentSchedule.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-medium text-[var(--ink-primary)]">
                    {item.title}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-tabular text-[var(--ink-secondary)]">
                    {item.percentage}%
                  </td>
                  <td className="px-4 py-3 text-right font-mono-tabular text-[var(--ink-primary)]">
                    {formatINR(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-[var(--border-stone)] bg-[var(--bg-canvas)]/70">
                <td colSpan={2} className="px-4 py-3 text-xs font-semibold">
                  Total Investment (excl. applicable GST)
                </td>
                <td className="px-4 py-3 text-right font-mono-tabular text-sm font-semibold text-[var(--ink-primary)]">
                  {formatINR(proposal.totalAmount)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Signature Block */}
      <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[var(--border-stone)] pt-6 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)]/40 p-4">
          <p className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
            Studio Signatory
          </p>
          <p className="font-serif-editorial mt-2 text-2xl italic text-[var(--ink-primary)]">
            {studio.freelancerName}
          </p>
          <p className="mt-1 text-[11px] text-[var(--ink-secondary)]">
            {studio.studioName}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)]/40 p-4">
          <p className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
            Client Acceptance
          </p>
          {proposal.clientSignature ? (
            <>
              <p className="font-serif-editorial mt-2 text-2xl italic text-[#2E5A44]">
                {proposal.clientSignature}
              </p>
              <p className="mt-1 font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
                Signed {formatShortDate(proposal.acceptedAt || '')}
              </p>
            </>
          ) : (
            <p className="mt-3 text-xs italic text-[var(--ink-muted)]">
              Awaiting client e-signature in Client Portal
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
