import { GstTaxMode, InvoiceLineItem } from '@/types';

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
] as const;

export const COMMON_SAC_CODES = [
  { code: '998314', label: 'IT Design & Development Services' },
  { code: '998313', label: 'IT Consulting & Software Support' },
  { code: '998391', label: 'Specialty Design & UI/UX Services' },
  { code: '998361', label: 'Advertising & Brand Strategy' },
] as const;

export interface GstBreakdown {
  taxMode: GstTaxMode;
  subtotal: number;
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalTax: number;
  grandTotal: number;
  tdsAmount: number;
  netPayableAfterTds: number;
  taxLabel: string;
}

export function determineGstMode(
  freelancerState: string,
  clientState: string,
  isExport: boolean
): GstTaxMode {
  if (isExport) return 'EXPORT_ZERO';
  const normFreelancer = freelancerState.trim().toLowerCase();
  const normClient = clientState.trim().toLowerCase();
  if (normFreelancer && normClient && normFreelancer === normClient) {
    return 'INTRA_STATE';
  }
  return 'INTER_STATE';
}

export function calculateInvoiceGst(params: {
  lineItems: InvoiceLineItem[];
  freelancerState: string;
  clientState: string;
  isExport: boolean;
  tdsApplicable?: boolean;
  tdsRate?: number;
}): GstBreakdown {
  const subtotal = params.lineItems.reduce(
    (sum, item) => sum + Math.max(0, item.quantity) * Math.max(0, item.rate),
    0
  );

  const taxMode = determineGstMode(
    params.freelancerState,
    params.clientState,
    params.isExport
  );

  let cgstRate = 0;
  let sgstRate = 0;
  let igstRate = 0;
  let taxLabel = 'Zero-Rated Export (LUT)';

  if (taxMode === 'INTRA_STATE') {
    cgstRate = 9;
    sgstRate = 9;
    taxLabel = 'Intra-State (CGST 9% + SGST 9%)';
  } else if (taxMode === 'INTER_STATE') {
    igstRate = 18;
    taxLabel = 'Inter-State (IGST 18%)';
  }

  const cgstAmount = Math.round((subtotal * cgstRate) / 100);
  const sgstAmount = Math.round((subtotal * sgstRate) / 100);
  const igstAmount = Math.round((subtotal * igstRate) / 100);
  const totalTax = cgstAmount + sgstAmount + igstAmount;
  const grandTotal = subtotal + totalTax;

  const effectiveTdsRate = params.tdsApplicable ? (params.tdsRate ?? 10) : 0;
  const tdsAmount = Math.round((subtotal * effectiveTdsRate) / 100);
  const netPayableAfterTds = Math.max(0, grandTotal - tdsAmount);

  return {
    taxMode,
    subtotal,
    cgstRate,
    sgstRate,
    igstRate,
    cgstAmount,
    sgstAmount,
    igstAmount,
    totalTax,
    grandTotal,
    tdsAmount,
    netPayableAfterTds,
    taxLabel,
  };
}
