import type { ToolId } from '../data/tools';

const prefetched = new Set<ToolId>();

const TOOL_LOADERS: Record<ToolId, () => Promise<unknown>> = {
  'background-remover': () => import('../components/tools/BackgroundRemover'),
  'qr-studio': () => import('../components/tools/QrStudio'),
  'document-scanner': () => import('../components/tools/DocumentScanner'),
  'ocr-scanner': () => import('../components/tools/OcrScanner'),
  'scientific-calculator': () => import('../components/tools/ScientificCalculator'),
  'loan-calculator': () => import('../components/tools/LoanCalculator'),
  'money-calculators': () => import('../components/tools/MoneyCalculators'),
  'bmi-calculator': () => import('../components/tools/BmiCalculator'),
  'unit-converter': () => import('../components/tools/UnitConverter'),
  'date-calculator': () => import('../components/tools/DateCalculator'),
  'password-generator': () => import('../components/tools/PasswordGenerator'),
  'text-counter': () => import('../components/tools/TextCounter'),
  'image-resizer': () => import('../components/tools/ImageResizer'),
  'color-studio': () => import('../components/tools/ColorStudio'),
  'json-formatter': () => import('../components/tools/JsonFormatter'),
  'encode-studio': () => import('../components/tools/EncodeStudio'),
  'random-tools': () => import('../components/tools/RandomTools'),
  'pdf-tools': () => import('../components/tools/PdfTools'),
  'image-converter': () => import('../components/tools/ImageConverter'),
  'timezone-converter': () => import('../components/tools/TimezoneConverter'),
  'markdown-editor': () => import('../components/tools/MarkdownEditor'),
  'diff-checker': () => import('../components/tools/DiffChecker'),
  'invoice-maker': () => import('../components/tools/InvoiceMaker'),
  'signature-pad': () => import('../components/tools/SignaturePad'),
};

/**
 * Warms a lazy tool chunk on hover/focus so navigation feels instant
 * while keeping initial bundle splitting intact.
 */
export function prefetchTool(id: ToolId): void {
  if (prefetched.has(id)) return;
  prefetched.add(id);
  const loader = TOOL_LOADERS[id];
  if (loader) {
    void loader().catch(() => {
      prefetched.delete(id);
    });
  }
}
