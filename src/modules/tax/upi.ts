/**
 * Builds NPCI-compliant UPI deep links for QR code generation and one-click copy.
 */

export interface UpiLinkParams {
  upiId: string;
  payeeName: string;
  amount: number;
  invoiceNumber: string;
  note?: string;
}

export function buildUpiPaymentUri({
  upiId,
  payeeName,
  amount,
  invoiceNumber,
  note,
}: UpiLinkParams): string {
  const cleanPa = upiId.trim() || 'aarav.studio@okhdfcbank';
  const cleanPn = payeeName.trim() || 'Studio Aarav';
  const cleanAm = Math.max(0, Number.isFinite(amount) ? amount : 0).toFixed(2);
  const cleanTn = (note || `Invoice ${invoiceNumber}`).trim();

  const query = new URLSearchParams({
    pa: cleanPa,
    pn: cleanPn,
    am: cleanAm,
    cu: 'INR',
    tn: cleanTn,
  });

  return `upi://pay?${query.toString()}`;
}
