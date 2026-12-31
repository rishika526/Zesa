import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  ActivityItem,
  Client,
  Invoice,
  InvoiceDraftPrefill,
  Milestone,
  Proposal,
  Project,
  RevenueMonth,
  RoleMode,
  StudioProfile,
  ToastItem,
} from '@/types';
import {
  SEED_ACTIVITIES,
  SEED_CLIENTS,
  SEED_INVOICES,
  SEED_MILESTONES,
  SEED_PROJECTS,
  SEED_PROPOSALS,
  SEED_REVENUE_HISTORY,
  SEED_STUDIO,
} from '@/data/mockData';
import { calculateInvoiceGst } from '@/modules/tax/gst';
import { formatINR } from '@/modules/tax/formatters';

interface WorkspaceState {
  roleMode: RoleMode;
  activeClientId: string;
  studio: StudioProfile;
  clients: Client[];
  projects: Project[];
  milestones: Milestone[];
  proposals: Proposal[];
  invoices: Invoice[];
  activities: ActivityItem[];
  revenueHistory: RevenueMonth[];
  toasts: ToastItem[];
  commandPaletteOpen: boolean;
  invoicePrefill: InvoiceDraftPrefill | null;

  // Navigation & UI
  setRoleMode: (mode: RoleMode, clientId?: string) => void;
  setActiveClientId: (clientId: string) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setInvoicePrefill: (prefill: InvoiceDraftPrefill | null) => void;
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Freelancer actions
  updateStudio: (updates: Partial<StudioProfile>) => void;
  addClient: (client: Omit<Client, 'id' | 'createdAt'>) => Client;
  addMilestone: (milestone: Omit<Milestone, 'id'>) => Milestone;
  submitMilestoneForReview: (milestoneId: string) => void;
  markMilestoneBilled: (milestoneId: string) => void;
  saveProposal: (proposal: Omit<Proposal, 'id' | 'createdAt'> & { id?: string }, sendToClient?: boolean) => Proposal;
  issueInvoice: (invoice: Omit<Invoice, 'id'> & { id?: string }) => Invoice;

  // Client portal actions
  approveMilestone: (milestoneId: string) => void;
  requestMilestoneRevision: (milestoneId: string, note: string) => void;
  acceptProposal: (proposalId: string, signature: string) => void;
  simulateUpiPayment: (invoiceId: string) => void;

  // Demo reset
  resetDemoData: () => void;
}

const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      roleMode: 'freelancer',
      activeClientId: SEED_CLIENTS[0].id,
      studio: SEED_STUDIO,
      clients: SEED_CLIENTS,
      projects: SEED_PROJECTS,
      milestones: SEED_MILESTONES,
      proposals: SEED_PROPOSALS,
      invoices: SEED_INVOICES,
      activities: SEED_ACTIVITIES,
      revenueHistory: SEED_REVENUE_HISTORY,
      toasts: [],
      commandPaletteOpen: false,
      invoicePrefill: null,

      setRoleMode: (mode, clientId) => {
        const state = get();
        const nextClientId = clientId || state.activeClientId || state.clients[0]?.id || '';
        const client = state.clients.find((c) => c.id === nextClientId);
        set({ roleMode: mode, activeClientId: nextClientId });
        if (mode === 'client' && client) {
          state.addToast({
            title: `Viewing Client Portal as ${client.name} — ${client.company}`,
            variant: 'default',
          });
        } else if (mode === 'freelancer') {
          state.addToast({
            title: `Returned to ${state.studio.studioName}`,
            variant: 'default',
          });
        }
      },

      setActiveClientId: (clientId) => {
        const state = get();
        const client = state.clients.find((c) => c.id === clientId);
        set({ activeClientId: clientId });
        if (client && state.roleMode === 'client') {
          state.addToast({
            title: `Switched preview to ${client.name} — ${client.company}`,
          });
        }
      },

      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),

      setInvoicePrefill: (prefill) => set({ invoicePrefill: prefill }),

      addToast: (toast) => {
        const id = uid('toast');
        set((state) => ({
          toasts: [...state.toasts.slice(-3), { ...toast, id }],
        }));
        setTimeout(() => {
          get().dismissToast(id);
        }, 4200);
      },

      dismissToast: (id) =>
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        })),

      updateStudio: (updates) => {
        set((state) => ({
          studio: { ...state.studio, ...updates },
        }));
        get().addToast({
          title: 'Studio settings saved',
          description: 'GSTIN, home state, and UPI defaults updated.',
          variant: 'success',
        });
      },

      addClient: (clientInput) => {
        const newClient: Client = {
          ...clientInput,
          id: uid('cli'),
          createdAt: new Date().toISOString().slice(0, 10),
        };
        const activity: ActivityItem = {
          id: uid('act'),
          type: 'client_added',
          actor: 'freelancer',
          clientId: newClient.id,
          title: `Added ${newClient.name} (${newClient.company})`,
          description: `${newClient.city}, ${newClient.state} • ${newClient.engagementType}`,
          timestamp: new Date().toISOString(),
        };
        set((state) => ({
          clients: [newClient, ...state.clients],
          activities: [activity, ...state.activities],
        }));
        get().addToast({
          title: `${newClient.company} added to directory`,
          variant: 'success',
        });
        return newClient;
      },

      addMilestone: (milestoneInput) => {
        const newMilestone: Milestone = {
          ...milestoneInput,
          id: uid('ms'),
        };
        set((state) => ({
          milestones: [...state.milestones, newMilestone],
        }));
        get().addToast({
          title: 'Milestone added',
          description: `${newMilestone.title} (${formatINR(newMilestone.amount)})`,
          variant: 'success',
        });
        return newMilestone;
      },

      submitMilestoneForReview: (milestoneId) => {
        const state = get();
        const target = state.milestones.find((m) => m.id === milestoneId);
        if (!target) return;
        const client = state.clients.find((c) => c.id === target.clientId);
        const activity: ActivityItem = {
          id: uid('act'),
          type: 'milestone_submitted',
          actor: 'freelancer',
          clientId: target.clientId,
          title: `Milestone submitted to ${client?.name || 'Client'}`,
          description: target.title,
          timestamp: new Date().toISOString(),
          amount: target.amount,
        };
        set((s) => ({
          milestones: s.milestones.map((m) =>
            m.id === milestoneId
              ? { ...m, status: 'In Review', revisionNote: undefined }
              : m
          ),
          activities: [activity, ...s.activities],
        }));
        state.addToast({
          title: 'Submitted for client approval',
          description: 'Now visible in Client Portal.',
          variant: 'success',
        });
      },

      markMilestoneBilled: (milestoneId) => {
        set((s) => ({
          milestones: s.milestones.map((m) =>
            m.id === milestoneId ? { ...m, status: 'Billed' } : m
          ),
        }));
      },

      saveProposal: (proposalInput, sendToClient = false) => {
        const state = get();
        const existing = proposalInput.id
          ? state.proposals.find((p) => p.id === proposalInput.id)
          : undefined;
        const now = new Date().toISOString();
        const status = sendToClient ? 'Sent' : proposalInput.status;

        const saved: Proposal = existing
          ? {
              ...existing,
              ...proposalInput,
              status,
              sentAt: sendToClient ? now : existing.sentAt,
            }
          : {
              ...proposalInput,
              id: uid('prop'),
              createdAt: now.slice(0, 10),
              status,
              sentAt: sendToClient ? now : undefined,
            };

        const client = state.clients.find((c) => c.id === saved.clientId);
        const newActivities = sendToClient
          ? [
              {
                id: uid('act'),
                type: 'proposal_sent' as const,
                actor: 'freelancer' as const,
                clientId: saved.clientId,
                title: `Proposal sent to ${client?.name || 'Client'}`,
                description: saved.title,
                timestamp: now,
                amount: saved.totalAmount,
              },
              ...state.activities,
            ]
          : state.activities;

        set((s) => ({
          proposals: existing
            ? s.proposals.map((p) => (p.id === saved.id ? saved : p))
            : [saved, ...s.proposals],
          activities: newActivities,
        }));

        state.addToast({
          title: sendToClient ? 'Proposal sent to Client Portal' : 'Proposal draft saved',
          description: `${saved.title} • ${formatINR(saved.totalAmount)}`,
          variant: 'success',
        });
        return saved;
      },

      issueInvoice: (invoiceInput) => {
        const state = get();
        const existing = invoiceInput.id
          ? state.invoices.find((inv) => inv.id === invoiceInput.id)
          : undefined;
        const saved: Invoice = existing
          ? { ...existing, ...invoiceInput }
          : { ...invoiceInput, id: uid('inv') };

        const gst = calculateInvoiceGst({
          lineItems: saved.lineItems,
          freelancerState: saved.freelancerState,
          clientState: saved.clientState,
          isExport: saved.isExport,
          tdsApplicable: saved.tdsApplicable,
          tdsRate: saved.tdsRate,
        });

        const client = state.clients.find((c) => c.id === saved.clientId);
        const activity: ActivityItem = {
          id: uid('act'),
          type: 'invoice_issued',
          actor: 'freelancer',
          clientId: saved.clientId,
          title: `GST Invoice ${saved.invoiceNumber} issued`,
          description: `${client?.company || 'Client'} • ${gst.taxLabel}`,
          timestamp: new Date().toISOString(),
          amount: gst.grandTotal,
        };

        set((s) => ({
          invoices: existing
            ? s.invoices.map((i) => (i.id === saved.id ? saved : i))
            : [saved, ...s.invoices],
          milestones: saved.milestoneId
            ? s.milestones.map((m) =>
                m.id === saved.milestoneId ? { ...m, status: 'Billed' } : m
              )
            : s.milestones,
          activities: existing ? s.activities : [activity, ...s.activities],
        }));

        state.addToast({
          title: `Invoice ${saved.invoiceNumber} issued`,
          description: `${formatINR(gst.grandTotal)} • Available in Client Portal`,
          variant: 'success',
        });
        return saved;
      },

      approveMilestone: (milestoneId) => {
        const state = get();
        const target = state.milestones.find((m) => m.id === milestoneId);
        if (!target) return;
        const client = state.clients.find((c) => c.id === target.clientId);
        const now = new Date().toISOString();
        const activity: ActivityItem = {
          id: uid('act'),
          type: 'milestone_approved',
          actor: 'client',
          clientId: target.clientId,
          title: `${client?.name || 'Client'} approved milestone`,
          description: target.title,
          timestamp: now,
          amount: target.amount,
        };

        set((s) => ({
          milestones: s.milestones.map((m) =>
            m.id === milestoneId
              ? { ...m, status: 'Approved', approvedAt: now, revisionNote: undefined }
              : m
          ),
          activities: [activity, ...s.activities],
        }));

        state.addToast({
          title: 'Milestone approved',
          description: 'Studio Aarav has been notified.',
          variant: 'success',
        });
      },

      requestMilestoneRevision: (milestoneId, note) => {
        const state = get();
        const target = state.milestones.find((m) => m.id === milestoneId);
        if (!target) return;
        const client = state.clients.find((c) => c.id === target.clientId);
        const activity: ActivityItem = {
          id: uid('act'),
          type: 'milestone_revision',
          actor: 'client',
          clientId: target.clientId,
          title: `${client?.name || 'Client'} requested a revision`,
          description: `${target.title}: "${note}"`,
          timestamp: new Date().toISOString(),
        };

        set((s) => ({
          milestones: s.milestones.map((m) =>
            m.id === milestoneId
              ? { ...m, status: 'Revision Requested', revisionNote: note }
              : m
          ),
          activities: [activity, ...s.activities],
        }));

        state.addToast({
          title: 'Revision note sent',
          description: 'Your feedback is now visible in Freelancer Studio.',
          variant: 'warning',
        });
      },

      acceptProposal: (proposalId, signature) => {
        const state = get();
        const target = state.proposals.find((p) => p.id === proposalId);
        if (!target) return;
        const client = state.clients.find((c) => c.id === target.clientId);
        const now = new Date().toISOString();
        const activity: ActivityItem = {
          id: uid('act'),
          type: 'proposal_accepted',
          actor: 'client',
          clientId: target.clientId,
          title: `${client?.name || 'Client'} signed proposal`,
          description: target.title,
          timestamp: now,
          amount: target.totalAmount,
        };

        set((s) => ({
          proposals: s.proposals.map((p) =>
            p.id === proposalId
              ? {
                  ...p,
                  status: 'Accepted',
                  acceptedAt: now,
                  clientSignature: signature,
                }
              : p
          ),
          activities: [activity, ...s.activities],
        }));

        state.addToast({
          title: 'Proposal accepted & signed',
          description: `Signed as ${signature}`,
          variant: 'success',
        });
      },

      simulateUpiPayment: (invoiceId) => {
        const state = get();
        const invoice = state.invoices.find((i) => i.id === invoiceId);
        if (!invoice || invoice.status === 'Paid') return;

        const client = state.clients.find((c) => c.id === invoice.clientId);
        const gst = calculateInvoiceGst({
          lineItems: invoice.lineItems,
          freelancerState: invoice.freelancerState,
          clientState: invoice.clientState,
          isExport: invoice.isExport,
          tdsApplicable: invoice.tdsApplicable,
          tdsRate: invoice.tdsRate,
        });

        const now = new Date().toISOString();
        const ref = `UPI/${Math.floor(100000000000 + Math.random() * 899999999999)}`;

        const activity: ActivityItem = {
          id: uid('act'),
          type: 'invoice_paid',
          actor: 'client',
          clientId: invoice.clientId,
          title: `${client?.name || 'Client'} paid ${invoice.invoiceNumber} via UPI`,
          description: `${client?.company || ''} • Ref ${ref}`,
          timestamp: now,
          amount: gst.grandTotal,
        };

        // Update Dec (latest month) in revenueHistory so the chart moves live
        set((s) => {
          const updatedHistory = s.revenueHistory.map((item, idx) =>
            idx === s.revenueHistory.length - 1
              ? {
                  ...item,
                  collected: item.collected + gst.grandTotal,
                  gst: item.gst + gst.totalTax,
                }
              : item
          );
          return {
            invoices: s.invoices.map((i) =>
              i.id === invoiceId
                ? { ...i, status: 'Paid', paidAt: now, paymentReference: ref }
                : i
            ),
            activities: [activity, ...s.activities],
            revenueHistory: updatedHistory,
          };
        });

        state.addToast({
          title: `UPI Payment Received — ${formatINR(gst.grandTotal)}`,
          description: `Invoice ${invoice.invoiceNumber} marked Paid (${ref}).`,
          variant: 'success',
        });
      },

      resetDemoData: () => {
        set({
          roleMode: 'freelancer',
          activeClientId: SEED_CLIENTS[0].id,
          studio: SEED_STUDIO,
          clients: SEED_CLIENTS,
          projects: SEED_PROJECTS,
          milestones: SEED_MILESTONES,
          proposals: SEED_PROPOSALS,
          invoices: SEED_INVOICES,
          activities: SEED_ACTIVITIES,
          revenueHistory: SEED_REVENUE_HISTORY,
          invoicePrefill: null,
        });
        get().addToast({
          title: 'Demo workspace restored',
          description: 'All clients, proposals, milestones, and invoices reset.',
          variant: 'default',
        });
      },
    }),
    {
      name: 'zysa-workspace-v1',
      partialize: (state) => ({
        roleMode: state.roleMode,
        activeClientId: state.activeClientId,
        studio: state.studio,
        clients: state.clients,
        projects: state.projects,
        milestones: state.milestones,
        proposals: state.proposals,
        invoices: state.invoices,
        activities: state.activities,
        revenueHistory: state.revenueHistory,
      }),
    }
  )
);
