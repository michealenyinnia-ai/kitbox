import type { SeoToolId } from './seoContent';

export type GuideId =
  | 'convert-heic-to-jpg-offline'
  | 'merge-pdf-without-uploading'
  | 'remove-image-background-free'
  | 'freelance-invoice-with-signature'
  | 'compare-world-time-zones-dst';

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface GuideContent {
  id: GuideId;
  shortTitle: string;
  h1: string;
  seoTitle: string;
  metaDescription: string;
  eyebrow: string;
  readingTime: string;
  updatedDate: string;
  intro: string;
  primaryTool: SeoToolId;
  primaryCtaLabel: string;
  relatedTools: SeoToolId[];
  sections: GuideSection[];
  faqs: GuideFaq[];
}

export const GUIDES_LIST: GuideContent[] = [
  {
    id: 'convert-heic-to-jpg-offline',
    shortTitle: 'Convert HEIC to JPG Offline',
    h1: 'Convert iPhone HEIC Photos to JPG Privately in Your Browser',
    seoTitle: 'Convert HEIC to JPG Offline in Browser | Kitbox',
    metaDescription:
      'Turn iPhone HEIC and HEIF photos into JPG, PNG, or WebP right in your browser. Batch convert multiple images privately and download them as one ZIP.',
    eyebrow: 'Images & Formats',
    readingTime: '3 min read',
    updatedDate: '2026-12-31',
    intro:
      'Modern iPhones save camera roll photos in HEIC format to conserve storage. While great on Apple devices, many job portals, Windows editors, and web forms still require JPG, PNG, or WebP. You can batch convert dozens of HEIC photos directly on your device without uploading a single image to an external server.',
    primaryTool: 'image-converter',
    primaryCtaLabel: 'Open Batch Image Converter',
    relatedTools: ['image-converter', 'image-resizer', 'background-remover'],
    sections: [
      {
        heading: 'Why HEIC files fail on older apps and upload forms',
        paragraphs: [
          'HEIC (High Efficiency Image Container) uses newer compression than JPEG, producing smaller files at similar visual quality. However, many government portals, email templates, and content management tools still reject .heic or .heif attachments.',
          'Converting to JPG solves universal compatibility, while WebP shrinks web images further and PNG preserves lossless transparency for graphics and screenshots.',
        ],
      },
      {
        heading: 'How to batch convert HEIC files and export a ZIP',
        paragraphs: [
          'With Kitbox running locally inside your browser tab, decoding happens on your own CPU using WebAssembly and the HTML Canvas API. Your photos never leave your phone or laptop.',
        ],
        bullets: [
          'Open the Batch Image & HEIC Converter and drop one or multiple .heic, .heif, PNG, or WebP files.',
          'Select JPG for wide compatibility, WebP for smaller web uploads, or PNG for lossless output.',
          'Adjust the quality slider and pick a backdrop color when converting transparent PNGs to JPG.',
          'Click Download All as ZIP to save every converted file in one archive, or download single files individually.',
        ],
      },
      {
        heading: 'Tip: Resize before publishing or emailing',
        paragraphs: [
          'Phone cameras routinely output 4000×3000 px photos that weigh several megabytes each. After converting, send the active image straight to Image Resizer to hit exact pixel targets or preset social dimensions without re-uploading.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Are my iPhone photos uploaded to a server when converting HEIC?',
        answer:
          'No. Conversion runs locally in your browser using client-side decoding and canvas encoding, so personal photos stay on your device.',
      },
      {
        question: 'Can I convert several HEIC photos at the same time?',
        answer:
          'Yes. Select or drag multiple images into the Batch Image & HEIC Converter, preview each file in the queue, and export them together as a ZIP archive.',
      },
    ],
  },
  {
    id: 'merge-pdf-without-uploading',
    shortTitle: 'Merge & Split PDFs Privately',
    h1: 'How to Merge & Split PDFs Without Uploading Them',
    seoTitle: 'Merge & Split PDFs Without Uploading | Kitbox',
    metaDescription:
      'Combine, reorder, or extract PDF pages directly on your device with no server uploads. Keep contracts, tax forms, and personal files completely private.',
    eyebrow: 'Documents & PDF',
    readingTime: '3 min read',
    updatedDate: '2026-12-31',
    intro:
      'Contracts, bank statements, medical records, and signed applications are among the most sensitive files you handle. Most free online PDF mergers ask you to upload them to a remote server before stitching them back together. Running the merge in your browser avoids that exposure entirely.',
    primaryTool: 'pdf-tools',
    primaryCtaLabel: 'Open PDF Merge & Split',
    relatedTools: ['pdf-tools', 'document-scanner', 'ocr-scanner'],
    sections: [
      {
        heading: 'The privacy risk of upload-based PDF utilities',
        paragraphs: [
          'When you drag a PDF onto a server-side converter, a copy traverses the internet and sits temporarily—or sometimes longer—on infrastructure you do not control. Even when services promise automatic deletion, keeping sensitive documents local is simpler and safer.',
          'Client-side PDF libraries parse, copy, and assemble PDF page trees directly in browser memory. Once you close the tab, nothing remains anywhere else.',
        ],
      },
      {
        heading: 'Steps to merge or extract PDF pages locally',
        paragraphs: [
          'Kitbox PDF Merge & Split handles both combining multiple files and pulling out specific page ranges from a single long packet.',
        ],
        bullets: [
          'Switch to Merge PDFs, then add two or more PDF files from your computer or phone.',
          'Reorder documents with the up and down controls until the final reading sequence matches what you need.',
          'Click Merge & Download PDF to save one combined document instantly.',
          'To pull out only certain pages (for example, pages 1, 3–5), switch to Split / Extract, enter the range, and export a clean subset PDF.',
        ],
      },
      {
        heading: 'Turn paper scans into a single clean packet',
        paragraphs: [
          'Need to include a paper receipt or ID page? Scan and flatten it first with Document Scanner, export the image or PDF, and combine it with your existing files right inside Kitbox.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is there a watermark added to merged or split PDFs?',
        answer:
          'No. Exported PDFs are clean, watermark-free documents built directly from your original pages.',
      },
      {
        question: 'Does merging PDFs work offline?',
        answer:
          'Yes. After Kitbox is loaded once or installed as a PWA, PDF merging and page extraction run locally without needing an active internet connection.',
      },
    ],
  },
  {
    id: 'remove-image-background-free',
    shortTitle: 'Remove Backgrounds Free',
    h1: 'Remove Image Backgrounds Free With No Watermark',
    seoTitle: 'Remove Image Backgrounds Free, No Watermark | Kitbox',
    metaDescription:
      'Erase photo backgrounds cleanly inside your browser with no watermark or sign-up. Export transparent PNGs for product listings, avatars, and slides.',
    eyebrow: 'Images & Cutouts',
    readingTime: '3 min read',
    updatedDate: '2026-12-31',
    intro:
      'Clean product photos, crisp profile avatars, and presentation stickers should not require a paid subscription or force a tiny low-resolution download. You can erase solid and studio backgrounds right inside your browser and export full transparent PNGs with no watermark.',
    primaryTool: 'background-remover',
    primaryCtaLabel: 'Open Background Remover',
    relatedTools: ['background-remover', 'image-resizer', 'image-converter'],
    sections: [
      {
        heading: 'When local cutout controls beat one-click auto erasers',
        paragraphs: [
          'Fully automated cloud tools often clip delicate edges on light products or lock full-resolution PNGs behind paywalls. With instant local color-tolerance and edge-softening sliders, you can see every pixel update immediately and protect fine subject details.',
          'Solid backdrops, studio sweeps, white product shots, and screenshots convert cleanly in seconds without waiting for a server queue.',
        ],
      },
      {
        heading: 'Tips for sharper transparent PNG cutouts',
        paragraphs: [
          'A few quick adjustments make the difference between a jagged edge and a studio-ready asset.',
        ],
        bullets: [
          'Sample the dominant background color directly by clicking on the backdrop canvas when available.',
          'Start with moderate tolerance so highlights on the subject remain intact, then raise it gradually to clear shadows.',
          'Add subtle edge smoothing (feathering) so curved objects blend naturally onto dark or colored slides.',
          'Export as PNG to keep transparency, then hand off to Image Resizer or Image Converter if you need WebP or fixed marketplace dimensions.',
        ],
      },
      {
        heading: 'Workflow idea for online sellers',
        paragraphs: [
          'Upload a product photo, erase the tabletop backdrop, swap in a crisp off-white or solid brand fill, and export at marketplace dimensions—all in one local browser workflow with zero monthly fees.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does Kitbox add a watermark or require an account to download?',
        answer:
          'No. You can download transparent PNG cutouts directly with no watermark, no sign-up, and no daily export cap.',
      },
      {
        question: 'What image formats work best with Background Remover?',
        answer:
          'PNG, JPG, and WebP images work seamlessly. For iPhone HEIC shots, convert them to PNG or JPG first in the Batch Image Converter.',
      },
    ],
  },
  {
    id: 'freelance-invoice-with-signature',
    shortTitle: 'PDF Invoice With Signature',
    h1: 'Create a Free PDF Invoice With Your Digital Signature',
    seoTitle: 'Create a Free PDF Invoice With Signature | Kitbox',
    metaDescription:
      'Build itemized freelance invoices with taxes, discounts, 15 currencies, and 3 templates. Add your drawn signature and export a print-ready PDF privately.',
    eyebrow: 'Business & Finance',
    readingTime: '3 min read',
    updatedDate: '2026-12-31',
    intro:
      'Freelancers, consultants, and small studios rarely need bloated accounting suites just to bill a client cleanly. With Kitbox, you can draw a transparent signature, send it directly into your invoice, pick from 3 polished PDF layouts, and export in 15 currencies—with drafts saved locally on your own device.',
    primaryTool: 'invoice-maker',
    primaryCtaLabel: 'Open Invoice Maker',
    relatedTools: ['invoice-maker', 'signature-pad', 'loan-calculator'],
    sections: [
      {
        heading: 'Essential fields every professional invoice should include',
        paragraphs: [
          'Clear invoices get paid faster because they leave no room for back-and-forth questions from accounts payable teams.',
        ],
        bullets: [
          'A unique invoice number (such as INV-1001), issue date, and explicit payment due date.',
          'Full sender and client details including billing email, address, and any required tax ID.',
          'Clear line-item descriptions with quantity, unit rate, currency code, and itemized subtotal.',
          'Optional percentage discount, tax or VAT rate, payment instructions, and an authorized signature.',
        ],
      },
      {
        heading: 'Attach your handwritten signature in two steps',
        paragraphs: [
          'Open Signature Pad first, draw your signature smoothly with a mouse, trackpad, or finger on mobile, and click the handoff button to send it straight into Invoice Maker. It attaches as a crisp transparent PNG and renders cleanly in your exported A4 PDF.',
        ],
      },
      {
        heading: 'Choose a layout that fits your client',
        paragraphs: [
          'Switch between Classic (structured slate ledger), Modern Accent (bold blue header banner and highlighted total due), and Minimal (airy hairline typography). The live preview mirrors the final PDF, and your latest draft auto-saves in browser local storage.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Which currencies are supported in Invoice Maker?',
        answer:
          'You can invoice in 15 global currencies including USD, EUR, GBP, CAD, AUD, NGN, ZAR, INR, JPY, SGD, CHF, BRL, MXN, AED, and KRW.',
      },
      {
        question: 'Where is my client and invoice data stored?',
        answer:
          'Your invoice draft is saved strictly in your browser local storage on your own device. Nothing is synced to a Kitbox server or third-party account.',
      },
    ],
  },
  {
    id: 'compare-world-time-zones-dst',
    shortTitle: 'Compare World Time Zones',
    h1: 'Schedule International Meetings Across DST Time Zones',
    seoTitle: 'Compare World Time Zones Across DST | Kitbox',
    metaDescription:
      'Plan remote meetings accurately across cities and Daylight Saving Time changes. Compare live local clocks side by side and calculate project dates fast.',
    eyebrow: 'Time & Planning',
    readingTime: '3 min read',
    updatedDate: '2026-12-31',
    intro:
      'Doing mental math for remote calls fails twice a year whenever regions enter or exit Daylight Saving Time on different Sundays. Using an IANA-aware world clock converter guarantees accurate local times for teams across the Americas, Europe, Africa, and Asia-Pacific.',
    primaryTool: 'timezone-converter',
    primaryCtaLabel: 'Open Time Zone Converter',
    relatedTools: ['timezone-converter', 'date-calculator', 'unit-converter'],
    sections: [
      {
        heading: 'Why fixed UTC offsets break during spring and autumn',
        paragraphs: [
          'Cities do not switch clocks on the same date. For example, New York and London spend several weeks each year offset by four hours instead of the usual five, while locations like Lagos, Tokyo, and Singapore stay on standard time year-round.',
          'Always pick a city or IANA time zone (such as America/New_York or Europe/London) instead of typing a static offset like UTC-5.',
        ],
      },
      {
        heading: 'How to spot fair meeting overlap quickly',
        paragraphs: [
          'Open Time Zone Converter, choose your base city and target date, and add everyone attending the call. Instantly scan which local hours fall comfortably inside each person’s working day.',
        ],
        bullets: [
          'Check the exact future meeting date so seasonal DST shifts are already factored in.',
          'Compare working-hour overlap for distributed hubs like San Francisco, New York, London, Lagos, Berlin, and Tokyo.',
          'Copy the formatted schedule summary directly into your calendar invite or team chat.',
        ],
      },
      {
        heading: 'Combine with business-day deadline planning',
        paragraphs: [
          'When coordinating launches or deliverables across borders, pair Time Zone Converter with Date & Age Calculator to count exact calendar days or weekday spans between milestones.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does the Time Zone Converter account for Daylight Saving Time automatically?',
        answer:
          'Yes. It uses your browser’s built-in Intl time zone database, so historical and upcoming DST transitions are calculated automatically for any selected date.',
      },
      {
        question: 'Can I compare more than two cities at once?',
        answer:
          'Yes. You can keep multiple cities visible side by side and shift the meeting date or time once to see every location update immediately.',
      },
    ],
  },
];

export const GUIDE_BY_ID: Record<GuideId, GuideContent> = GUIDES_LIST.reduce(
  (acc, guide) => {
    acc[guide.id] = guide;
    return acc;
  },
  {} as Record<GuideId, GuideContent>
);
