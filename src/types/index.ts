export type RoleMode = 'freelancer' | 'client';

export type EngagementType = 'Retainer' | 'Fixed Scope' | 'International Export';

export interface Client {
  id: string;
  name: string;
  email: string;
  company: string;
  phone?: string;
  city: string;
  state: string;
  country: string;
  gstin?: string;
  engagementType: EngagementType;
  isExport: boolean;
  notes?: string;
  createdAt: string;
}

export type ProjectStatus = 'Active' | 'Completed' | 'On Hold';

export interface Project {
  id: string;
  clientId: string;
  title: string;
  description: string;
  budget: number;
  status: ProjectStatus;
  startDate: string;
  targetDate: string;
}

export type MilestoneStatus =
  | 'In Progress'
  | 'In Review'
  | 'Approved'
  | 'Revision Requested'
  | 'Billed';

export interface Milestone {
  id: string;
  projectId: string;
  clientId: string;
  title: string;
  description: string;
  dueDate: string;
  amount: number;
  status: MilestoneStatus;
  deliverableUrl?: string;
  revisionNote?: string;
  approvedAt?: string;
}

export type ProposalStatus = 'Draft' | 'Sent' | 'Accepted';

export interface ProposalDeliverable {
  id: string;
  title: string;
  description: string;
  timeline: string;
}

export interface ProposalMilestone {
  id: string;
  title: string;
  percentage: number;
  amount: number;
}

export interface Proposal {
  id: string;
  clientId: string;
  title: string;
  summary: string;
  validUntil: string;
  status: ProposalStatus;
  deliverables: ProposalDeliverable[];
  paymentSchedule: ProposalMilestone[];
  totalAmount: number;
  createdAt: string;
  sentAt?: string;
  acceptedAt?: string;
  clientSignature?: string;
}

export type InvoiceStatus = 'Draft' | 'Pending' | 'Paid' | 'Overdue';

export interface InvoiceLineItem {
  id: string;
  description: string;
  sacCode: string;
  quantity: number;
  rate: number;
}

export type GstTaxMode = 'INTRA_STATE' | 'INTER_STATE' | 'EXPORT_ZERO';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  projectId?: string;
  milestoneId?: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  freelancerState: string;
  clientState: string;
  isExport: boolean;
  lineItems: InvoiceLineItem[];
  tdsApplicable: boolean;
  tdsRate: number;
  upiId: string;
  notes?: string;
  paidAt?: string;
  paymentReference?: string;
}

export type ActivityActor = 'client' | 'freelancer' | 'system';

export type ActivityType =
  | 'proposal_accepted'
  | 'proposal_sent'
  | 'milestone_submitted'
  | 'milestone_approved'
  | 'milestone_revision'
  | 'invoice_issued'
  | 'invoice_paid'
  | 'client_added';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  actor: ActivityActor;
  clientId?: string;
  title: string;
  description: string;
  timestamp: string;
  amount?: number;
}

export interface StudioProfile {
  studioName: string;
  freelancerName: string;
  email: string;
  phone: string;
  address: string;
  state: string;
  gstin: string;
  pan: string;
  upiId: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  lutNumber: string;
}

export interface RevenueMonth {
  month: string;
  collected: number;
  gst: number;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'warning';
}

export interface InvoiceDraftPrefill {
  clientId?: string;
  projectId?: string;
  milestoneId?: string;
  description?: string;
  amount?: number;
}
