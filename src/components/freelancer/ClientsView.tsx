'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  Globe,
  Mail,
  MapPin,
  Plus,
  Search,
} from 'lucide-react';
import { Client, EngagementType } from '@/types';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import { calculateInvoiceGst, INDIAN_STATES } from '@/modules/tax/gst';
import { formatINR } from '@/modules/tax/formatters';
import { SlideOverDrawer } from '@/components/shared/SlideOverDrawer';
import { StatusBadge } from '@/components/shared/StatusBadge';

const FILTERS: Array<'All' | EngagementType> = [
  'All',
  'Retainer',
  'Fixed Scope',
  'International Export',
];

export function ClientsView() {
  const clients = useWorkspaceStore((s) => s.clients);
  const projects = useWorkspaceStore((s) => s.projects);
  const invoices = useWorkspaceStore((s) => s.invoices);
  const addClient = useWorkspaceStore((s) => s.addClient);
  const setRoleMode = useWorkspaceStore((s) => s.setRoleMode);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'All' | EngagementType>('All');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  // New Client form state
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Karnataka');
  const [country, setCountry] = useState('India');
  const [gstin, setGstin] = useState('');
  const [engagementType, setEngagementType] =
    useState<EngagementType>('Fixed Scope');
  const [notes, setNotes] = useState('');

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      const matchesFilter = filter === 'All' || c.engagementType === filter;
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q) ||
        (c.gstin || '').toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [clients, filter, search]);

  const getClientStats = (clientId: string) => {
    const clientProjects = projects.filter((p) => p.clientId === clientId);
    const clientInvoices = invoices.filter((i) => i.clientId === clientId);
    const totalBilled = clientInvoices.reduce((sum, inv) => {
      const gst = calculateInvoiceGst({
        lineItems: inv.lineItems,
        freelancerState: inv.freelancerState,
        clientState: inv.clientState,
        isExport: inv.isExport,
        tdsApplicable: inv.tdsApplicable,
        tdsRate: inv.tdsRate,
      });
      return sum + gst.grandTotal;
    }, 0);

    return { clientProjects, clientInvoices, totalBilled };
  };

  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !company.trim() || !email.trim()) return;
    const isExport = engagementType === 'International Export';
    addClient({
      name: name.trim(),
      company: company.trim(),
      email: email.trim(),
      city: city.trim() || (isExport ? 'San Francisco' : 'Bengaluru'),
      state: isExport ? state.trim() || 'California' : state,
      country: isExport ? country.trim() || 'USA' : 'India',
      gstin: isExport ? '' : gstin.trim().toUpperCase(),
      engagementType,
      isExport,
      notes: notes.trim(),
    });
    setName('');
    setCompany('');
    setEmail('');
    setCity('');
    setGstin('');
    setNotes('');
    setAddOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif-editorial text-4xl text-[var(--ink-primary)]">
            Clients Directory
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Manage GSTINs, state supply rules, and jump directly into any client’s portal.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 self-start rounded-full bg-[var(--accent-cocoa)] px-4 py-2 text-xs font-medium text-[#FFFDF9] transition-colors hover:bg-[var(--accent-cocoa-hover)] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
          Add Client
        </button>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full max-w-sm">
          <Search
            className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client, company, state, or GSTIN..."
            className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-surface)] py-2 pl-10 pr-4 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] outline-none focus:border-[var(--accent-terracotta)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                filter === f
                  ? 'bg-[var(--accent-cocoa)] text-[#FFFDF9]'
                  : 'border border-[var(--border-stone)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Client Table / Cards */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-surface)]">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--border-stone)] bg-[var(--bg-sidebar)]/50 text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="px-5 py-3 font-medium">Client & Company</th>
                <th className="px-5 py-3 font-medium">Location</th>
                <th className="px-5 py-3 font-medium">GSTIN / Tax</th>
                <th className="px-5 py-3 font-medium">Engagement</th>
                <th className="px-5 py-3 text-right font-medium">Total Billed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-stone)] text-xs">
              {filteredClients.map((client) => {
                const { clientProjects, totalBilled } = getClientStats(client.id);
                return (
                  <tr
                    key={client.id}
                    onClick={() => setSelectedClient(client)}
                    className="transition-colors hover:bg-[var(--bg-canvas)]/70 cursor-pointer"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-[var(--ink-primary)]">
                        {client.name}
                      </p>
                      <p className="text-xs text-[var(--ink-secondary)]">
                        {client.company} • {clientProjects.length} active project
                        {clientProjects.length === 1 ? '' : 's'}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-[var(--ink-secondary)]">
                      {client.city}, {client.state}
                      {client.isExport ? ` (${client.country})` : ''}
                    </td>
                    <td className="px-5 py-4 font-mono-tabular text-[var(--ink-secondary)]">
                      {client.isExport ? (
                        <span className="rounded-full bg-[#EFE7DE] px-2.5 py-0.5 text-[11px] text-[#6A5D52]">
                          Export • Zero-Rated
                        </span>
                      ) : (
                        client.gstin || 'Unregistered'
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={client.engagementType} />
                    </td>
                    <td className="px-5 py-4 text-right font-mono-tabular text-sm font-semibold text-[var(--ink-primary)]">
                      {formatINR(totalBilled)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Client Detail Drawer */}
      <SlideOverDrawer
        open={Boolean(selectedClient)}
        onClose={() => setSelectedClient(null)}
        title={selectedClient?.company || ''}
        subtitle={selectedClient ? `${selectedClient.name} • ${selectedClient.engagementType}` : ''}
      >
        {selectedClient && (
          <div className="space-y-6">
            <button
              type="button"
              onClick={() => {
                const id = selectedClient.id;
                setSelectedClient(null);
                setRoleMode('client', id);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-cocoa)] px-4 py-2.5 text-xs font-medium text-[#FFFDF9] transition-colors hover:bg-[var(--accent-cocoa-hover)] cursor-pointer"
            >
              Open Client Portal as {selectedClient.name}
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} />
            </button>

            <div className="space-y-2.5 rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-canvas)]/60 p-4 text-xs">
              <div className="flex items-center gap-2 text-[var(--ink-secondary)]">
                <Mail className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>{selectedClient.email}</span>
              </div>
              <div className="flex items-center gap-2 text-[var(--ink-secondary)]">
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>
                  {selectedClient.city}, {selectedClient.state}, {selectedClient.country}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[var(--ink-secondary)]">
                {selectedClient.isExport ? (
                  <Globe className="h-3.5 w-3.5" strokeWidth={1.5} />
                ) : (
                  <Building2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                )}
                <span className="font-mono-tabular">
                  {selectedClient.isExport
                    ? 'Export • Zero-Rated under LUT'
                    : `GSTIN: ${selectedClient.gstin || 'N/A'}`}
                </span>
              </div>
              {selectedClient.notes && (
                <p className="border-t border-[var(--border-stone)] pt-2.5 text-[var(--ink-secondary)]">
                  {selectedClient.notes}
                </p>
              )}
            </div>

            {(() => {
              const { clientProjects, clientInvoices } = getClientStats(
                selectedClient.id
              );
              return (
                <>
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      Linked Projects ({clientProjects.length})
                    </h3>
                    <div className="mt-2 space-y-2">
                      {clientProjects.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between rounded-xl border border-[var(--border-stone)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs"
                        >
                          <span className="font-medium text-[var(--ink-primary)]">
                            {p.title}
                          </span>
                          <span className="font-mono-tabular text-[var(--ink-secondary)]">
                            {formatINR(p.budget)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      Invoices ({clientInvoices.length})
                    </h3>
                    <div className="mt-2 space-y-2">
                      {clientInvoices.map((inv) => (
                        <div
                          key={inv.id}
                          className="flex items-center justify-between rounded-xl border border-[var(--border-stone)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs"
                        >
                          <span className="font-mono-tabular font-medium">
                            {inv.invoiceNumber}
                          </span>
                          <StatusBadge status={inv.status} />
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </SlideOverDrawer>

      {/* Add Client Drawer */}
      <SlideOverDrawer
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add New Client"
        subtitle="Saved immediately to your workspace and available in Client Portal."
      >
        <form onSubmit={handleCreateClient} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
              Contact Full Name *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ananya Iyer"
              className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-terracotta)]"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
              Company / Studio Name *
            </label>
            <input
              required
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Kaveri Botanicals Pvt Ltd"
              className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-terracotta)]"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
              Email Address *
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ananya@kaveribotanicals.in"
              className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-terracotta)]"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
              Engagement Type
            </label>
            <select
              value={engagementType}
              onChange={(e) => setEngagementType(e.target.value as EngagementType)}
              className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-terracotta)]"
            >
              <option value="Fixed Scope">Fixed Scope</option>
              <option value="Retainer">Retainer</option>
              <option value="International Export">International Export</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
                City
              </label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Bengaluru"
                className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-terracotta)]"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
                State
              </label>
              {engagementType === 'International Export' ? (
                <input
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="California"
                  className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-terracotta)]"
                />
              ) : (
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-terracotta)]"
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

          {engagementType !== 'International Export' ? (
            <div>
              <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
                GSTIN (optional)
              </label>
              <input
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                placeholder="29AAACA8821K1Z4"
                className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-sm uppercase outline-none focus:border-[var(--accent-terracotta)]"
              />
            </div>
          ) : (
            <div>
              <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
                Country
              </label>
              <input
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="USA"
                className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-terracotta)]"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block font-medium text-[var(--ink-secondary)]">
              Billing / Studio Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="TDS preferences, Slack channel, or LUT note..."
              className="w-full rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-terracotta)]"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-[var(--accent-cocoa)] py-2.5 text-xs font-medium text-[#FFFDF9] transition-colors hover:bg-[var(--accent-cocoa-hover)] cursor-pointer"
          >
            Save Client
          </button>
        </form>
      </SlideOverDrawer>
    </div>
  );
}
