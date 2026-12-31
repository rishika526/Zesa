'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, UserCheck } from 'lucide-react';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';

export function RoleSwitcher() {
  const roleMode = useWorkspaceStore((s) => s.roleMode);
  const setRoleMode = useWorkspaceStore((s) => s.setRoleMode);

  return (
    <div
      className="inline-flex items-center rounded-full border border-[var(--border-stone)] bg-[var(--bg-sidebar)] p-1"
      role="tablist"
      aria-label="Workspace mode switcher"
    >
      <button
        type="button"
        role="tab"
        aria-selected={roleMode === 'freelancer'}
        onClick={() => setRoleMode('freelancer')}
        className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
          roleMode === 'freelancer'
            ? 'text-[#FFFDF9]'
            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
        }`}
      >
        {roleMode === 'freelancer' && (
          <motion.span
            layoutId="role-switcher-pill"
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute inset-0 rounded-full bg-[var(--accent-cocoa)]"
          />
        )}
        <Briefcase className="relative z-10 h-3.5 w-3.5" strokeWidth={1.5} />
        <span className="relative z-10">Freelancer Studio</span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={roleMode === 'client'}
        onClick={() => setRoleMode('client')}
        className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
          roleMode === 'client'
            ? 'text-[#FFFDF9]'
            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
        }`}
      >
        {roleMode === 'client' && (
          <motion.span
            layoutId="role-switcher-pill"
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute inset-0 rounded-full bg-[var(--accent-cocoa)]"
          />
        )}
        <UserCheck className="relative z-10 h-3.5 w-3.5" strokeWidth={1.5} />
        <span className="relative z-10">Client Portal</span>
      </button>
    </div>
  );
}
