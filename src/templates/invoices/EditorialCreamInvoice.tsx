'use client';

import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Client, Invoice, StudioProfile } from '@/types';
import { calculateInvoiceGst } from '@/modules/tax/gst';
import {
  formatINR,
  formatShortDate,
  inrAmountInWords,
} from '@/modules/tax/formatters';
import { buildUpiPaymentUri } from '@/modules/tax/upi';
import { StatusBadge } from '@/components/shared/StatusBadge';

interface EditorialCreamInvoiceProps {
  invoice: Invoice;
  studio: StudioProfile;
  client?: Client;
  compact?: boolean;
}

export function EditorialCreamInvoice({
  invoice,
  studio,
  client,
  compact = false,
}: EditorialCreamInvoiceProps) {
  const gst = calculateInvoiceGst({
    lineItems: invoice.lineItems,
    freelancerState: invoice.freelancerState,
    clientState: invoice.clientState,
    isExport: invoice.isExport,
    tdsApplicable: invoice.tdsApplicable,
    tdsRate: invoice.tdsRate,
  });

  const upiUri = buildUpiPaymentUri({
    upiId: invoice.upiId || studio.upiId,
    payeeName: studio.studioName,
    amount: gst.netPayableAfterTds,
    invoiceNumber: invoice.invoiceNumber,
  });

  return (
    <div
      className={`print-only-sheet rounded-2xl border border-[var(--border-stone)] bg-[#FFFDF9] text-[var(--ink-primary)] ${
        compact ? 'p-6' : 'p-7 sm:p-10'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-stone)] pb-6">
        <div>
          <p className="font-mono-tabular text-[10px] uppercase tracking-[0.2em] text-[var(--accent-terracotta)]">
            Tax Invoice
          </p>
          <h2 className="font-serif-editorial mt-1 text-3xl text-[var(--ink-primary)]">
            {studio.studioName}
          </h2>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-[var(--ink-secondary)]">
            {studio.address}
          </p>
          <p className="mt-1 font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
            GSTIN: {studio.gstin} • PAN: {studio.pan}
          </p>
        </div>

        <div className="text-left sm:text-right">
          <div className="flex items-center sm:justify-end gap-2">
            <span className="font-mono-tabular text-base font-semibold text-[var(--ink-primary)]">
              {invoice.invoiceNumber}
            </span>
            <StatusBadge status={invoice.status} />
          </div>
          <div className="mt-2 space-y-0.5 text-xs text-[var(--ink-secondary)]">
            <p>
              Issue Date:{' '}
              <span className="font-mono-tabular text-[var(--ink-primary)]">
                {formatShortDate(invoice.issueDate)}
              </span>
            </p>
            <p>
              Due Date:{' '}
              <span className="font-mono-tabular text-[var(--ink-primary)]">
                {formatShortDate(invoice.dueDate)}
              </span>
            </p>
            <p>
              Place of Supply:{' '}
              <span className="font-medium text-[var(--ink-primary)]">
                {invoice.isExport ? 'Export (Outside India)' : invoice.clientState}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Billed To & Tax Regime */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)]/60 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Billed To
          </p>
          <p className="mt-1 text-sm font-semibold text-[var(--ink-primary)]">
            {client?.company || 'Client Company'}
          </p>
          <p className="text-xs text-[var(--ink-secondary)]">
            Attn: {client?.name || 'Client Contact'} ({client?.email || ''})
          </p>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            {client?.city}, {invoice.clientState}, {client?.country || 'India'}
          </p>
          <p className="mt-1 font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
            {invoice.isExport
              ? `Export • Zero-Rated (LUT: ${studio.lutNumber})`
              : client?.gstin
              ? `GSTIN: ${client.gstin}`
              : 'Unregistered / B2C'}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-stone)] bg-[var(--bg-canvas)]/60 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            GST Supply Classification
          </p>
          <p className="mt-1 text-sm font-medium text-[var(--ink-primary)]">
            {gst.taxLabel}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            Supplier State:{' '}
            <span className="font-medium text-[var(--ink-primary)]">
              {invoice.freelancerState}
            </span>
          </p>
          {invoice.tdsApplicable && (
            <p className="mt-1.5 inline-block rounded-md bg-[var(--bg-accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[#8C4A33]">
              TDS {invoice.tdsRate}% u/s 194J applicable ({formatINR(gst.tdsAmount)})
            </p>
          )}
        </div>
      </div>

      {/* Line Items Table */}
      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--border-stone)] text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              <th className="py-2.5 pr-3 font-medium">Description</th>
              <th className="px-3 py-2.5 font-medium">SAC</th>
              <th className="px-3 py-2.5 text-right font-medium">Qty</th>
              <th className="px-3 py-2.5 text-right font-medium">Rate</th>
              <th className="py-2.5 pl-3 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-stone)]/70 text-xs">
            {invoice.lineItems.map((item) => (
              <tr key={item.id}>
                <td className="py-3 pr-3 font-medium text-[var(--ink-primary)]">
                  {item.description || 'Consulting / Design Services'}
                </td>
                <td className="px-3 py-3 font-mono-tabular text-[var(--ink-secondary)]">
                  {item.sacCode}
                </td>
                <td className="px-3 py-3 text-right font-mono-tabular text-[var(--ink-secondary)]">
                  {item.quantity}
                </td>
                <td className="px-3 py-3 text-right font-mono-tabular text-[var(--ink-secondary)]">
                  {formatINR(item.rate)}
                </td>
                <td className="py-3 pl-3 text-right font-mono-tabular font-medium text-[var(--ink-primary)]">
                  {formatINR(item.quantity * item.rate)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals & QR Section */}
      <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[var(--border-stone)] pt-6 sm:grid-cols-12">
        <div className="sm:col-span-7 flex flex-col justify-between gap-4">
          <div className="flex items-center gap-4 rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-canvas)] p-4">
            <div className="shrink-0 rounded-xl border border-[var(--border-stone)] bg-[#FFFDF9] p-2">
              <QRCodeSVG
                value={upiUri}
                size={88}
                bgColor="#FFFDF9"
                fgColor="#1F1A17"
                level="M"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-terracotta)]">
                Scan to Pay via UPI
              </p>
              <p className="mt-0.5 truncate font-mono-tabular text-xs font-medium text-[var(--ink-primary)]">
                {invoice.upiId || studio.upiId}
              </p>
              <p className="mt-1 text-[11px] leading-snug text-[var(--ink-secondary)]">
                Works with GPay, PhonePe, Paytm & BHIM. Auto-fills{' '}
                <span className="font-mono-tabular font-medium">
                  {formatINR(gst.netPayableAfterTds)}
                </span>
                .
              </p>
            </div>
          </div>

          <div className="text-[11px] leading-relaxed text-[var(--ink-secondary)]">
            <p className="font-medium text-[var(--ink-primary)]">
              Bank Transfer (NEFT / IMPS):
            </p>
            <p className="font-mono-tabular">
              {studio.bankName} • A/C {studio.accountNumber} • IFSC {studio.ifscCode}
            </p>
            {invoice.notes && <p className="mt-2 italic">{invoice.notes}</p>}
          </div>
        </div>

        <div className="sm:col-span-5 space-y-2 text-xs">
          <div className="flex justify-between text-[var(--ink-secondary)]">
            <span>Taxable Subtotal</span>
            <span className="font-mono-tabular text-[var(--ink-primary)]">
              {formatINR(gst.subtotal)}
            </span>
          </div>

          {gst.taxMode === 'INTRA_STATE' && (
            <>
              <div className="flex justify-between text-[var(--ink-secondary)]">
                <span>CGST (9%)</span>
                <span className="font-mono-tabular text-[var(--ink-primary)]">
                  {formatINR(gst.cgstAmount)}
                </span>
              </div>
              <div className="flex justify-between text-[var(--ink-secondary)]">
                <span>SGST (9%)</span>
                <span className="font-mono-tabular text-[var(--ink-primary)]">
                  {formatINR(gst.sgstAmount)}
                </span>
              </div>
            </>
          )}

          {gst.taxMode === 'INTER_STATE' && (
            <div className="flex justify-between text-[var(--ink-secondary)]">
              <span>IGST (18%)</span>
              <span className="font-mono-tabular text-[var(--ink-primary)]">
                {formatINR(gst.igstAmount)}
              </span>
            </div>
          )}

          {gst.taxMode === 'EXPORT_ZERO' && (
            <div className="flex justify-between text-[var(--ink-secondary)]">
              <span>IGST (0% Export LUT)</span>
              <span className="font-mono-tabular text-[var(--ink-primary)]">
                {formatINR(0)}
              </span>
            </div>
          )}

          <div className="flex justify-between border-t border-[var(--border-stone)] pt-2.5 text-sm font-semibold text-[var(--ink-primary)]">
            <span>Invoice Total</span>
            <span className="font-mono-tabular">{formatINR(gst.grandTotal)}</span>
          </div>

          {invoice.tdsApplicable && gst.tdsAmount > 0 && (
            <>
              <div className="flex justify-between text-[var(--ink-secondary)]">
                <span>Less: TDS ({invoice.tdsRate}% u/s 194J)</span>
                <span className="font-mono-tabular text-[#9E4239]">
                  -{formatINR(gst.tdsAmount)}
                </span>
              </div>
              <div className="flex justify-between rounded-xl bg-[var(--bg-accent-soft)]/70 px-3 py-2 text-xs font-semibold text-[var(--ink-primary)]">
                <span>Net Payable</span>
                <span className="font-mono-tabular">
                  {formatINR(gst.netPayableAfterTds)}
                </span>
              </div>
            </>
          )}

          <div className="pt-2 text-right">
            <p className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              Amount in Words
            </p>
            <p className="mt-0.5 text-[11px] font-medium leading-snug text-[var(--ink-secondary)]">
              {inrAmountInWords(gst.grandTotal)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
