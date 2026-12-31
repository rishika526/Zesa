'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Plus,
  ReceiptIndianRupee,
  Search,
  Settings,
  UserCheck,
  Users,
} from 'lucide-react';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';

interface CommandItem {
  id: string;
  label: string;
  group: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  action: () => void;
}

export function CommandPalette() {
  const router = useRouter();
  const open = useWorkspaceStore((s) => s.commandPaletteOpen);
  const setOpen = useWorkspaceStore((s) => s.setCommandPaletteOpen);
  const roleMode = useWorkspaceStore((s) => s.roleMode);
  const setRoleMode = useWorkspaceStore((s) => s.setRoleMode);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!open);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, setOpen]);

  const commands = useMemo<CommandItem[]>(() => {
    const go = (path: string) => {
      if (roleMode === 'client') setRoleMode('freelancer');
      router.push(path);
      setOpen(false);
      setQuery('');
    };

    return [
      {
        id: 'nav-overview',
        label: 'Go to Overview',
        group: 'Navigation',
        icon: LayoutDashboard,
        action: () => go('/'),
      },
      {
        id: 'nav-clients',
        label: 'Go to Clients Directory',
        group: 'Navigation',
        icon: Users,
        action: () => go('/clients'),
      },
      {
        id: 'nav-projects',
        label: 'Go to Projects & Milestones',
        group: 'Navigation',
        icon: FolderKanban,
        action: () => go('/projects'),
      },
      {
        id: 'nav-proposals',
        label: 'Go to Proposals Studio',
        group: 'Navigation',
        icon: FileText,
        action: () => go('/proposals'),
      },
      {
        id: 'nav-invoices',
        label: 'Go to GST Invoices & UPI',
        group: 'Navigation',
        icon: ReceiptIndianRupee,
        action: () => go('/invoices'),
      },
      {
        id: 'nav-settings',
        label: 'Go to Studio Settings',
        group: 'Navigation',
        icon: Settings,
        action: () => go('/settings'),
      },
      {
        id: 'act-new-invoice',
        label: '+ New GST Invoice',
        group: 'Quick Actions',
        hint: 'Open Invoice Studio',
        icon: Plus,
        action: () => go('/invoices?new=1'),
      },
      {
        id: 'act-new-proposal',
        label: '+ New Editorial Proposal',
        group: 'Quick Actions',
        hint: 'Open Proposal Studio',
        icon: Plus,
        action: () => go('/proposals?new=1'),
      },
      {
        id: 'act-toggle-mode',
        label:
          roleMode === 'freelancer'
            ? 'Switch to Client Portal Mode'
            : 'Switch to Freelancer Studio Mode',
        group: 'Workspace Mode',
        hint: 'Live preview',
        icon: UserCheck,
        action: () => {
          setRoleMode(roleMode === 'freelancer' ? 'client' : 'freelancer');
          setOpen(false);
          setQuery('');
        },
      },
    ];
  }, [roleMode, router, setOpen, setRoleMode]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)
    );
  }, [commands, query]);

  return (
    <AnimatePresence>
      {open && (
        <div className="no-print fixed inset-0 z-50 flex items-start justify-center px-4 pt-20">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-[#1F1A17]/30 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)]"
          >
            <div className="flex items-center gap-3 border-b border-[var(--border-stone)] px-4 py-3.5">
              <Search className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a tab, create an invoice, or switch portal mode..."
                className="w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] outline-none"
              />
              <kbd className="rounded-md border border-[var(--border-stone)] bg-[var(--bg-sidebar)] px-1.5 py-0.5 font-mono-tabular text-[10px] text-[var(--ink-secondary)]">
                ESC
              </kbd>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="px-3 py-6 text-center text-xs text-[var(--ink-muted)]">
                  No matching commands.
                </p>
              ) : (
                filtered.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={item.action}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className="h-4 w-4 text-[var(--ink-secondary)]"
                          strokeWidth={1.5}
                        />
                        <span>{item.label}</span>
                      </span>
                      <span className="flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
                        {item.hint || item.group}
                        <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
