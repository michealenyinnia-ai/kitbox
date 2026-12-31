/**
 * Pure TypeScript SEO copy for Kitbox public pages (homepage, categories, and all 17 tools).
 * Contains zero React/icon imports so it runs safely in both Vite browser bundles and Node prerendering.
 */

export type SeoCategoryId = 'scanners' | 'calculators' | 'converters' | 'utilities';

export type SeoToolId =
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

export interface SeoFaq {
  question: string;
  answer: string;
}

export interface ToolSeoEntry {
  id: SeoToolId;
  name: string;
  shortName: string;
  category: SeoCategoryId;
  seoTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  overview: string;
  useCases: string[];
  steps: string[];
  faqs: SeoFaq[];
  relatedTools: SeoToolId[];
  schemaCategory: string;
}

export interface CategorySeoEntry {
  id: SeoCategoryId;
  label: string;
  shortLabel: string;
  seoTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  overview: string;
}

export const HOME_SEO = {
  seoTitle: 'Kitbox — Free Scanners, Calculators & Everyday Tools',
  metaDescription:
    'Remove image backgrounds, scan QR codes and documents, calculate loans and BMI, convert units, and format JSON privately in your browser with Kitbox.',
  h1: 'Every scanner, calculator, and everyday tool in one place.',
  intro:
    'Fast, privacy-first browser tools with zero sign-ups. Files and photos stay directly on your device.',
  overview:
    'Kitbox brings 24 practical web utilities into one clean workspace created by Auris Technologies. Every tool processes your images, PDFs, documents, calculations, and text locally inside your browser so nothing sensitive is uploaded to a remote server.',
  faqs: [
    {
      question: 'Are Kitbox tools free to use without an account?',
      answer:
        'Yes. All 24 scanners, PDF tools, calculators, converters, and everyday utilities open immediately in your browser with no sign-up required.',
    },
    {
      question: 'Do my photos or files get uploaded to a server?',
      answer:
        'No. Image background removal, resizing, PDF document scanning, QR decoding, calculations, and formatting run locally in your browser. The OCR tool downloads its language model on first run and then reads text locally.',
    },
    {
      question: 'Can I use Kitbox offline?',
      answer:
        'Yes. Kitbox supports installation as a Progressive Web App (PWA) so core tools and assets stay cached for fast repeat visits and offline use.',
    },
  ] as SeoFaq[],
};

export const CATEGORY_SEO_LIST: CategorySeoEntry[] = [
  {
    id: 'scanners',
    label: 'Scanners & Media',
    shortLabel: 'Scanners',
    seoTitle: 'Scanners & Media Tools — Kitbox',
    metaDescription:
      'Remove image backgrounds, scan and generate QR codes, turn photos into PDF scans, and extract text with OCR directly in your browser.',
    h1: 'Scanners & Media Tools',
    intro:
      'Cut out image backgrounds, read and build QR codes, clean up photographed receipts into PDFs, and extract editable text without uploading files.',
    overview:
      'All five Kitbox scanner, PDF, and media utilities use browser canvas, WebAssembly, and optional camera access so personal receipts, PDFs, IDs, and product photos stay on your device.',
  },
  {
    id: 'calculators',
    label: 'Calculators',
    shortLabel: 'Calculators',
    seoTitle: 'Online Calculators for Math, Loans & BMI — Kitbox',
    metaDescription:
      'Run scientific equations, estimate loan and mortgage payments, split bills with tip and tax, and calculate BMI in metric or imperial units.',
    h1: 'Calculators',
    intro:
      'Fast, accurate calculators for everyday math, loans and mortgages, bill splitting, tax, compound growth, and body mass index.',
    overview:
      'Each Kitbox calculator updates instantly as you type, supports keyboard-friendly workflows, and keeps optional calculation tape history only in your local browser storage.',
  },
  {
    id: 'converters',
    label: 'Converters & Dates',
    shortLabel: 'Converters',
    seoTitle: 'Unit, Date & Time Zone Converters — Kitbox',
    metaDescription:
      'Convert length, weight, temperature, volume, speed, area, and data units, calculate exact ages and dates, or compare global time zones.',
    h1: 'Converters & Dates',
    intro:
      'Convert measurements across eight unit categories, calculate exact ages and business days, and compare DST-aware world time zones.',
    overview:
      'Built for quick everyday lookups, Kitbox converter tools give instant bidirectional results without pop-ups, accounts, or multi-step forms.',
  },
  {
    id: 'utilities',
    label: 'Everyday Utilities',
    shortLabel: 'Utilities',
    seoTitle: 'Everyday Text, Image & Developer Utilities — Kitbox',
    metaDescription:
      'Generate strong passwords, count words, resize and compress images, check WCAG color contrast, format JSON, encode Base64/URLs, and pick UUIDs.',
    h1: 'Everyday Utilities',
    intro:
      'Twelve practical browser utilities for security, writing, image conversion, PDF invoicing, signatures, design contrast, JSON, diffs, and Markdown.',
    overview:
      'Whether you are converting HEIC photos, checking accessible color contrast, comparing text diffs, previewing Markdown, generating invoices, or creating cryptographic passwords, everything executes instantaneously client-side.',
  },
];

export const TOOL_SEO_LIST: ToolSeoEntry[] = [
  {
    id: 'background-remover',
    name: 'Image Background Remover',
    shortName: 'Background Remover',
    category: 'scanners',
    seoTitle: 'Image Background Remover — Free Browser Cutout Tool | Kitbox',
    metaDescription:
      'Remove photo backgrounds privately in your browser with automatic border detection, tolerance and edge smoothing, erase/restore brushes, and backdrop presets.',
    h1: 'Image Background Remover',
    intro:
      'Cut out products, objects, and logos directly in your browser with transparent PNG export, touch-up brushes, and custom backdrops.',
    overview:
      'This tool analyzes border or matching color regions right on an HTML5 canvas to isolate your subject without uploading photos to a cloud service. Switch between Smart Edges and All Matching modes to handle enclosed areas like mug handles, refine hairlines or shadows with Erase and Restore brushes, compare against the original, and download a crisp PNG or WebP with transparency or a solid color backdrop.',
    useCases: [
      'Clean product photos on white or gradient backdrops for online listings',
      'Transparent PNG cutouts for logos, stickers, thumbnails, and slide decks',
      'Quick profile photo backdrop swaps directly in the browser',
    ],
    steps: [
      'Upload an image from your device, paste one from your clipboard (Ctrl/Cmd+V), or load one of the built-in sample photos.',
      'Choose Smart Edges for outer backdrops or All Matching to clear enclosed interior gaps of the same color.',
      'Adjust Color Tolerance and Edge Feathering to balance clean cutouts with fine object detail.',
      'Use the Erase or Restore brush if any small area needs manual touch-up, then preview with transparent checkerboard or preset backdrop colors.',
      'Click Download PNG or Save WebP to export your finished cutout locally.',
    ],
    faqs: [
      {
        question: 'Does the background remover send my images to a server?',
        answer:
          'No. All pixel analysis, brush edits, and PNG/WebP exports happen locally inside your browser tab using HTML5 canvas.',
      },
      {
        question: 'How do I remove a white background trapped inside a handle or loop?',
        answer:
          'Switch the removal mode from Smart Edges to All Matching so matching background pixels inside enclosed loops are cleared as well.',
      },
      {
        question: 'Can I paste a screenshot directly into the tool?',
        answer:
          'Yes. Copy any image to your clipboard and press Ctrl+V (Windows/Linux) or Cmd+V (macOS) while the Background Remover is open.',
      },
    ],
    relatedTools: ['image-resizer', 'document-scanner', 'ocr-scanner', 'color-studio'],
    schemaCategory: 'MultimediaApplication',
  },
  {
    id: 'qr-studio',
    name: 'QR Scanner & Generator',
    shortName: 'QR Studio',
    category: 'scanners',
    seoTitle: 'QR Scanner & Generator — Camera & Image Tool | Kitbox',
    metaDescription:
      'Scan QR codes using your camera or an uploaded image, and generate custom downloadable PNG QR codes for links, text, and Wi-Fi privately in your browser.',
    h1: 'QR Scanner & Generator',
    intro:
      'Decode QR codes from your camera or saved screenshots, and create crisp downloadable QR codes for URLs, plain text, and contact info.',
    overview:
      'Kitbox QR Studio pairs client-side decoding with fast QR code generation. Uploaded images and live camera frames are inspected directly on your device without sending scanned links or payloads to external servers, and generated codes can be customized in size and colors before saving.',
    useCases: [
      'Printable QR codes for menus, flyers, event tickets, and business cards',
      'Scanning QR codes from saved screenshots without a second device',
      'Static, non-expiring website or contact links encoded straight into PNG',
    ],
    steps: [
      'Choose Scan to upload an image containing a QR code or start your device camera to scan live.',
      'Copy the decoded content directly or open verified links safely.',
      'Switch to Generate to enter a URL, text note, or message, pick foreground/background colors and error correction, and adjust dimensions.',
      'Download the finished QR code as a crisp PNG image.',
    ],
    faqs: [
      {
        question: 'Can I scan a QR code from a screenshot instead of a camera?',
        answer:
          'Yes. Upload any PNG, JPEG, or WebP screenshot and QR Studio decodes it locally in your browser.',
      },
      {
        question: 'Do generated QR codes expire?',
        answer:
          'No. Generated codes encode your text or URL directly into the image pattern rather than routing through a redirect service, so they never expire.',
      },
    ],
    relatedTools: ['document-scanner', 'ocr-scanner', 'encode-studio', 'password-generator'],
    schemaCategory: 'UtilitiesApplication',
  },
  {
    id: 'document-scanner',
    name: 'Document Scanner',
    shortName: 'Document Scanner',
    category: 'scanners',
    seoTitle: 'Document Scanner to PDF — Free Private Web Tool | Kitbox',
    metaDescription:
      'Capture or upload receipts, notes, and pages, apply crisp black-and-white or high-contrast scan filters, rotate, and export a clean PDF right in your browser.',
    h1: 'Document Scanner',
    intro:
      'Turn photographed receipts, forms, and handwritten notes into clean, printable PDF scans without installing an app or uploading private paperwork.',
    overview:
      'Kitbox Document Scanner applies client-side image enhancement filters—such as crisp grayscale and high-contrast document modes—along with rotation and brightness controls so shadowy phone photos look clear on paper. Export single pages straight to PDF using local browser generation.',
    useCases: [
      'Cleaning up expense receipts and invoices before submitting reimbursements',
      'Turning whiteboard snapshots or handwritten notes into readable PDFs',
      'Archiving personal paperwork privately without cloud scanner apps',
    ],
    steps: [
      'Upload a photo of your document, capture one with your camera, or try the sample receipt.',
      'Rotate the page into the correct orientation.',
      'Pick a scan filter (Original, Grayscale, High Contrast, or Enhanced) and fine-tune brightness or contrast.',
      'Export and download the cleaned page as a PDF file.',
    ],
    faqs: [
      {
        question: 'Are scanned receipts or contracts uploaded anywhere?',
        answer:
          'No. Image filters and PDF generation run strictly in your browser using canvas and client-side PDF encoding.',
      },
      {
        question: 'Which image formats can I upload to scan?',
        answer:
          'Standard browser image formats including JPEG, PNG, and WebP work cleanly for document filtering and PDF export.',
      },
    ],
    relatedTools: ['ocr-scanner', 'background-remover', 'image-resizer', 'qr-studio'],
    schemaCategory: 'UtilitiesApplication',
  },
  {
    id: 'ocr-scanner',
    name: 'Text Scanner (OCR)',
    shortName: 'Text Scanner',
    category: 'scanners',
    seoTitle: 'Text Scanner (OCR) — Image to Text in Browser | Kitbox',
    metaDescription:
      'Extract editable text from receipts, screenshots, and photographed pages directly in your browser using local OCR with one-click copy and download.',
    h1: 'Text Scanner (OCR)',
    intro:
      'Pull editable, copyable text out of screenshots, printed pages, and photographed receipts directly on your device.',
    overview:
      'Powered by client-side Tesseract WebAssembly, Kitbox Text Scanner converts printed text in images into plain text right in your browser tab. On the first scan, it fetches the English language model once and then performs optical character recognition locally without transmitting your documents.',
    useCases: [
      'Copying text out of screenshots, PDFs, or locked web graphics',
      'Digitizing printed letters, book excerpts, and paper receipts',
      'Extracting serial numbers, codes, or addresses from photos',
    ],
    steps: [
      'Upload a sharp screenshot, receipt photo, or document image (or load the built-in sample receipt).',
      'Click Extract Text to run optical character recognition locally in your browser.',
      'Review and edit the recognized text inside the output panel.',
      'Copy the extracted text to your clipboard or download it as a .txt file.',
    ],
    faqs: [
      {
        question: 'Why does the first OCR run take a few extra seconds?',
        answer:
          'The first time you run Text Scanner, your browser downloads the English OCR language model. Subsequent scans run faster locally.',
      },
      {
        question: 'How can I get better text recognition accuracy?',
        answer:
          'Use well-lit, straight, high-contrast images with clear printed fonts and minimal blur or glare.',
      },
    ],
    relatedTools: ['document-scanner', 'text-counter', 'qr-studio', 'background-remover'],
    schemaCategory: 'UtilitiesApplication',
  },
  {
    id: 'scientific-calculator',
    name: 'Scientific Calculator',
    shortName: 'Calculator',
    category: 'calculators',
    seoTitle: 'Scientific Calculator with History — Kitbox',
    metaDescription:
      'Calculate everyday math, trigonometry, exponents, square roots, and logarithms with full keyboard support and saved local tape history.',
    h1: 'Scientific Calculator',
    intro:
      'A responsive keypad and keyboard-ready scientific calculator with trig, logarithms, powers, constants, and persistent calculation tape history.',
    overview:
      'Built for speed on desktop and mobile, this calculator safely evaluates mathematical expressions using trigonometric functions (degree or radian mode), powers, factorials, roots, percentages, and constants like pi and e. Your recent calculation tape stays saved locally in your browser so you can revisit or reuse results.',
    useCases: [
      'Homework, physics, and engineering trigonometry in degree or radian mode',
      'Checking multi-step expressions with parentheses and keyboard entry',
      'Reviewing recent totals using the saved local calculation tape',
    ],
    steps: [
      'Click keypad buttons or type numbers and operators directly on your keyboard.',
      'Toggle DEG or RAD when evaluating sine, cosine, or tangent functions.',
      'Press Enter or = to compute the result and record it in the tape history.',
      'Click any past entry in your tape history to recall its value or clear the history anytime.',
    ],
    faqs: [
      {
        question: 'Can I use my physical keyboard with the calculator?',
        answer:
          'Yes. Number keys, basic operators, parentheses, Enter to evaluate, Backspace to delete, and Escape to clear all work smoothly.',
      },
      {
        question: 'Is my calculation history synced anywhere?',
        answer:
          'No. Tape history is stored exclusively in your browser local storage on your device.',
      },
    ],
    relatedTools: ['loan-calculator', 'money-calculators', 'unit-converter', 'bmi-calculator'],
    schemaCategory: 'UtilitiesApplication',
  },
  {
    id: 'loan-calculator',
    name: 'Loan & Mortgage Calculator',
    shortName: 'Loan & Mortgage',
    category: 'calculators',
    seoTitle: 'Loan & Mortgage Calculator with Amortization — Kitbox',
    metaDescription:
      'Estimate monthly mortgage, auto, or personal loan payments, total interest paid, principal vs. interest split, and year-by-year amortization schedule.',
    h1: 'Loan & Mortgage Calculator',
    intro:
      'Estimate monthly repayments, total interest costs, principal-to-interest ratio, and an itemized year-by-year amortization schedule.',
    overview:
      'Enter your loan amount, annual interest rate (APR), and repayment term in years to immediately compare how rate or term changes affect your monthly budget and lifetime interest. Figures are informational estimates calculated using standard fixed-rate amortization math.',
    useCases: [
      'Comparing 15-year vs. 30-year mortgage monthly payments and interest',
      'Estimating auto loan or personal loan repayments before visiting a lender',
      'Checking how much principal is paid down each year in an amortization schedule',
    ],
    steps: [
      'Enter the total loan principal (after any down payment).',
      'Set the annual interest rate (APR) percentage.',
      'Choose the loan term in years.',
      'Review the monthly payment, total interest, payoff split bar, and yearly amortization table.',
    ],
    faqs: [
      {
        question: 'Does the monthly payment include property tax or insurance?',
        answer:
          'No. The figure shown covers principal and interest only using a fixed interest rate formula. Add local taxes, HOA fees, or insurance separately for a full housing budget.',
      },
      {
        question: 'Are these calculations financial advice?',
        answer:
          'No. Loan and mortgage projections are educational estimates; verify exact lender disclosures and terms before borrowing.',
      },
    ],
    relatedTools: ['money-calculators', 'scientific-calculator', 'date-calculator', 'bmi-calculator'],
    schemaCategory: 'FinanceApplication',
  },
  {
    id: 'money-calculators',
    name: 'Tip, Discount & Tax Calculator',
    shortName: 'Money & Tax',
    category: 'calculators',
    seoTitle: 'Tip, Discount, Tax & Compound Growth Calculator — Kitbox',
    metaDescription:
      'Split restaurant bills with tip, compute sale discounts and VAT/sales tax, check percentage change, and estimate compound growth in one tool.',
    h1: 'Tip, Discount & Tax',
    intro:
      'Quickly handle everyday money math: split dining bills with tip, calculate sale prices and VAT/sales tax, check percentage changes, and project compound growth.',
    overview:
      'Instead of bouncing between separate single-purpose pages, Kitbox groups common personal finance and shopping calculators into clean tabs with instant live updates as you type.',
    useCases: [
      'Splitting dinner checks evenly with custom tip percentages',
      'Calculating sale prices after discount plus local sales tax or VAT',
      'Measuring percentage increase/decrease or multi-year compound savings growth',
    ],
    steps: [
      'Select the calculation mode tab: Tip & Split, Discount & Tax, Percent Change, or Compound Growth.',
      'Enter your bill, item price, tax rate, or starting balance and growth inputs.',
      'Read the per-person total, final sale price, savings amount, percentage delta, or compounded total immediately.',
    ],
    faqs: [
      {
        question: 'Can I calculate tax either before or after a discount?',
        answer:
          'Yes. Enter the price, discount percentage, and tax/VAT rate to see the subtotal after discount, added tax, and final price.',
      },
      {
        question: 'How is bill splitting rounded?',
        answer:
          'The per-person figure splits the bill plus tip evenly across the number of diners you specify.',
      },
    ],
    relatedTools: ['loan-calculator', 'scientific-calculator', 'unit-converter', 'date-calculator'],
    schemaCategory: 'FinanceApplication',
  },
  {
    id: 'bmi-calculator',
    name: 'BMI Calculator',
    shortName: 'BMI Calculator',
    category: 'calculators',
    seoTitle: 'BMI Calculator (Metric & Imperial) — Kitbox',
    metaDescription:
      'Calculate body mass index (BMI) in metric (cm, kg) or imperial (ft/in, lb) units with category classification scale and reference healthy weight range.',
    h1: 'BMI Calculator',
    intro:
      'Check your body mass index in metric or imperial units with a clear visual category scale and reference healthy weight range for your height.',
    overview:
      'Kitbox BMI Calculator computes the standard adult BMI ratio (weight divided by height squared) in both metric (kilograms and centimeters) and imperial (pounds and feet/inches) units. Results are reference estimates for general awareness and do not account for muscle mass, bone density, age, or individual health history.',
    useCases: [
      'Quick adult BMI reference check in either metric or imperial units',
      'Viewing the standard reference weight range for a given height',
      'Comparing unit systems without converting feet/inches or pounds manually',
    ],
    steps: [
      'Pick Metric (cm / kg) or Imperial (ft, in / lb).',
      'Enter your current height and weight.',
      'Review your calculated BMI score, category position along the visual scale, and reference weight range.',
    ],
    faqs: [
      {
        question: 'Does BMI measure body fat directly?',
        answer:
          'No. BMI is a height-to-weight screening ratio and does not distinguish between muscle and fat mass. Consult a qualified healthcare professional for personalized assessment.',
      },
      {
        question: 'Is my height or weight data saved or shared?',
        answer:
          'No. Inputs are calculated instantaneously inside your browser session and are never transmitted anywhere.',
      },
    ],
    relatedTools: ['unit-converter', 'date-calculator', 'scientific-calculator', 'money-calculators'],
    schemaCategory: 'HealthApplication',
  },
  {
    id: 'unit-converter',
    name: 'Unit Converter',
    shortName: 'Unit Converter',
    category: 'converters',
    seoTitle: 'Unit Converter — Length, Weight, Temp & Data | Kitbox',
    metaDescription:
      'Convert length, weight, temperature, area, volume, speed, data storage, and time units instantaneously with exact metric and imperial conversions.',
    h1: 'Unit Converter',
    intro:
      'Convert smoothly across eight everyday measurement categories—including length, weight, temperature, area, volume, speed, data storage, and time.',
    overview:
      'Choose a measurement category, enter a value, and swap or change source and target units with instant precision. Temperature handles Celsius, Fahrenheit, and Kelvin offsets accurately, and data storage supports standard byte conversions.',
    useCases: [
      'Cooking and baking conversions between grams, ounces, cups, and liters',
      'Converting travel distances, speeds, and Celsius/Fahrenheit temperatures',
      'Checking file sizes and download speeds across KB, MB, GB, and TB',
    ],
    steps: [
      'Select a category such as Length, Weight, Temperature, Area, Volume, Speed, Data, or Time.',
      'Type your numeric value in the input field.',
      'Pick the From and To units, or click the swap button to invert the conversion instantly.',
      'Copy the converted value with one click.',
    ],
    faqs: [
      {
        question: 'Can I convert negative temperatures like -40°C?',
        answer:
          'Yes. The temperature converter handles negative and fractional values across Celsius, Fahrenheit, and Kelvin.',
      },
      {
        question: 'Are both metric and imperial units included?',
        answer:
          'Yes. Every applicable category pairs metric units (meters, grams, liters, km/h) with common imperial/US units (feet, inches, miles, pounds, ounces, gallons, mph).',
      },
    ],
    relatedTools: ['date-calculator', 'scientific-calculator', 'bmi-calculator', 'color-studio'],
    schemaCategory: 'UtilitiesApplication',
  },
  {
    id: 'date-calculator',
    name: 'Date & Age Calculator',
    shortName: 'Date & Age',
    category: 'converters',
    seoTitle: 'Date & Age Calculator — Days & Business Days | Kitbox',
    metaDescription:
      'Calculate exact age in years, months, and days, count total days or weekdays between two dates, or add and subtract days from any calendar date.',
    h1: 'Date & Age Calculator',
    intro:
      'Find an exact age, measure the days and business days between two calendar dates, or project a target date by adding or subtracting days.',
    overview:
      'Whether you are tracking project timelines, warranty deadlines, travel countdowns, or milestone birthdays, Kitbox Date & Age Calculator runs calendar math cleanly across leap years and varying month lengths directly on your device.',
    useCases: [
      'Finding exact age in years, months, and days for forms or milestones',
      'Counting total days and weekdays between project start and due dates',
      'Calculating a future renewal, shipping, or deadline date by adding days',
    ],
    steps: [
      'Choose Date Difference, Age Calculator, or Add / Subtract Days.',
      'Select the starting date and target date (or day offset) using the calendar pickers.',
      'Review the exact breakdown in years, months, weeks, total days, and weekday count.',
    ],
    faqs: [
      {
        question: 'Does the date calculator account for leap years?',
        answer:
          'Yes. Calculations use calendar-aware date arithmetic that properly counts February 29 in leap years.',
      },
      {
        question: 'Does the business day count exclude public holidays?',
        answer:
          'The weekday count excludes Saturdays and Sundays only, since public holidays vary by country and region.',
      },
    ],
    relatedTools: ['unit-converter', 'loan-calculator', 'scientific-calculator', 'random-tools'],
    schemaCategory: 'UtilitiesApplication',
  },
  {
    id: 'password-generator',
    name: 'Password & PIN Generator',
    shortName: 'Passwords',
    category: 'utilities',
    seoTitle: 'Strong Password & PIN Generator — Local Crypto | Kitbox',
    metaDescription:
      'Generate cryptographically strong random passwords and numeric PINs right in your browser with custom character sets and entropy strength feedback.',
    h1: 'Password & PIN Generator',
    intro:
      'Create strong, unpredictable passwords and numeric PINs directly on your device using browser cryptographic randomness.',
    overview:
      'Every password and PIN is generated locally via the Web Crypto API (`crypto.getRandomValues`) so secrets never touch a network or server. Customize password length, include or exclude uppercase, lowercase, numbers, and symbols, check estimated entropy strength, and copy immediately.',
    useCases: [
      'Creating unique passwords for email, banking, and work accounts',
      'Generating random 4- to 8-digit PINs for locks or temporary access',
      'Checking approximate password entropy before saving to a password manager',
    ],
    steps: [
      'Switch between Password mode and Numeric PIN mode.',
      'Adjust length and toggle the character sets you want included.',
      'Click Regenerate to create a fresh random value and review its strength estimate.',
      'Copy the generated password or PIN directly into your password manager.',
    ],
    faqs: [
      {
        question: 'How does Kitbox generate random characters securely?',
        answer:
          'It uses the browser built-in Web Crypto API (`crypto.getRandomValues`), which provides cryptographically strong random numbers suitable for passwords and PINs.',
      },
      {
        question: 'Are generated passwords stored anywhere?',
        answer:
          'No. Generated values exist only in active browser memory until you close or refresh the tab.',
      },
    ],
    relatedTools: ['random-tools', 'encode-studio', 'qr-studio', 'json-formatter'],
    schemaCategory: 'UtilitiesApplication',
  },
  {
    id: 'text-counter',
    name: 'Word & Character Counter',
    shortName: 'Text Tools',
    category: 'utilities',
    seoTitle: 'Word & Character Counter + Case Converter — Kitbox',
    metaDescription:
      'Count words, characters, sentences, paragraphs, and estimated reading time, plus convert text case and clean whitespace privately in your browser.',
    h1: 'Word & Character Counter',
    intro:
      'Measure words, characters (with and without spaces), sentences, paragraphs, and reading time—and transform text casing in one click.',
    overview:
      'Designed for writers, editors, students, and marketers, Kitbox Word & Character Counter updates live as you type or paste drafts. Quickly switch text to UPPERCASE, lowercase, Title Case, URL-friendly slugs, or trim extra spaces without sending copy to an external service.',
    useCases: [
      'Checking essay word counts, SEO title lengths, and meta description limits',
      'Converting headlines to Title Case, UPPERCASE, or clean URL slugs',
      'Estimating reading time for blog posts, newsletters, and scripts',
    ],
    steps: [
      'Type or paste your text into the editor box.',
      'Monitor live counts for words, characters, sentences, paragraphs, and estimated reading time.',
      'Use the quick transform buttons to convert case, generate a URL slug, or tidy whitespace, then copy the result.',
    ],
    faqs: [
      {
        question: 'How is estimated reading time calculated?',
        answer:
          'Reading time divides your word count by a standard average pace of roughly 200 words per minute.',
      },
      {
        question: 'Is my pasted writing uploaded or logged?',
        answer:
          'No. All text counting and formatting run strictly inside your browser.',
      },
    ],
    relatedTools: ['ocr-scanner', 'encode-studio', 'json-formatter', 'random-tools'],
    schemaCategory: 'UtilitiesApplication',
  },
  {
    id: 'image-resizer',
    name: 'Image Resizer & Compressor',
    shortName: 'Image Resizer',
    category: 'utilities',
    seoTitle: 'Image Resizer & Compressor (WebP, JPEG, PNG) — Kitbox',
    metaDescription:
      'Resize photo dimensions with aspect-ratio lock and compress images to WebP, JPEG, or PNG right in your browser with live file size savings.',
    h1: 'Image Resizer & Compressor',
    intro:
      'Shrink oversized photos to exact pixel dimensions and modern formats like WebP, JPEG, or PNG while seeing live file size savings before downloading.',
    overview:
      'Optimize hero graphics, email attachments, and web thumbnails locally using browser canvas encoding. Lock aspect ratios to prevent stretching, dial in compression quality, inspect original versus output file sizes, and save the resized image immediately.',
    useCases: [
      'Shrinking large phone photos to smaller WebP or JPEG files for websites',
      'Resizing images to exact dimensions for social banners and avatars',
      'Reducing file sizes below email or form upload limits privately',
    ],
    steps: [
      'Upload a JPEG, PNG, or WebP image from your device.',
      'Enter your target width or height (keep Aspect Lock enabled to preserve proportions).',
      'Choose the output format (WebP, JPEG, or PNG) and adjust the quality slider for lossy formats.',
      'Compare original vs. compressed size and click Download to save your optimized file.',
    ],
    faqs: [
      {
        question: 'Which output format usually produces the smallest file size?',
        answer:
          'WebP generally delivers the smallest file size for photographs and web graphics at similar visual quality, while PNG is best when you need lossless graphics or crisp text.',
      },
      {
        question: 'Do resized images lose transparency?',
        answer:
          'PNG and WebP preserve transparency. Converting a transparent image to JPEG fills transparent pixels with a solid background.',
      },
    ],
    relatedTools: ['background-remover', 'document-scanner', 'color-studio', 'ocr-scanner'],
    schemaCategory: 'MultimediaApplication',
  },
  {
    id: 'color-studio',
    name: 'Color Picker & Contrast Checker',
    shortName: 'Color Studio',
    category: 'utilities',
    seoTitle: 'Color Picker & WCAG Contrast Checker — Kitbox',
    metaDescription:
      'Convert between HEX, RGB, and HSL colors, test foreground and background text contrast for WCAG AA/AAA compliance, and save local swatch palettes.',
    h1: 'Color Picker & Contrast',
    intro:
      'Convert HEX, RGB, and HSL values effortlessly, verify WCAG AA and AAA text contrast ratios, and keep your favorite palette swatches handy.',
    overview:
      'Built for UI designers and frontend developers, Kitbox Color Studio pairs real-time color format conversion with live WCAG luminance contrast testing so button labels, links, and body copy remain readable across light and dark interfaces.',
    useCases: [
      'Verifying WCAG AA/AAA text contrast ratios before shipping UI designs',
      'Translating brand colors between HEX, RGB, and HSL CSS formats',
      'Saving a quick local palette of frequently used theme swatches',
    ],
    steps: [
      'Pick foreground and background colors using the color pickers or by entering HEX values.',
      'Copy formatted HEX, RGB, or HSL color strings with one click.',
      'Check the contrast ratio readout and AA/AAA pass indicators for normal and large text.',
      'Save useful colors to your local palette swatch tray for future visits.',
    ],
    faqs: [
      {
        question: 'What contrast ratio is required for WCAG AA normal text?',
        answer:
          'WCAG 2.1 Level AA requires at least 4.5:1 for normal text and 3:1 for large text. Level AAA requires 7:1 for normal text and 4.5:1 for large text.',
      },
      {
        question: 'Where are my saved color swatches stored?',
        answer:
          'Swatches stay saved only in your browser local storage so they persist between sessions on the same device.',
      },
    ],
    relatedTools: ['background-remover', 'image-resizer', 'json-formatter', 'encode-studio'],
    schemaCategory: 'DesignApplication',
  },
  {
    id: 'json-formatter',
    name: 'JSON Formatter & Validator',
    shortName: 'JSON Tools',
    category: 'utilities',
    seoTitle: 'JSON Formatter, Validator & Minifier — Kitbox',
    metaDescription:
      'Format, beautify, minify, and validate JSON syntax errors directly in your browser with instant error details and one-click copy.',
    h1: 'JSON Formatter & Validator',
    intro:
      'Pretty-print messy API payloads, minify JSON for compact storage, and spot syntax errors immediately—without pasting private data into a remote server.',
    overview:
      'Kitbox JSON Tools uses native browser JSON parsing to format, validate, and compact payloads instantaneously while highlighting invalid syntax with clear error messages.',
    useCases: [
      'Beautifying minified REST API responses for faster debugging',
      'Validating configuration files and catching missing quotes or trailing commas',
      'Compacting JSON payloads before copying into environment vars or tests',
    ],
    steps: [
      'Paste raw or minified JSON into the editor panel.',
      'Click Format / Beautify to indent cleanly or Minify to remove extra whitespace.',
      'Fix any reported syntax error highlighted by the validator.',
      'Copy the formatted JSON output with one click.',
    ],
    faqs: [
      {
        question: 'Is it safe to paste private API responses here?',
        answer:
          'Yes. Parsing, validation, and formatting happen strictly in your browser memory—nothing is logged or sent over the network.',
      },
      {
        question: 'Does the validator allow trailing commas or comments?',
        answer:
          'No. Standard JSON specification forbids trailing commas and comments, so the validator flags them as syntax errors.',
      },
    ],
    relatedTools: ['encode-studio', 'text-counter', 'random-tools', 'password-generator'],
    schemaCategory: 'DeveloperApplication',
  },
  {
    id: 'encode-studio',
    name: 'Base64 & URL Encoder',
    shortName: 'Encoder / Decoder',
    category: 'utilities',
    seoTitle: 'Base64 & URL Encoder / Decoder (UTF-8) — Kitbox',
    metaDescription:
      'Encode and decode UTF-8 safe Base64 strings and URL query components instantaneously in your browser with one-click swap and copy.',
    h1: 'Base64 & URL Encoder',
    intro:
      'Convert text cleanly to and from UTF-8 safe Base64 or URL-encoded query strings right in your browser.',
    overview:
      'Kitbox Encoder / Decoder properly handles Unicode characters, emoji, and multi-byte text when converting Base64 (avoiding common Latin-1 errors) and uses standard percent-encoding for URL parameters. Swap input and output in one click to round-trip test encoded values.',
    useCases: [
      'Encoding UTF-8 strings, symbols, or emoji into safe Base64 payloads',
      'Decoding percent-encoded query strings and callback URLs while debugging',
      'Round-trip checking encoded parameters without sending data to a server',
    ],
    steps: [
      'Select Base64 or URL mode and choose Encode or Decode.',
      'Paste your plain text or encoded string into the input box.',
      'Use Swap to move the output back into the input field to verify round-trip conversion.',
      'Copy the converted output with one click.',
    ],
    faqs: [
      {
        question: 'Does Base64 encoding encrypt sensitive data?',
        answer:
          'No. Base64 is a reversible text encoding format, not encryption. Anyone can decode a Base64 string, so never rely on it to protect secrets.',
      },
      {
        question: 'Does this tool support emojis and accented characters?',
        answer:
          'Yes. It encodes and decodes using UTF-8 bytes so international characters and emojis survive round-trip conversion intact.',
      },
    ],
    relatedTools: ['json-formatter', 'password-generator', 'qr-studio', 'text-counter'],
    schemaCategory: 'DeveloperApplication',
  },
  {
    id: 'random-tools',
    name: 'UUID & Random Picker',
    shortName: 'UUID & Random',
    category: 'utilities',
    seoTitle: 'UUID v4 Generator, Random Number & List Picker — Kitbox',
    metaDescription:
      'Generate cryptographically random UUID v4 strings in bulk, roll random numbers in a custom range, flip a coin, or pick a random item from any list.',
    h1: 'UUID & Random Picker',
    intro:
      'Generate secure UUID v4 identifiers in batches, roll random integers in a custom range, flip a virtual coin, or pick a random winner from a list.',
    overview:
      'Kitbox combines four handy randomness utilities in one clean workspace using browser cryptographic randomness (`crypto.randomUUID` / `crypto.getRandomValues`) for dependable, zero-server results.',
    useCases: [
      'Generating batches of unique RFC 4122 UUID v4 IDs for databases and tests',
      'Picking a fair random winner from names, tasks, or raffle entries',
      'Quickly rolling custom-range integers or flipping a digital coin',
    ],
    steps: [
      'Choose a mode: UUID v4, Random Number, Coin Flip, or List Picker.',
      'Adjust batch size, min/max bounds, or paste one list option per line.',
      'Click Generate, Roll, Flip, or Pick to get an instant result.',
      'Copy generated UUIDs or selected items with one click.',
    ],
    faqs: [
      {
        question: 'What version of UUID does this tool generate?',
        answer:
          'It generates standard RFC 4122 version 4 (random) UUIDs using the browser Web Crypto API.',
      },
      {
        question: 'Can I generate multiple UUIDs at once?',
        answer:
          'Yes. Choose a batch count to produce multiple unique UUID v4 identifiers simultaneously and copy them all together.',
      },
    ],
    relatedTools: ['password-generator', 'json-formatter', 'encode-studio', 'date-calculator'],
    schemaCategory: 'DeveloperApplication',
  },
  {
    id: 'pdf-tools',
    name: 'PDF Merge & Split',
    shortName: 'PDF Tools',
    category: 'scanners',
    seoTitle: 'PDF Merge, Split & Rotate — Free Browser Tool | Kitbox',
    metaDescription:
      'Combine multiple PDF files, reorder pages, extract specific page ranges, and rotate pages cleanly right inside your browser with zero uploads.',
    h1: 'PDF Merge & Split',
    intro:
      'Combine multiple PDF files into one document, reorder them, or extract and rotate specific page ranges without uploading private paperwork.',
    overview:
      'Kitbox PDF Tools uses client-side PDF manipulation (`pdf-lib`) inside your browser memory so contracts, tax forms, and scanned packets never leave your device. Drag files into order, enter comma-separated page ranges like 1-3, 5, and rotate extracted pages losslessly without rasterizing text.',
    useCases: [
      'Combining separate invoices, receipts, and cover sheets into one PDF',
      'Extracting specific chapters or signature pages from long contracts',
      'Fixing upside-down or sideways scanned PDF pages before sharing',
    ],
    steps: [
      'Switch between Merge PDFs and Split & Rotate tabs.',
      'Add two or more PDFs to merge (use up/down arrows to reorder) or load a single PDF to split.',
      'For splitting, enter 1-based page ranges such as 1-3, 5 and pick any rotation angle.',
      'Click Merge & Download or Extract & Download PDF to save your file locally.',
    ],
    faqs: [
      {
        question: 'Are my PDFs uploaded to a server to merge or split?',
        answer:
          'No. Every PDF is read, combined, rotated, and saved entirely inside your browser tab using client-side JavaScript.',
      },
      {
        question: 'Does rotating pages reduce text sharpness?',
        answer:
          'No. Rotation updates the PDF page rotation metadata cleanly without converting vector text into blurry images.',
      },
    ],
    relatedTools: ['document-scanner', 'invoice-maker', 'ocr-scanner', 'signature-pad'],
    schemaCategory: 'UtilitiesApplication',
  },
  {
    id: 'image-converter',
    name: 'Image Format Converter',
    shortName: 'Format Converter',
    category: 'utilities',
    seoTitle: 'Image & HEIC Converter (WebP, PNG, JPG) — Kitbox',
    metaDescription:
      'Convert iPhone HEIC photos, PNG, JPG, WebP, GIF, and BMP images to WebP, PNG, or JPEG locally in your browser with quality and backdrop controls.',
    h1: 'Image Format Converter',
    intro:
      'Convert iPhone HEIC photos, PNGs, JPEGs, WebP, GIF, and BMP images cleanly between WebP, PNG, and JPG directly on your device.',
    overview:
      'Built for fast everyday format changes without upload limits, Kitbox Format Converter lazily loads HEIC decoding only when needed so the app stays lightweight. Adjust lossy quality, choose a backdrop fill when flattening transparent images to JPG, or pipe your converted image straight into the Resizer or Background Remover.',
    useCases: [
      'Converting iPhone HEIC photos to widely compatible JPG or PNG files',
      'Switching heavy PNG screenshots to lightweight WebP files for web pages',
      'Flattening transparent PNG logos onto a custom solid color JPG backdrop',
    ],
    steps: [
      'Upload or drag and drop an image file (HEIC, PNG, JPG, WebP, GIF, or BMP).',
      'Select your target output format: WebP, PNG, or JPG.',
      'Adjust the quality slider (or backdrop color for JPG exports) and compare output size.',
      'Click Download or send the image directly to Image Resizer or Background Remover.',
    ],
    faqs: [
      {
        question: 'Can I convert iPhone HEIC photos on Windows or Android?',
        answer:
          'Yes. When you select a .heic or .heif file, Kitbox decodes it locally inside your browser and exports PNG, JPG, or WebP.',
      },
      {
        question: 'Do converted photos keep transparency?',
        answer:
          'PNG and WebP preserve transparency intact. JPG does not support transparency, so Kitbox lets you pick a solid background color.',
      },
    ],
    relatedTools: ['image-resizer', 'background-remover', 'document-scanner', 'color-studio'],
    schemaCategory: 'MultimediaApplication',
  },
  {
    id: 'timezone-converter',
    name: 'Time Zone Converter & World Clock',
    shortName: 'Time Zones',
    category: 'converters',
    seoTitle: 'Time Zone Converter & World Clock — Kitbox',
    metaDescription:
      'Convert meeting times across DST-aware IANA time zones and track live world clocks for cities worldwide right in your browser with no sign-up.',
    h1: 'Time Zone Converter & World Clock',
    intro:
      'Plan international calls effortlessly by converting any date and time across daylight-saving-aware IANA time zones alongside live world clocks.',
    overview:
      'Powered by your browser native Intl time zone database, Kitbox accounts for Daylight Saving Time transitions automatically—including +1 day and -1 day rollovers across oceans. Pin your team cities once and they stay saved locally in your browser.',
    useCases: [
      'Scheduling global remote team meetings across New York, London, Lagos, and Tokyo',
      'Checking exact arrival or webinar times with automatic DST and day rollover',
      'Keeping a pinned live world clock board for clients or family abroad',
    ],
    steps: [
      'Pick your source time zone, date, and wall-clock time (or click Set to Current Time).',
      'Review the converted times, UTC offsets, and day-shift labels across your pinned cities.',
      'Use Add City to pin additional time zones or remove cities you no longer need.',
    ],
    faqs: [
      {
        question: 'Does the converter handle Daylight Saving Time automatically?',
        answer:
          'Yes. Conversions use official IANA time zones via the browser Intl API, so summer and winter offsets adjust automatically for the chosen date.',
      },
      {
        question: 'Are my pinned world clock cities synced to an account?',
        answer:
          'No. Your selected cities stay saved only in local browser storage on your device.',
      },
    ],
    relatedTools: ['date-calculator', 'unit-converter', 'scientific-calculator', 'random-tools'],
    schemaCategory: 'UtilitiesApplication',
  },
  {
    id: 'markdown-editor',
    name: 'Markdown Editor & Preview',
    shortName: 'Markdown',
    category: 'utilities',
    seoTitle: 'Markdown Editor & Live HTML Preview — Kitbox',
    metaDescription:
      'Write Markdown with live safe preview, tables, checklists, and code blocks, then copy clean HTML or download .md and .html files locally.',
    h1: 'Markdown Editor & Preview',
    intro:
      'Draft READMEs, notes, and docs with instant side-by-side preview, task lists, tables, code blocks, safe HTML export, and one-click printing.',
    overview:
      'Kitbox renders Markdown directly to safe React elements with zero raw HTML script execution, making it safe to preview untrusted drafts. Export your work as clean escaped HTML, a `.md` file, or a printed page right from your browser.',
    useCases: [
      'Writing and checking GitHub README files, changelogs, and documentation',
      'Converting formatted blog drafts into clean, escaped HTML snippets',
      'Editing OCR-extracted notes and printing a clean formatted copy',
    ],
    steps: [
      'Type or paste Markdown into the left editor panel (supports headings, lists, checklists, tables, quotes, and code blocks).',
      'Verify formatting and word count live in the preview pane on the right.',
      'Click Copy HTML, Save .md, Save .html, or the Print icon to export your document.',
    ],
    faqs: [
      {
        question: 'Is HTML exported from the Markdown editor safe from injected scripts?',
        answer:
          'Yes. All text nodes are HTML-escaped and unsafe URL schemes like javascript: are neutralized automatically.',
      },
      {
        question: 'Can I send text directly from the OCR scanner here?',
        answer:
          'Yes. After extracting text in Text Scanner (OCR), click Send to Markdown Editor to format and export it right away.',
      },
    ],
    relatedTools: ['diff-checker', 'text-counter', 'ocr-scanner', 'json-formatter'],
    schemaCategory: 'DeveloperApplication',
  },
  {
    id: 'diff-checker',
    name: 'Text Diff Checker',
    shortName: 'Diff Checker',
    category: 'utilities',
    seoTitle: 'Text Diff Checker — Compare Two Texts | Kitbox',
    metaDescription:
      'Compare two versions of text, code, or config side by side to highlight added and removed lines and copy a clean unified diff right in your browser.',
    h1: 'Text Diff Checker',
    intro:
      'Spot every added, removed, or unchanged line between two drafts, JSON configs, or code snippets privately in your browser.',
    overview:
      'Using a fast longest-common-subsequence (LCS) line diff engine with prefix and suffix trimming, Kitbox highlights insertions and deletions with dual line numbers, summary counts, optional case-insensitive comparison, and one-click unified diff copy.',
    useCases: [
      'Reviewing edits between two versions of a contract, essay, or policy draft',
      'Comparing .env files, JSON configs, or short code snippets locally',
      'Copying a clean +/- unified patch summary for PR comments or notes',
    ],
    steps: [
      'Paste the original version into the left box and the modified version into the right box.',
      'Toggle Ignore case if you only care about wording or structural differences.',
      'Inspect highlighted additions (+) and removals (-) with line numbers below.',
      'Click Swap to reverse direction or Copy Diff to share the unified patch.',
    ],
    faqs: [
      {
        question: 'Is sensitive code or text uploaded to compare differences?',
        answer:
          'No. The entire diff algorithm executes inside your browser memory with zero network calls.',
      },
      {
        question: 'Does the diff checker ignore differences in uppercase/lowercase?',
        answer:
          'By default comparison is case-sensitive, and you can enable the Ignore case checkbox anytime.',
      },
    ],
    relatedTools: ['markdown-editor', 'json-formatter', 'text-counter', 'encode-studio'],
    schemaCategory: 'DeveloperApplication',
  },
  {
    id: 'invoice-maker',
    name: 'Simple Invoice Maker',
    shortName: 'Invoice Maker',
    category: 'utilities',
    seoTitle: 'Simple Invoice Maker — Free PDF Generator | Kitbox',
    metaDescription:
      'Create clean itemized invoices with taxes, discounts, multiple currencies, optional signatures, and instant PDF export saved locally on your device.',
    h1: 'Simple Invoice Maker',
    intro:
      'Create polished itemized PDF invoices with taxes, discounts, multiple currencies, and an optional drawn signature—without cloud accounting tools.',
    overview:
      'Designed for freelancers, contractors, and small studios, Kitbox Invoice Maker keeps your working draft in local browser storage so nothing sensitive is stored on an external server. Customize sender and client details, line items, discounts, tax/VAT, notes, and export a print-ready A4 PDF in one click.',
    useCases: [
      'Sending clean freelance or consulting PDF invoices in USD, EUR, GBP, CAD, AUD, or NGN',
      'Adding discounts, VAT/sales tax, payment terms, and a drawn signature',
      'Keeping reusable local invoice drafts ready between client projects',
    ],
    steps: [
      'Enter invoice number, issue/due dates, currency, and From / Bill To details.',
      'Add line items with descriptions, quantities, and unit rates.',
      'Optionally set a percentage discount, tax/VAT rate, payment notes, or attach a signature from Signature Pad.',
      'Click Download PDF or Print to save your finished invoice locally.',
    ],
    faqs: [
      {
        question: 'Where are my invoice drafts saved?',
        answer:
          'Drafts are saved strictly inside your browser local storage on this device so you can return and update them later.',
      },
      {
        question: 'Can I attach a handwritten signature to my invoice PDF?',
        answer:
          'Yes. Draw your signature in Kitbox Signature Pad and click Send to Invoice Maker to embed it directly into the exported PDF.',
      },
    ],
    relatedTools: ['signature-pad', 'pdf-tools', 'money-calculators', 'document-scanner'],
    schemaCategory: 'BusinessApplication',
  },
  {
    id: 'signature-pad',
    name: 'Signature Pad',
    shortName: 'Signature Pad',
    category: 'utilities',
    seoTitle: 'Signature Pad — Draw & Download PNG | Kitbox',
    metaDescription:
      'Draw a smooth digital signature with mouse, touch, or stylus, download a transparent PNG or JPG, or attach it straight to an invoice locally.',
    h1: 'Signature Pad',
    intro:
      'Sketch a clean handwritten signature using your mouse, finger, or stylus and export a transparent PNG or send it straight onto an invoice.',
    overview:
      'Kitbox Signature Pad draws directly onto a high-resolution local HTML5 canvas with undo history, ink color presets, and adjustable stroke width. Nothing is transmitted over the internet, making it private for personal and business paperwork.',
    useCases: [
      'Creating a transparent PNG signature to place on PDFs, Word docs, or slides',
      'Signing quickly on a phone, tablet, or trackpad without printing paper',
      'Attaching an authorized signature directly into Kitbox Invoice Maker',
    ],
    steps: [
      'Pick your preferred ink color and stroke thickness.',
      'Draw your signature inside the dashed pad using mouse, touch, or stylus.',
      'Use Undo or Clear if you want to retry.',
      'Download a transparent PNG, white-background JPG, or click Send to Invoice Maker.',
    ],
    faqs: [
      {
        question: 'Does the PNG signature download with a transparent background?',
        answer:
          'Yes. Save PNG exports only your ink strokes with full alpha transparency so it sits cleanly over any document.',
      },
      {
        question: 'Is my drawn signature uploaded or stored anywhere?',
        answer:
          'No. Your strokes exist only in active browser memory and are cleared when you close or refresh the page.',
      },
    ],
    relatedTools: ['invoice-maker', 'pdf-tools', 'document-scanner', 'background-remover'],
    schemaCategory: 'UtilitiesApplication',
  },
];

export const TOOL_SEO_BY_ID: Record<SeoToolId, ToolSeoEntry> = TOOL_SEO_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SeoToolId, ToolSeoEntry>
);

export const CATEGORY_SEO_BY_ID: Record<SeoCategoryId, CategorySeoEntry> = CATEGORY_SEO_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SeoCategoryId, CategorySeoEntry>
);
