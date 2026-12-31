import { useState, useMemo, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { Plus, Trash2, FileDown, Printer } from 'lucide-react';
import { calculateInvoiceTotals, type InvoiceLineItem } from '../../utils/invoice';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useToolHandoff } from '../../context/ToolHandoffContext';
import { printCurrentView } from '../../utils/toolWorkflows';

export type InvoiceTemplate = 'classic' | 'modern' | 'minimal';

interface InvoiceDraft {
  template: InvoiceTemplate;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  fromName: string;
  fromDetails: string;
  toName: string;
  toDetails: string;
  taxPercent: number;
  discountPercent: number;
  notes: string;
  items: InvoiceLineItem[];
}

const CURRENCIES: Array<{ code: string; label: string }> = [
  { code: 'USD', label: 'USD ($) — US Dollar' },
  { code: 'EUR', label: 'EUR (€) — Euro' },
  { code: 'GBP', label: 'GBP (£) — British Pound' },
  { code: 'CAD', label: 'CAD (CA$) — Canadian Dollar' },
  { code: 'AUD', label: 'AUD (A$) — Australian Dollar' },
  { code: 'NGN', label: 'NGN (₦) — Nigerian Naira' },
  { code: 'ZAR', label: 'ZAR (R) — South African Rand' },
  { code: 'INR', label: 'INR (₹) — Indian Rupee' },
  { code: 'JPY', label: 'JPY (¥) — Japanese Yen' },
  { code: 'SGD', label: 'SGD (S$) — Singapore Dollar' },
  { code: 'CHF', label: 'CHF — Swiss Franc' },
  { code: 'BRL', label: 'BRL (R$) — Brazilian Real' },
  { code: 'MXN', label: 'MXN (MX$) — Mexican Peso' },
  { code: 'AED', label: 'AED — UAE Dirham' },
  { code: 'KRW', label: 'KRW (₩) — South Korean Won' },
];

const TEMPLATES: Array<{ id: InvoiceTemplate; label: string; hint: string }> = [
  { id: 'classic', label: 'Classic', hint: 'Slate header & ruled ledger' },
  { id: 'modern', label: 'Modern', hint: 'Blue banner & highlight total' },
  { id: 'minimal', label: 'Minimal', hint: 'Airy hairline typography' },
];

function getDefaultDraft(): InvoiceDraft {
  const today = new Date();
  const due = new Date(today.getTime() + 14 * 86400000);
  return {
    template: 'classic',
    invoiceNumber: 'INV-1001',
    issueDate: today.toISOString().slice(0, 10),
    dueDate: due.toISOString().slice(0, 10),
    currency: 'USD',
    fromName: 'Auris Studio',
    fromDetails: '120 Market Street\nhello@example.com',
    toName: 'Acme Client Ltd',
    toDetails: '45 King Road\nbilling@client.example',
    taxPercent: 0,
    discountPercent: 0,
    notes: 'Thank you for your business. Payment due within 14 days.',
    items: [
      { id: '1', description: 'Website design & responsive layout', quantity: 1, unitPrice: 1200 },
      { id: '2', description: 'SEO & performance audit', quantity: 2, unitPrice: 250 },
    ],
  };
}

function safeFormatter(currency: string): Intl.NumberFormat {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    });
  } catch {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    });
  }
}

/** jsPDF's built-in Helvetica font drops some Unicode symbols (like ₦, ₩, ₹); fall back to ASCII code when needed. */
function formatForPdf(value: number, currency: string, fmt: Intl.NumberFormat): string {
  const formatted = fmt.format(value);
  const hasNonLatin = /[^\x00-\xFF]/.test(formatted);
  if (!hasNonLatin) return formatted;
  const plain = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: currency === 'JPY' || currency === 'KRW' ? 0 : 2,
    maximumFractionDigits: currency === 'JPY' || currency === 'KRW' ? 0 : 2,
  }).format(value);
  return `${currency} ${plain}`;
}

export function InvoiceMaker() {
  const { consumeHandoff } = useToolHandoff();
  const [draft, setDraft] = useLocalStorage<InvoiceDraft>('kitbox-invoice-draft', getDefaultDraft());
  const [signatureData, setSignatureData] = useState<string | null>(null);

  const template: InvoiceTemplate =
    draft.template === 'modern' || draft.template === 'minimal' ? draft.template : 'classic';

  useEffect(() => {
    const incoming = consumeHandoff('invoice-maker', 'signature');
    if (incoming) {
      setSignatureData(incoming.data);
    }
  }, [consumeHandoff]);

  const totals = useMemo(
    () => calculateInvoiceTotals(draft.items, draft.taxPercent, draft.discountPercent),
    [draft.items, draft.taxPercent, draft.discountPercent]
  );

  const fmt = useMemo(() => safeFormatter(draft.currency || 'USD'), [draft.currency]);

  const updateField = <K extends keyof InvoiceDraft>(key: K, value: InvoiceDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const updateItem = (id: string, patch: Partial<InvoiceLineItem>) => {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const addItem = () => {
    setDraft((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { id: String(Date.now()), description: '', quantity: 1, unitPrice: 0 },
      ],
    }));
  };

  const removeItem = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.length > 1 ? prev.items.filter((i) => i.id !== id) : prev.items,
    }));
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const margin = 48;
    const contentW = pageW - margin * 2;
    const currency = draft.currency || 'USD';
    const pdfFmt = (val: number) => formatForPdf(val, currency, fmt);
    let y = 58;

    if (template === 'modern') {
      // Crisp blue top header banner
      doc.setFillColor(37, 99, 235);
      doc.rect(0, 0, pageW, 112, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(24);
      doc.setTextColor(255, 255, 255);
      doc.text('INVOICE', margin, 58);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(219, 234, 254);
      doc.text(draft.fromName || '', margin, 78);

      doc.setTextColor(255, 255, 255);
      doc.text(`Invoice #: ${draft.invoiceNumber}`, pageW - margin, 48, { align: 'right' });
      doc.text(`Issued: ${draft.issueDate}`, pageW - margin, 64, { align: 'right' });
      doc.text(`Due: ${draft.dueDate}`, pageW - margin, 80, { align: 'right' });
      y = 148;
    } else if (template === 'minimal') {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(20);
      doc.setTextColor(15, 23, 42);
      doc.text('Invoice', margin, y);

      doc.setFontSize(9.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`#${draft.invoiceNumber}`, pageW - margin, y - 10, { align: 'right' });
      doc.text(`Issued ${draft.issueDate}  ·  Due ${draft.dueDate}`, pageW - margin, y + 6, {
        align: 'right',
      });
      y += 24;
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.75);
      doc.line(margin, y, pageW - margin, y);
      y += 28;
    } else {
      // Classic
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(15, 23, 42);
      doc.text('INVOICE', margin, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(71, 85, 105);
      doc.text(`Invoice #: ${draft.invoiceNumber}`, pageW - margin, y - 10, { align: 'right' });
      doc.text(`Issued: ${draft.issueDate}`, pageW - margin, y + 4, { align: 'right' });
      doc.text(`Due: ${draft.dueDate}`, pageW - margin, y + 18, { align: 'right' });
      y += 46;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(template === 'modern' ? 37 : 100, template === 'modern' ? 99 : 116, template === 'modern' ? 235 : 139);
    doc.text('FROM', margin, y);
    doc.text('BILL TO', pageW / 2 + 12, y);

    y += 15;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(draft.fromName || '-', margin, y);
    doc.text(draft.toName || '-', pageW / 2 + 12, y);

    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    const fromLines = (draft.fromDetails || '').split('\n');
    const toLines = (draft.toDetails || '').split('\n');
    const maxInfoLines = Math.max(fromLines.length, toLines.length);
    for (let i = 0; i < maxInfoLines; i++) {
      if (fromLines[i]) doc.text(fromLines[i], margin, y + i * 13);
      if (toLines[i]) doc.text(toLines[i], pageW / 2 + 12, y + i * 13);
    }

    y += maxInfoLines * 13 + 28;
    if (template === 'modern') {
      doc.setFillColor(239, 246, 255);
      doc.rect(margin, y, contentW, 26, 'F');
      doc.setTextColor(30, 64, 175);
    } else if (template === 'minimal') {
      doc.setDrawColor(15, 23, 42);
      doc.setLineWidth(1);
      doc.line(margin, y + 22, pageW - margin, y + 22);
      doc.setTextColor(71, 85, 105);
    } else {
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, y, contentW, 24, 'F');
      doc.setTextColor(51, 65, 85);
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    const hdrY = template === 'minimal' ? y + 14 : y + 16;
    doc.text('Description', margin + (template === 'minimal' ? 0 : 10), hdrY);
    doc.text('Qty', pageW - margin - 170, hdrY, { align: 'right' });
    doc.text('Rate', pageW - margin - 95, hdrY, { align: 'right' });
    doc.text('Amount', pageW - margin - (template === 'minimal' ? 0 : 10), hdrY, { align: 'right' });

    y += 40;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    for (const item of draft.items) {
      const lineTotal = Math.max(0, item.quantity) * Math.max(0, item.unitPrice);
      const desc = doc.splitTextToSize(item.description || 'Item', contentW - 230);
      doc.text(desc, margin + (template === 'minimal' ? 0 : 10), y);
      doc.text(String(item.quantity), pageW - margin - 170, y, { align: 'right' });
      doc.text(pdfFmt(item.unitPrice), pageW - margin - 95, y, { align: 'right' });
      doc.text(pdfFmt(lineTotal), pageW - margin - (template === 'minimal' ? 0 : 10), y, { align: 'right' });
      y += Math.max(1, desc.length) * 14 + 10;
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.5);
      doc.line(margin, y - 10, pageW - margin, y - 10);
    }

    y += 14;
    const sumX = pageW - margin - 175;
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text('Subtotal', sumX, y);
    doc.text(pdfFmt(totals.subtotal), pageW - margin - (template === 'minimal' ? 0 : 10), y, { align: 'right' });
    if (draft.discountPercent > 0) {
      y += 18;
      doc.text(`Discount (${draft.discountPercent}%)`, sumX, y);
      doc.text(`-${pdfFmt(totals.discountAmount)}`, pageW - margin - (template === 'minimal' ? 0 : 10), y, {
        align: 'right',
      });
    }
    if (draft.taxPercent > 0) {
      y += 18;
      doc.text(`Tax (${draft.taxPercent}%)`, sumX, y);
      doc.text(pdfFmt(totals.taxAmount), pageW - margin - (template === 'minimal' ? 0 : 10), y, {
        align: 'right',
      });
    }

    y += 18;
    if (template === 'modern') {
      doc.setFillColor(37, 99, 235);
      doc.roundedRect(sumX - 12, y - 6, pageW - margin - (sumX - 12), 32, 5, 5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(255, 255, 255);
      doc.text('Total Due', sumX, y + 14);
      doc.text(pdfFmt(totals.total), pageW - margin - 10, y + 14, { align: 'right' });
      y += 38;
    } else {
      y += 8;
      if (template === 'minimal') {
        doc.setDrawColor(15, 23, 42);
        doc.line(sumX, y - 14, pageW - margin, y - 14);
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12.5);
      doc.setTextColor(15, 23, 42);
      doc.text('Total Due', sumX, y);
      doc.text(pdfFmt(totals.total), pageW - margin - (template === 'minimal' ? 0 : 10), y, {
        align: 'right',
      });
      y += 20;
    }

    if (signatureData) {
      y += 22;
      try {
        doc.addImage(signatureData, 'PNG', margin, y, 160, 56);
        y += 66;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text('Authorized Signature', margin, y);
      } catch {
        // Ignore malformed signature image
      }
    }

    if (draft.notes.trim()) {
      y += 32;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(100, 116, 139);
      const wrapped = doc.splitTextToSize(draft.notes, contentW);
      doc.text(wrapped, margin, y);
    }

    doc.save(`${draft.invoiceNumber || 'invoice'}.pdf`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Simple Invoice Maker
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Build clean itemized invoices with 3 PDF templates, 15 currencies, taxes, discounts, and optional signature.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={printCurrentView}
            className="glass-control inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-xl text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="glass-primary-btn inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl text-white cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Template selector */}
      <div className="glass-surface rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">PDF Template</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {TEMPLATES.find((t) => t.id === template)?.hint}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-200/60 dark:bg-slate-800/70">
          {TEMPLATES.map((tpl) => {
            const active = template === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                aria-pressed={active}
                onClick={() => updateField('template', tpl.id)}
                className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tpl.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 glass-surface rounded-2xl p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="inv-num" className="text-xs font-medium text-slate-500 dark:text-slate-400">Invoice #</label>
              <input
                id="inv-num"
                type="text"
                value={draft.invoiceNumber}
                onChange={(e) => updateField('invoiceNumber', e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="inv-date" className="text-xs font-medium text-slate-500 dark:text-slate-400">Issue Date</label>
              <input
                id="inv-date"
                type="date"
                value={draft.issueDate}
                onChange={(e) => updateField('issueDate', e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="inv-due" className="text-xs font-medium text-slate-500 dark:text-slate-400">Due Date</label>
              <input
                id="inv-due"
                type="date"
                value={draft.dueDate}
                onChange={(e) => updateField('dueDate', e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="inv-cur" className="text-xs font-medium text-slate-500 dark:text-slate-400">Currency</label>
              <select
                id="inv-cur"
                value={draft.currency}
                onChange={(e) => updateField('currency', e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
              >
                {CURRENCIES.map((cur) => (
                  <option key={cur.code} value={cur.code}>
                    {cur.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-slate-200/70 dark:border-slate-800 pt-5">
            <div className="space-y-2">
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">From</div>
              <input
                type="text"
                placeholder="Your name or business"
                value={draft.fromName}
                onChange={(e) => updateField('fromName', e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
              />
              <textarea
                rows={2}
                placeholder="Address, email, or tax ID"
                value={draft.fromDetails}
                onChange={(e) => updateField('fromDetails', e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="space-y-2">
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Bill To</div>
              <input
                type="text"
                placeholder="Client name or company"
                value={draft.toName}
                onChange={(e) => updateField('toName', e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
              />
              <textarea
                rows={2}
                placeholder="Client address or billing email"
                value={draft.toDetails}
                onChange={(e) => updateField('toDetails', e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-200/70 dark:border-slate-800 pt-5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Line Items</div>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add item
              </button>
            </div>

            <div className="space-y-2">
              {draft.items.map((item) => (
                <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    placeholder="Service or product description"
                    value={item.description}
                    onChange={(e) => updateItem(item.id, { description: e.target.value })}
                    className="col-span-12 sm:col-span-6 px-3 py-2 text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                  />
                  <input
                    type="number"
                    min={0}
                    step={1}
                    aria-label="Quantity"
                    value={item.quantity}
                    onChange={(e) => updateItem(item.id, { quantity: Number(e.target.value) })}
                    className="col-span-4 sm:col-span-2 px-3 py-2 text-sm font-mono tabular-nums bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                  />
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    aria-label="Unit price"
                    value={item.unitPrice}
                    onChange={(e) => updateItem(item.id, { unitPrice: Number(e.target.value) })}
                    className="col-span-6 sm:col-span-3 px-3 py-2 text-sm font-mono tabular-nums bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove line item"
                    className="col-span-2 sm:col-span-1 p-2 flex justify-center text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 border-t border-slate-200/70 dark:border-slate-800 pt-5 items-start">
            <div className="sm:col-span-7 space-y-3">
              <div className="space-y-1.5">
                <label htmlFor="inv-notes" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Payment Notes / Terms
                </label>
                <textarea
                  id="inv-notes"
                  rows={3}
                  value={draft.notes}
                  onChange={(e) => updateField('notes', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                />
              </div>

              {signatureData && (
                <div className="inline-flex flex-col gap-1.5 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-900/40">
                  <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
                    <span>Attached Signature</span>
                    <button
                      type="button"
                      onClick={() => setSignatureData(null)}
                      className="text-rose-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                  <img src={signatureData} alt="Invoice signature" className="h-12 w-auto object-contain bg-white rounded px-2" />
                </div>
              )}
            </div>

            <div className="sm:col-span-5 space-y-3 bg-slate-100/70 dark:bg-slate-800/50 rounded-xl p-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="inv-disc" className="text-xs text-slate-500 dark:text-slate-400">Discount (%)</label>
                  <input
                    id="inv-disc"
                    type="number"
                    min={0}
                    max={100}
                    value={draft.discountPercent}
                    onChange={(e) => updateField('discountPercent', Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-sm font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="inv-tax" className="text-xs text-slate-500 dark:text-slate-400">Tax / VAT (%)</label>
                  <input
                    id="inv-tax"
                    type="number"
                    min={0}
                    max={100}
                    step={0.25}
                    value={draft.taxPercent}
                    onChange={(e) => updateField('taxPercent', Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-sm font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Draft auto-saves locally in your browser.
              </div>
            </div>
          </div>
        </div>

        {/* Live PDF-style preview card */}
        <div className="xl:col-span-5 xl:sticky xl:top-20">
          <div className="rounded-2xl bg-white text-slate-900 shadow-lg border border-slate-200/90 overflow-hidden print:shadow-none">
            {template === 'modern' ? (
              <div className="bg-blue-600 text-white px-6 py-5 flex items-start justify-between gap-4">
                <div>
                  <div className="text-xl font-bold tracking-tight">INVOICE</div>
                  <div className="text-xs text-blue-100 mt-0.5 truncate max-w-[160px]">
                    {draft.fromName || 'Your Business'}
                  </div>
                </div>
                <div className="text-right text-[11px] leading-relaxed text-blue-50 font-mono">
                  <div>#{draft.invoiceNumber}</div>
                  <div>Issued: {draft.issueDate}</div>
                  <div>Due: {draft.dueDate}</div>
                </div>
              </div>
            ) : template === 'minimal' ? (
              <div className="px-6 pt-6 pb-4 border-b border-slate-200 flex items-baseline justify-between gap-4">
                <div className="text-xl font-normal tracking-tight text-slate-900">Invoice</div>
                <div className="text-right text-[11px] text-slate-500 font-mono">
                  <div>#{draft.invoiceNumber}</div>
                  <div>{draft.issueDate} → {draft.dueDate}</div>
                </div>
              </div>
            ) : (
              <div className="px-6 pt-6 pb-2 flex items-start justify-between gap-4">
                <div className="text-xl font-bold tracking-tight text-slate-900">INVOICE</div>
                <div className="text-right text-[11px] leading-relaxed text-slate-500 font-mono">
                  <div>#{draft.invoiceNumber}</div>
                  <div>Issued: {draft.issueDate}</div>
                  <div>Due: {draft.dueDate}</div>
                </div>
              </div>
            )}

            <div className="p-6 space-y-5 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-0.5 min-w-0">
                  <div
                    className={`text-[10px] font-semibold uppercase tracking-wider ${
                      template === 'modern' ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  >
                    From
                  </div>
                  <div className="font-semibold text-slate-900 truncate">{draft.fromName || '—'}</div>
                  <div className="text-slate-500 whitespace-pre-line leading-snug break-words">
                    {draft.fromDetails}
                  </div>
                </div>
                <div className="space-y-0.5 min-w-0">
                  <div
                    className={`text-[10px] font-semibold uppercase tracking-wider ${
                      template === 'modern' ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  >
                    Bill To
                  </div>
                  <div className="font-semibold text-slate-900 truncate">{draft.toName || '—'}</div>
                  <div className="text-slate-500 whitespace-pre-line leading-snug break-words">
                    {draft.toDetails}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div
                  className={`grid grid-cols-12 gap-2 px-2.5 py-1.5 text-[11px] font-semibold ${
                    template === 'modern'
                      ? 'bg-blue-50 text-blue-800 rounded'
                      : template === 'minimal'
                        ? 'px-0 border-b border-slate-900 text-slate-600'
                        : 'bg-slate-100 text-slate-700 rounded'
                  }`}
                >
                  <span className="col-span-6">Description</span>
                  <span className="col-span-2 text-right">Qty</span>
                  <span className="col-span-4 text-right">Amount</span>
                </div>
                <div className="divide-y divide-slate-100">
                  {draft.items.map((item) => {
                    const lineTotal = Math.max(0, item.quantity) * Math.max(0, item.unitPrice);
                    return (
                      <div
                        key={item.id}
                        className={`grid grid-cols-12 gap-2 py-2 ${
                          template === 'minimal' ? 'px-0' : 'px-2.5'
                        } text-slate-800`}
                      >
                        <span className="col-span-6 break-words">{item.description || 'Item'}</span>
                        <span className="col-span-2 text-right font-mono tabular-nums text-slate-500">
                          {item.quantity}
                        </span>
                        <span className="col-span-4 text-right font-mono tabular-nums">
                          {fmt.format(lineTotal)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 space-y-1 font-mono tabular-nums">
                <div className="flex justify-between text-slate-500">
                  <span className="font-sans">Subtotal</span>
                  <span>{fmt.format(totals.subtotal)}</span>
                </div>
                {draft.discountPercent > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span className="font-sans">Discount ({draft.discountPercent}%)</span>
                    <span>-{fmt.format(totals.discountAmount)}</span>
                  </div>
                )}
                {draft.taxPercent > 0 && (
                  <div className="flex justify-between text-slate-500">
                    <span className="font-sans">Tax ({draft.taxPercent}%)</span>
                    <span>{fmt.format(totals.taxAmount)}</span>
                  </div>
                )}
                <div
                  className={`flex justify-between items-center text-sm font-bold pt-2 mt-2 ${
                    template === 'modern'
                      ? 'bg-blue-600 text-white px-3 py-2 rounded-lg'
                      : template === 'minimal'
                        ? 'border-t border-slate-900 text-slate-900'
                        : 'border-t border-slate-200 text-slate-900'
                  }`}
                >
                  <span className="font-sans">Total Due</span>
                  <span>{fmt.format(totals.total)}</span>
                </div>
              </div>

              {signatureData && (
                <div className="pt-2 space-y-1">
                  <img src={signatureData} alt="Preview signature" className="h-10 w-auto object-contain" />
                  <div className="text-[10px] text-slate-400 border-t border-slate-200 w-36 pt-1">
                    Authorized Signature
                  </div>
                </div>
              )}

              {draft.notes.trim() && (
                <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed whitespace-pre-line">
                  {draft.notes}
                </div>
              )}
            </div>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center mt-2.5">
            Live preview · exported PDF matches the selected template.
          </p>
        </div>
      </div>
    </div>
  );
}
