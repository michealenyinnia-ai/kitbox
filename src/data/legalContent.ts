/**
 * Shared pure-TypeScript content for Kitbox trust, transparency, and legal pages
 * (/about/, /contact/, /privacy/, /terms/). Used by both LegalPageView.tsx and
 * scripts/prerender.ts so JavaScript-disabled HTML matches the live app exactly.
 */

import { ORGANIZATION_NAME, POLICY_LAST_UPDATED, SITE_NAME } from '../seo/siteConfig';

export type LegalPageId = 'about' | 'contact' | 'privacy' | 'terms';

export interface LegalLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface LegalSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  links?: LegalLink[];
}

export interface LegalPageContent {
  id: LegalPageId;
  navLabel: string;
  seoTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  lastUpdated?: string;
  schemaType: 'AboutPage' | 'ContactPage' | 'WebPage';
  sections: LegalSection[];
}

export const LEGAL_PAGE_LIST: LegalPageContent[] = [
  {
    id: 'about',
    navLabel: 'About',
    seoTitle: `About ${SITE_NAME} — ${ORGANIZATION_NAME}`,
    metaDescription: `Learn how ${SITE_NAME} by ${ORGANIZATION_NAME} builds fast, privacy-first browser scanners, calculators, converters, and everyday web utilities.`,
    h1: `About ${SITE_NAME}`,
    intro: `${SITE_NAME} is a collection of 17 free, privacy-first browser tools designed and maintained by ${ORGANIZATION_NAME}.`,
    schemaType: 'AboutPage',
    sections: [
      {
        heading: 'Our mission',
        paragraphs: [
          `Everyday digital tasks—removing a photo background, scanning a paper receipt to PDF, reading a QR code, checking a loan payment, converting units, or formatting JSON—should not require creating an account, paying for a bloated subscription, or uploading personal files to someone else's server.`,
          `${ORGANIZATION_NAME} built ${SITE_NAME} in 2026 to gather dependable, distraction-free utilities inside a single fast web workspace that works on desktop and mobile.`,
        ],
      },
      {
        heading: 'How the tools work privately',
        paragraphs: [
          `Every core tool on ${SITE_NAME} runs locally inside your web browser using standard web APIs including HTML5 Canvas, Web Crypto, and client-side JavaScript. Uploaded photos, receipts, passwords, text drafts, and JSON payloads are processed directly on your device.`,
        ],
        bullets: [
          'Scanners & Media: Background removal, QR code reading/generation, document filtering, PDF export, and OCR text extraction.',
          'Calculators: Scientific equations, fixed-rate loan and mortgage amortization, tip/discount/tax/compound growth, and BMI screening.',
          'Converters & Dates: Eight measurement unit categories, exact age math, weekday counts, and date offsets.',
          'Everyday Utilities: Cryptographic password and PIN generation, word counting, WebP/JPEG/PNG resizing, WCAG contrast checking, JSON formatting, UTF-8 Base64/URL encoding, and UUID v4 generation.',
        ],
      },
      {
        heading: 'Quality, accuracy & transparency',
        paragraphs: [
          `We test core mathematical formulas, unit conversion factors, encoding helpers, and background-removal algorithms with automated checks before publishing updates. Financial and health calculators are provided as transparent informational estimates rather than licensed professional advice.`,
          `If you spot an error, broken layout, or calculation issue, please let us know via the Contact page so we can review and fix it promptly.`,
        ],
        links: [
          { label: 'Contact us', href: '/contact/' },
          { label: 'Read our Privacy Policy', href: '/privacy/' },
          { label: 'Read our Terms of Use', href: '/terms/' },
        ],
      },
    ],
  },
  {
    id: 'contact',
    navLabel: 'Contact',
    seoTitle: `Contact ${SITE_NAME} — ${ORGANIZATION_NAME}`,
    metaDescription: `Get in touch with ${ORGANIZATION_NAME} for ${SITE_NAME} support, bug reports, feature suggestions, advertising inquiries, or privacy requests.`,
    h1: `Contact ${SITE_NAME}`,
    intro: `Reach ${ORGANIZATION_NAME} with bug reports, tool suggestions, privacy questions, or partnership and advertising inquiries.`,
    schemaType: 'ContactPage',
    sections: [
      {
        heading: 'What to include in your message',
        paragraphs: [
          `To help us respond accurately and reproduce issues quickly, please include the following details when reporting a bug or calculation question:`,
        ],
        bullets: [
          'The specific tool name or page URL (for example, /tools/loan-calculator/).',
          'Your browser and device type (for example, Chrome on Windows or Safari on iPhone).',
          'Steps to reproduce the issue and the expected versus actual result.',
          'Please do not attach sensitive personal documents, passwords, or private photos.',
        ],
      },
      {
        heading: 'Response expectations & inquiries',
        paragraphs: [
          `We welcome feedback on accessibility improvements, missing unit conversions, browser compatibility issues, privacy/data inquiries, and copyright or policy notices.`,
          `Messages are typically reviewed by ${ORGANIZATION_NAME} within a few business days.`,
        ],
        links: [
          { label: `About ${SITE_NAME}`, href: '/about/' },
          { label: 'Privacy Policy', href: '/privacy/' },
          { label: 'Terms of Use', href: '/terms/' },
        ],
      },
    ],
  },
  {
    id: 'privacy',
    navLabel: 'Privacy Policy',
    seoTitle: `Privacy Policy & Cookie Details — ${SITE_NAME}`,
    metaDescription: `Read how ${SITE_NAME} handles local browser processing, local storage, optional Google AdSense advertising cookies, opt-out links, and GDPR/CCPA rights.`,
    h1: 'Privacy Policy',
    intro: `This Privacy Policy explains how ${SITE_NAME} (operated by ${ORGANIZATION_NAME}) handles information when you visit and use our browser tools.`,
    lastUpdated: POLICY_LAST_UPDATED,
    schemaType: 'WebPage',
    sections: [
      {
        heading: '1. Local-first tool processing',
        paragraphs: [
          `${SITE_NAME} does not require account registration and does not operate a server database to store your uploaded files or inputs. Photos, receipts, QR codes, passwords, PINs, text drafts, JSON payloads, and calculator inputs are processed directly inside your web browser.`,
          'The optional Text Scanner (OCR) fetches its English optical character recognition model files when you first run a scan, after which text recognition runs locally on your device.',
        ],
      },
      {
        heading: '2. Local browser storage (preferences)',
        paragraphs: [
          'To keep your workspace convenient across visits, Kitbox saves optional preferences solely in your browser localStorage on your own device:',
        ],
        bullets: [
          'Light or dark theme preference.',
          'Pinned tools and recently used tools list.',
          'Scientific Calculator tape history and Color Studio saved swatches.',
        ],
      },
      {
        heading: '3. Google AdSense & third-party advertising cookies',
        paragraphs: [
          `To keep ${SITE_NAME} free to use, we may display advertisements served by Google AdSense and other third-party advertising partners. When advertising is enabled on this site, the following applies:`,
          'Third-party vendors, including Google, use cookies to serve ads based on a user’s prior visits to this website or other websites.',
          'Google’s use of advertising cookies enables it and its partners to serve ads to users based on their visit to this site and/or other sites on the Internet.',
          'Users may opt out of personalized advertising by visiting Google Ads Settings or by visiting www.aboutads.info to opt out of a third-party vendor’s use of cookies for personalized advertising. Non-personalized ads or contextual ads may still be displayed.',
        ],
        links: [
          {
            label: 'Google Ads Settings (opt out of personalized ads)',
            href: 'https://adssettings.google.com/',
            external: true,
          },
          {
            label: 'How Google uses information from partner sites',
            href: 'https://policies.google.com/technologies/partner-sites',
            external: true,
          },
          {
            label: 'AboutAds.info opt-out choices',
            href: 'https://www.aboutads.info/choices/',
            external: true,
          },
          {
            label: 'Google Advertising Privacy Policy',
            href: 'https://policies.google.com/technologies/ads',
            external: true,
          },
        ],
      },
      {
        heading: '4. Cookies, hosting logs & web fonts',
        paragraphs: [
          'Like most websites, our hosting provider may automatically log standard technical request metadata (such as IP address, browser type, referring page, and timestamp) to deliver pages reliably and protect against abuse.',
          'Kitbox also loads typography stylesheets from Google Fonts (fonts.googleapis.com / fonts.gstatic.com), which involves standard browser requests to Google servers subject to Google’s privacy policy.',
          'You can block or delete cookies and clear localStorage at any time through your web browser settings.',
        ],
      },
      {
        heading: '5. GDPR (EEA / UK / Switzerland) & CCPA / CPRA rights',
        paragraphs: [
          'Depending on where you live, you may have rights to access, correct, delete, or restrict processing of personal data, or to opt out of personalized advertising and the sharing of personal information for cross-context behavioral advertising.',
          'When personalized advertising is active for visitors in the European Economic Area (EEA), the United Kingdom, or Switzerland, consent preferences will be presented and managed through a Google-certified Consent Management Platform (CMP) before advertising cookies are placed.',
          'Because Kitbox itself does not maintain user accounts or collect personal tool inputs on our servers, clearing your browser cookies and localStorage removes all locally stored preferences immediately.',
        ],
      },
      {
        heading: '6. Children’s privacy & updates',
        paragraphs: [
          `${SITE_NAME} is a general-audience productivity utility hub and is not directed to children under 13. We do not knowingly collect personal information from children.`,
          'We may update this Privacy Policy periodically as new tools or advertising integrations are added. Any revisions will be posted on this page with an updated effective date.',
        ],
        links: [
          { label: 'Contact us with privacy questions', href: '/contact/' },
          { label: 'Read Terms of Use', href: '/terms/' },
        ],
      },
    ],
  },
  {
    id: 'terms',
    navLabel: 'Terms',
    seoTitle: `Terms of Use & Disclaimers — ${SITE_NAME}`,
    metaDescription: `Review the Terms of Use for ${SITE_NAME} by ${ORGANIZATION_NAME}, including acceptable use, disclaimers, intellectual property, and advertising notices.`,
    h1: 'Terms of Use',
    intro: `By accessing or using ${SITE_NAME}, operated by ${ORGANIZATION_NAME}, you agree to these Terms of Use.`,
    lastUpdated: POLICY_LAST_UPDATED,
    schemaType: 'WebPage',
    sections: [
      {
        heading: '1. Free access & acceptable use',
        paragraphs: [
          `${SITE_NAME} provides browser-based scanners, calculators, converters, and everyday utilities for personal, educational, and commercial productivity. You agree to use the site lawfully and not to attempt to disrupt, overload, scrape abusively, or reverse-engineer hosting infrastructure.`,
        ],
      },
      {
        heading: '2. Informational estimates & disclaimers',
        paragraphs: [
          'Financial calculators (including Loan & Mortgage, Tip, Discount, Tax, Percentage Change, and Compound Growth) and health tools (including BMI Calculator) produce informational estimates only. They do not constitute licensed financial, tax, legal, or medical advice.',
          'Always verify important financial figures with your lender or advisor and consult a qualified healthcare professional for medical guidance.',
        ],
      },
      {
        heading: '3. Intellectual property & ownership',
        paragraphs: [
          `All branding, design, source code, copy, and original assets on ${SITE_NAME} are © 2026 ${ORGANIZATION_NAME} unless otherwise stated. You retain full ownership of the photos, documents, text, and other files you process locally using our tools.`,
        ],
      },
      {
        heading: '4. Third-party links & advertising',
        paragraphs: [
          `${SITE_NAME} may display advertisements or links to third-party websites. ${ORGANIZATION_NAME} does not control or endorse external websites, products, or advertiser claims, and your interactions with third parties are governed by their respective terms and privacy policies.`,
        ],
      },
      {
        heading: '5. Disclaimer of warranties & limitation of liability',
        paragraphs: [
          `${SITE_NAME} is provided on an “as is” and “as available” basis without warranties of any kind, whether express or implied. To the fullest extent permitted by law, ${ORGANIZATION_NAME} is not liable for indirect, incidental, or consequential damages arising from your use of, or reliance on, any tool output or calculation.`,
        ],
      },
      {
        heading: '6. Changes & contact',
        paragraphs: [
          'We may update these Terms of Use from time to time by publishing the revised version on this page. Continued use of the site after updates constitutes acceptance of the revised terms.',
        ],
        links: [
          { label: 'Privacy Policy', href: '/privacy/' },
          { label: 'Contact us', href: '/contact/' },
        ],
      },
    ],
  },
];

export const LEGAL_PAGE_BY_ID: Record<LegalPageId, LegalPageContent> = LEGAL_PAGE_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<LegalPageId, LegalPageContent>
);
