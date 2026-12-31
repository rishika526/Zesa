'use client';

import React from 'react';

type BadgeStatus =
  | 'Paid'
  | 'Approved'
  | 'Accepted'
  | 'Completed'
  | 'Pending'
  | 'In Review'
  | 'Sent'
  | 'Active'
  | 'Overdue'
  | 'Revision Requested'
  | 'Draft'
  | 'In Progress'
  | 'Billed'
  | 'On Hold'
  | string;

const STATUS_STYLES: Record<string, { bg: string; text: string }> = {
  Paid: { bg: 'bg-[#E6EFE9]', text: 'text-[#2E5A44]' },
  Approved: { bg: 'bg-[#E6EFE9]', text: 'text-[#2E5A44]' },
  Accepted: { bg: 'bg-[#E6EFE9]', text: 'text-[#2E5A44]' },
  Completed: { bg: 'bg-[#E6EFE9]', text: 'text-[#2E5A44]' },
  Billed: { bg: 'bg-[#E6EFE9]', text: 'text-[#2E5A44]' },

  Pending: { bg: 'bg-[#F8E8DA]', text: 'text-[#9A552E]' },
  'In Review': { bg: 'bg-[#F8E8DA]', text: 'text-[#9A552E]' },
  Sent: { bg: 'bg-[#F8E8DA]', text: 'text-[#9A552E]' },
  Active: { bg: 'bg-[#F8E8DA]', text: 'text-[#9A552E]' },

  Overdue: { bg: 'bg-[#F5E2DF]', text: 'text-[#9E4239]' },
  'Revision Requested': { bg: 'bg-[#F5E2DF]', text: 'text-[#9E4239]' },

  Draft: { bg: 'bg-[#EFE7DE]', text: 'text-[#6A5D52]' },
  'In Progress': { bg: 'bg-[#EFE7DE]', text: 'text-[#6A5D52]' },
  'On Hold': { bg: 'bg-[#EFE7DE]', text: 'text-[#6A5D52]' },
};

export function StatusBadge({
  status,
  className = '',
}: {
  status: BadgeStatus;
  className?: string;
}) {
  const style = STATUS_STYLES[status] || {
    bg: 'bg-[#EFE7DE]',
    text: 'text-[#6A5D52]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wide ${style.bg} ${style.text} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-75" />
      {status}
    </span>
  );
}
