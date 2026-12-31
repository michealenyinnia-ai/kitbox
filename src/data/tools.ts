import {
  Scissors,
  QrCode,
  ScanLine,
  FileText,
  Calculator,
  Landmark,
  Receipt,
  ArrowLeftRight,
  CalendarClock,
  KeyRound,
  AlignLeft,
  ImageDown,
  Palette,
  Braces,
  HeartPulse,
  Binary,
  Shuffle,
  FileStack,
  RefreshCw,
  Globe,
  FileCode2,
  GitCompareArrows,
  FileSpreadsheet,
  PenTool,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type ToolCategory = 'scanners' | 'calculators' | 'converters' | 'utilities';

export type ToolId =
  | 'background-remover'
  | 'qr-studio'
  | 'document-scanner'
  | 'ocr-scanner'
  | 'scientific-calculator'
  | 'loan-calculator'
  | 'money-calculators'
  | 'bmi-calculator'
  | 'unit-converter'
  | 'date-calculator'
  | 'password-generator'
  | 'text-counter'
  | 'image-resizer'
  | 'color-studio'
  | 'json-formatter'
  | 'encode-studio'
  | 'random-tools'
  | 'pdf-tools'
  | 'image-converter'
  | 'timezone-converter'
  | 'markdown-editor'
  | 'diff-checker'
  | 'invoice-maker'
  | 'signature-pad';

export interface ToolDefinition {
  id: ToolId;
  name: string;
  shortName: string;
  category: ToolCategory;
  description: string;
  keywords: string[];
  icon: LucideIcon;
  featured?: boolean;
}

export interface CategoryMeta {
  id: ToolCategory;
  label: string;
  shortLabel: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'scanners', label: 'Scanners & Media', shortLabel: 'Scanners' },
  { id: 'calculators', label: 'Calculators', shortLabel: 'Calculators' },
  { id: 'converters', label: 'Converters & Dates', shortLabel: 'Converters' },
  { id: 'utilities', label: 'Everyday Utilities', shortLabel: 'Utilities' },
];

export const SAMPLE_ASSETS = {
  headphones: '/src/assets/images/sample_headphones_1798361428819.jpg',
  sneaker: '/src/assets/images/sample_sneaker_1798361429054.jpg',
  mug: '/src/assets/images/sample_ceramic_mug_1798361429327.jpg',
  receipt: '/src/assets/images/sample_receipt_1798361429485.jpg',
} as const;

export const TOOLS: ToolDefinition[] = [
  {
    id: 'background-remover',
    name: 'Image Background Remover',
    shortName: 'Background Remover',
    category: 'scanners',
    description: 'Remove backgrounds cleanly in your browser with edge smoothing, brush touch-up, and backdrop presets.',
    keywords: ['bg', 'remove', 'cutout', 'transparent', 'png', 'photo', 'image', 'eraser', 'backdrop'],
    icon: Scissors,
    featured: true,
  },
  {
    id: 'qr-studio',
    name: 'QR Scanner & Generator',
    shortName: 'QR Studio',
    category: 'scanners',
    description: 'Scan QR codes with your camera or an uploaded image, and generate custom downloadable QR codes.',
    keywords: ['barcode', 'qr', 'camera', 'scan', 'code', 'url', 'wifi', 'generator'],
    icon: QrCode,
  },
  {
    id: 'document-scanner',
    name: 'Document Scanner',
    shortName: 'Document Scanner',
    category: 'scanners',
    description: 'Capture or upload receipts and documents, apply crisp scan filters, rotate, and export as PDF.',
    keywords: ['pdf', 'scan', 'receipt', 'paper', 'crop', 'grayscale', 'filter', 'camera'],
    icon: ScanLine,
  },
  {
    id: 'ocr-scanner',
    name: 'Text Scanner (OCR)',
    shortName: 'Text Scanner',
    category: 'scanners',
    description: 'Extract editable text from receipts, screenshots, and photographed pages directly on your device.',
    keywords: ['ocr', 'text', 'image to text', 'receipt', 'copy', 'extract', 'scan'],
    icon: FileText,
  },
  {
    id: 'scientific-calculator',
    name: 'Scientific Calculator',
    shortName: 'Calculator',
    category: 'calculators',
    description: 'Full keypad and keyboard scientific calculator with trig, exponents, logarithms, and saved tape history.',
    keywords: ['math', 'calc', 'sin', 'cos', 'log', 'sqrt', 'history', 'standard'],
    icon: Calculator,
  },
  {
    id: 'loan-calculator',
    name: 'Loan & Mortgage Calculator',
    shortName: 'Loan & Mortgage',
    category: 'calculators',
    description: 'Estimate monthly payments, total interest, payoff split, and full year-by-year amortization schedule.',
    keywords: ['mortgage', 'apr', 'interest', 'finance', 'house', 'auto', 'payment', 'amortization'],
    icon: Landmark,
  },
  {
    id: 'money-calculators',
    name: 'Tip, Discount & Tax',
    shortName: 'Money & Tax',
    category: 'calculators',
    description: 'Split restaurant bills with tip, compute sale discounts and VAT, percentage change, and compound growth.',
    keywords: ['tip', 'split', 'bill', 'vat', 'sales tax', 'discount', 'percent', 'compound'],
    icon: Receipt,
  },
  {
    id: 'bmi-calculator',
    name: 'BMI Calculator',
    shortName: 'BMI Calculator',
    category: 'calculators',
    description: 'Calculate body mass index in metric or imperial units with category scale and healthy weight range.',
    keywords: ['bmi', 'health', 'weight', 'height', 'body', 'metric', 'imperial'],
    icon: HeartPulse,
  },
  {
    id: 'unit-converter',
    name: 'Unit Converter',
    shortName: 'Unit Converter',
    category: 'converters',
    description: 'Instant conversion across length, weight, temperature, area, volume, speed, data storage, and time.',
    keywords: ['length', 'weight', 'mass', 'celsius', 'fahrenheit', 'bytes', 'miles', 'km', 'metric'],
    icon: ArrowLeftRight,
  },
  {
    id: 'date-calculator',
    name: 'Date & Age Calculator',
    shortName: 'Date & Age',
    category: 'converters',
    description: 'Find exact age, days and business days between dates, or add and subtract days from any date.',
    keywords: ['age', 'birthday', 'days', 'weeks', 'duration', 'calendar', 'difference', 'time'],
    icon: CalendarClock,
  },
  {
    id: 'password-generator',
    name: 'Password & PIN Generator',
    shortName: 'Passwords',
    category: 'utilities',
    description: 'Generate cryptographically strong passwords and numeric PINs with entropy strength feedback.',
    keywords: ['security', 'pin', 'passphrase', 'random', 'crypto', 'strong', 'secret'],
    icon: KeyRound,
  },
  {
    id: 'text-counter',
    name: 'Word & Character Counter',
    shortName: 'Text Tools',
    category: 'utilities',
    description: 'Count words, characters, sentences, and reading time, plus quick case conversion and cleanup.',
    keywords: ['words', 'characters', 'uppercase', 'lowercase', 'slug', 'reading time', 'writing'],
    icon: AlignLeft,
  },
  {
    id: 'image-resizer',
    name: 'Image Resizer & Compressor',
    shortName: 'Image Resizer',
    category: 'utilities',
    description: 'Resize dimensions with aspect lock and compress photos to JPEG, WebP, or PNG with live size savings.',
    keywords: ['resize', 'compress', 'webp', 'jpeg', 'shrink', 'optimize', 'photo', 'kb'],
    icon: ImageDown,
  },
  {
    id: 'color-studio',
    name: 'Color Picker & Contrast',
    shortName: 'Color Studio',
    category: 'utilities',
    description: 'Convert between HEX, RGB, and HSL, check WCAG AA/AAA text contrast, and save palette swatches.',
    keywords: ['hex', 'rgb', 'hsl', 'wcag', 'contrast', 'accessibility', 'palette', 'swatch'],
    icon: Palette,
  },
  {
    id: 'json-formatter',
    name: 'JSON Formatter & Validator',
    shortName: 'JSON Tools',
    category: 'utilities',
    description: 'Beautify, minify, validate syntax errors, and inspect formatted JSON payloads with one-click copy.',
    keywords: ['json', 'format', 'minify', 'validate', 'pretty', 'developer', 'parse'],
    icon: Braces,
  },
  {
    id: 'encode-studio',
    name: 'Base64 & URL Encoder',
    shortName: 'Encoder / Decoder',
    category: 'utilities',
    description: 'Encode or decode Base64 (UTF-8 safe) and URL query strings instantaneously in your browser.',
    keywords: ['base64', 'url', 'encode', 'decode', 'uri', 'escape', 'developer'],
    icon: Binary,
  },
  {
    id: 'random-tools',
    name: 'UUID & Random Picker',
    shortName: 'UUID & Random',
    category: 'utilities',
    description: 'Generate secure UUID v4 strings, roll random numbers, flip a coin, or pick a random item from a list.',
    keywords: ['uuid', 'guid', 'random', 'dice', 'coin', 'flip', 'picker', 'number', 'decision'],
    icon: Shuffle,
  },
  {
    id: 'pdf-tools',
    name: 'PDF Merge & Split',
    shortName: 'PDF Tools',
    category: 'scanners',
    description: 'Combine multiple PDFs, reorder files, or extract and rotate specific page ranges privately in your browser.',
    keywords: ['pdf', 'merge', 'combine', 'split', 'extract', 'rotate', 'pages', 'document'],
    icon: FileStack,
  },
  {
    id: 'image-converter',
    name: 'Image Format Converter',
    shortName: 'Format Converter',
    category: 'utilities',
    description: 'Convert HEIC (iPhone photos), PNG, JPG, WebP, GIF, and BMP files to PNG, JPEG, or WebP on your device.',
    keywords: ['heic', 'convert', 'webp', 'png', 'jpg', 'jpeg', 'iphone', 'format', 'image'],
    icon: RefreshCw,
  },
  {
    id: 'timezone-converter',
    name: 'Time Zone Converter & World Clock',
    shortName: 'Time Zones',
    category: 'converters',
    description: 'Convert meeting times across DST-aware IANA time zones and keep a live world clock board.',
    keywords: ['timezone', 'time zone', 'world clock', 'utc', 'gmt', 'est', 'pst', 'meeting', 'convert'],
    icon: Globe,
  },
  {
    id: 'markdown-editor',
    name: 'Markdown Editor & Preview',
    shortName: 'Markdown',
    category: 'utilities',
    description: 'Write Markdown with live safe preview, tables, checklists, and code blocks, then export .md or .html.',
    keywords: ['markdown', 'md', 'preview', 'editor', 'html', 'readme', 'writer', 'notes'],
    icon: FileCode2,
  },
  {
    id: 'diff-checker',
    name: 'Text Diff Checker',
    shortName: 'Diff Checker',
    category: 'utilities',
    description: 'Compare two versions of text, code, or config side by side to spot every added or removed line.',
    keywords: ['diff', 'compare', 'text', 'code', 'merge', 'changes', 'patch', 'developer'],
    icon: GitCompareArrows,
  },
  {
    id: 'invoice-maker',
    name: 'Simple Invoice Maker',
    shortName: 'Invoice Maker',
    category: 'utilities',
    description: 'Build clean itemized invoices with taxes, discounts, and optional signature—exported directly to PDF.',
    keywords: ['invoice', 'billing', 'pdf', 'receipt', 'freelance', 'estimate', 'tax', 'quote'],
    icon: FileSpreadsheet,
  },
  {
    id: 'signature-pad',
    name: 'Signature Pad',
    shortName: 'Signature Pad',
    category: 'utilities',
    description: 'Draw a digital signature with mouse, touch, or stylus and save a transparent PNG or attach to invoices.',
    keywords: ['signature', 'sign', 'draw', 'png', 'transparent', 'esign', 'autograph', 'pad'],
    icon: PenTool,
  },
];

export function getToolById(id: ToolId): ToolDefinition {
  return TOOLS.find((t) => t.id === id) ?? TOOLS[0];
}

export function getCategoryLabel(category: ToolCategory): string {
  return CATEGORIES.find((c) => c.id === category)?.label ?? category;
}
