export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceTotals {
  subtotal: number;
  discountAmount: number;
  taxableAmount: number;
  taxAmount: number;
  total: number;
}

export function calculateInvoiceTotals(
  items: InvoiceLineItem[],
  taxPercent: number,
  discountPercent: number
): InvoiceTotals {
  const subtotal = items.reduce((sum, item) => {
    const qty = Number.isFinite(item.quantity) ? Math.max(0, item.quantity) : 0;
    const price = Number.isFinite(item.unitPrice) ? Math.max(0, item.unitPrice) : 0;
    return sum + qty * price;
  }, 0);

  const clampedDiscount = Math.max(0, Math.min(100, Number.isFinite(discountPercent) ? discountPercent : 0));
  const clampedTax = Math.max(0, Math.min(100, Number.isFinite(taxPercent) ? taxPercent : 0));
  const discountAmount = subtotal * (clampedDiscount / 100);
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = taxableAmount * (clampedTax / 100);
  const total = taxableAmount + taxAmount;

  return { subtotal, discountAmount, taxableAmount, taxAmount, total };
}
