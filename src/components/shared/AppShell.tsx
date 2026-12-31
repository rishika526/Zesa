'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FileText,
  FolderKanban,
  LayoutDashboard,
  Menu,
  ReceiptIndianRupee,
  Search,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import { RoleSwitcher } from '@/components/shared/RoleSwitcher';
import { ClientPreviewBar } from '@/components/shared/ClientPreviewBar';
import { ToastStack } from '@/components/shared/ToastStack';
import { CommandPalette } from '@/components/shared/CommandPalette';
import { ClientPortalView } from '@/components/client/ClientPortalView';

const NAV_ITEMS = [
  { href: '/', label: 'Overview', icon: LayoutDashboard },
  { href: '/clients', label: 'Clients', icon: Users },
  { href: '/projects', label: 'Projects & Milestones', icon: FolderKanban },
  { href: '/proposals', label: 'Proposals', icon: FileText },
  { href: '/invoices', label: 'Invoices & UPI', icon: ReceiptIndianRupee },
  { href: '/settings', label: 'Studio Settings', icon: Settings },
];

function SidebarContent({
  pathname,
  studio,
  onOpenCommandPalette,
  onCloseMobileMenu,
}: {
  pathname: string;
  studio: { studioName: string; gstin: string };
  onOpenCommandPalette: () => void;
  onCloseMobileMenu: () => void;
}) {
  return (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center justify-between px-2 pb-5 pt-1">
          <Link
            href="/"
            onClick={onCloseMobileMenu}
            className="flex items-baseline"
          >
            <span className="font-serif-editorial text-3xl tracking-tight text-[var(--ink-primary)]">
              Zysa
            </span>
          </Link>
          <button
            type="button"
            onClick={onCloseMobileMenu}
            className="rounded-lg p-1 text-[var(--ink-secondary)] lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onCloseMobileMenu();
            onOpenCommandPalette();
          }}
          className="mb-5 flex w-full items-center justify-between rounded-xl border border-[var(--border-stone)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--ink-muted)] transition-colors hover:border-[#D6C6B6] hover:text-[var(--ink-secondary)] cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" strokeWidth={1.5} />
            Quick jump...
          </span>
          <kbd className="rounded border border-[var(--border-stone)] bg-[var(--bg-sidebar)] px-1.5 py-0.5 font-mono-tabular text-[10px] text-[var(--ink-secondary)]">
            ⌘K
          </kbd>
        </button>

        <nav className="space-y-1" aria-label="Freelancer studio navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobileMenu}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors ${
                  active
                    ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border border-[var(--border-stone)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] border border-transparent'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    active
                      ? 'text-[var(--accent-terracotta)]'
                      : 'text-[var(--ink-muted)]'
                  }`}
                  strokeWidth={1.5}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-3.5">
        <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
          Active Studio
        </p>
        <p className="mt-1 truncate text-sm font-semibold text-[var(--ink-primary)]">
          {studio.studioName}
        </p>
        <p className="mt-0.5 truncate font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
          GSTIN {studio.gstin}
        </p>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const roleMode = useWorkspaceStore((s) => s.roleMode);
  const studio = useWorkspaceStore((s) => s.studio);
  const setCommandPaletteOpen = useWorkspaceStore((s) => s.setCommandPaletteOpen);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <CommandPalette />
      <ToastStack />

      <AnimatePresence mode="wait">
        {roleMode === 'client' ? (
          <motion.div
            key="client-portal-shell"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="min-h-screen"
          >
            <ClientPreviewBar />
            <ClientPortalView />
          </motion.div>
        ) : (
          <motion.div
            key="freelancer-studio-shell"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex min-h-screen"
          >
            {/* Desktop Sidebar (240px) */}
            <aside className="no-print hidden w-[240px] shrink-0 border-r border-[var(--border-stone)] bg-[var(--bg-sidebar)] lg:block">
              <div className="sticky top-0 h-screen">
                <SidebarContent
                  pathname={pathname}
                  studio={studio}
                  onOpenCommandPalette={() => setCommandPaletteOpen(true)}
                  onCloseMobileMenu={() => setMobileMenuOpen(false)}
                />
              </div>
            </aside>

            {/* Mobile Drawer Sidebar */}
            <AnimatePresence>
              {mobileMenuOpen && (
                <div className="no-print fixed inset-0 z-40 flex lg:hidden">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setMobileMenuOpen(false)}
                    className="fixed inset-0 bg-[#1F1A17]/25"
                  />
                  <motion.aside
                    initial={{ x: '-100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '-100%' }}
                    transition={{ type: 'spring', stiffness: 360, damping: 34 }}
                    className="relative z-50 h-full w-[250px] border-r border-[var(--border-stone)] bg-[var(--bg-sidebar)]"
                  >
                    <SidebarContent
                      pathname={pathname}
                      studio={studio}
                      onOpenCommandPalette={() => setCommandPaletteOpen(true)}
                      onCloseMobileMenu={() => setMobileMenuOpen(false)}
                    />
                  </motion.aside>
                </div>
              )}
            </AnimatePresence>

            {/* Main Content Column */}
            <div className="flex min-w-0 flex-1 flex-col">
              <header className="no-print sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[var(--border-stone)] bg-[var(--bg-canvas)]/90 px-4 py-3 backdrop-blur-sm sm:px-8">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(true)}
                    className="rounded-xl border border-[var(--border-stone)] bg-[var(--bg-surface)] p-2 text-[var(--ink-primary)] lg:hidden"
                    aria-label="Open navigation"
                  >
                    <Menu className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                  <span className="font-serif-editorial text-xl text-[var(--ink-primary)] lg:hidden">
                    Zysa
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <RoleSwitcher />
                </div>
              </header>

              <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-7 sm:px-8">
                {children}
              </main>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
