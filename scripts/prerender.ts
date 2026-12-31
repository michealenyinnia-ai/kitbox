/**
 * Build-time static prerenderer for Kitbox.
 * Runs after `vite build` to emit complete, crawlable HTML (with zero JS required)
 * for the homepage, all 4 categories, all 17 tools, and the 4 trust/legal pages
 * (/about/, /contact/, /privacy/, /terms/), plus noindex shells for /favorites/
 * and /recent/, along with sitemap.xml, robots.txt, and optional ads.txt.
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  CATEGORY_SEO_BY_ID,
  CATEGORY_SEO_LIST,
  HOME_SEO,
  TOOL_SEO_BY_ID,
  TOOL_SEO_LIST,
  type SeoCategoryId,
  type SeoToolId,
} from '../src/data/seoContent';
import { LEGAL_PAGE_BY_ID, LEGAL_PAGE_LIST } from '../src/data/legalContent';
import { GUIDE_BY_ID, GUIDES_LIST } from '../src/data/guidesContent';
import {
  FAVORITES_PATH,
  HOME_PATH,
  RECENT_PATH,
  buildPageMetadata,
  getCategoryPath,
  getGuidePath,
  getLegalPath,
  getPublicIndexablePaths,
  getToolPath,
  isGuideView,
  isLegalView,
  type AppView,
  type PageMetadata,
} from '../src/seo/routes';
import {
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  ORGANIZATION_NAME,
  SITE_NAME,
  normalizeAdsensePubId,
  normalizeContactEmail,
  normalizeSiteUrl,
} from '../src/seo/siteConfig';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html');

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function parseDotEnvFile(filePath: string): Record<string, string> {
  if (!fs.existsSync(filePath)) return {};
  const raw = fs.readFileSync(filePath, 'utf8');
  const vars: Record<string, string> = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    vars[key] = val;
  }
  return vars;
}

function readBuildEnv(keys: string[]): string {
  for (const key of keys) {
    const val = process.env[key];
    if (val && val.trim()) return val.trim();
  }
  const envProd = parseDotEnvFile(path.join(ROOT_DIR, '.env.production'));
  for (const key of keys) {
    if (envProd[key] && envProd[key].trim()) return envProd[key].trim();
  }
  const envDefault = parseDotEnvFile(path.join(ROOT_DIR, '.env'));
  for (const key of keys) {
    if (envDefault[key] && envDefault[key].trim()) return envDefault[key].trim();
  }
  return '';
}

function renderLegalLinksHtml(): string {
  return LEGAL_PAGE_LIST.map(
    (p) => `<a href="${getLegalPath(p.id)}">${escapeHtml(p.navLabel)}</a>`
  ).join(' · ');
}

function renderNavHtml(activeView: AppView, activeCategory: SeoCategoryId | 'all'): string {
  const catBlocks = CATEGORY_SEO_LIST.map((cat) => {
    const tools = TOOL_SEO_LIST.filter((t) => t.category === cat.id);
    const items = tools
      .map(
        (tool) =>
          `<li><a href="${getToolPath(tool.id)}"${activeView === tool.id ? ' aria-current="page"' : ''}>${escapeHtml(tool.shortName)}</a></li>`
      )
      .join('');
    return `<div><a href="${getCategoryPath(cat.id)}"${activeView === 'hub' && activeCategory === cat.id ? ' aria-current="page"' : ''}>${escapeHtml(cat.label)}</a><ul>${items}</ul></div>`;
  }).join('');

  return `<aside aria-label="Workspace navigation"><nav><div><a href="${HOME_PATH}"><strong>${escapeHtml(SITE_NAME)}</strong></a></div><ul><li><a href="${HOME_PATH}">All Tools (${TOOL_SEO_LIST.length})</a></li><li><a href="${FAVORITES_PATH}" rel="nofollow">Pinned</a></li><li><a href="${RECENT_PATH}" rel="nofollow">Recent</a></li></ul>${catBlocks}</nav><footer><nav aria-label="Site information">${renderLegalLinksHtml()}</nav><p>Runs locally in your browser. Created 2026 by ${escapeHtml(ORGANIZATION_NAME)}.</p></footer></aside>`;
}

function renderFaqHtml(faqs: { question: string; answer: string }[]): string {
  if (faqs.length === 0) return '';
  const items = faqs
    .map(
      (faq) =>
        `<details><summary>${escapeHtml(faq.question)}</summary><p>${escapeHtml(faq.answer)}</p></details>`
    )
    .join('');
  return `<section><h2>Frequently asked questions</h2>${items}</section>`;
}

function renderFooterHtml(): string {
  return `<footer><p>© 2026 ${escapeHtml(ORGANIZATION_NAME)} · ${escapeHtml(SITE_NAME)} runs privately in your browser.</p><nav aria-label="Footer navigation">${renderLegalLinksHtml()}</nav></footer>`;
}

function renderStaticBody(
  view: AppView,
  category: SeoCategoryId | 'all',
  contactEmail: string
): string {
  const nav = renderNavHtml(view, category);

  if (view === 'favorites') {
    return `<div class="kitbox-ssr">${nav}<main><h1>Pinned Tools</h1><p>Your personally pinned Kitbox browser tools are stored locally on this device.</p><p><a href="${HOME_PATH}">Browse all ${TOOL_SEO_LIST.length} tools</a></p>${renderFooterHtml()}</main></div>`;
  }

  if (view === 'recent') {
    return `<div class="kitbox-ssr">${nav}<main><h1>Recently Used Tools</h1><p>Your recently opened Kitbox tools are stored locally on this device.</p><p><a href="${HOME_PATH}">Browse all ${TOOL_SEO_LIST.length} tools</a></p>${renderFooterHtml()}</main></div>`;
  }

  if (isLegalView(view)) {
    const page = LEGAL_PAGE_BY_ID[view];
    const updatedLine = page.lastUpdated
      ? `<p>Last updated: ${escapeHtml(page.lastUpdated)} · Published by ${escapeHtml(ORGANIZATION_NAME)}</p>`
      : '';
    const emailBlock =
      view === 'contact' && contactEmail
        ? `<section><h2>Direct email</h2><p><a href="mailto:${escapeHtml(contactEmail)}">${escapeHtml(contactEmail)}</a></p></section>`
        : '';
    const sectionsHtml = page.sections
      .map((sec) => {
        const ps = sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
        const ul = sec.bullets
          ? `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
          : '';
        const links = sec.links
          ? `<ul>${sec.links
              .map((l) =>
                l.external
                  ? `<li><a href="${escapeHtml(l.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)}</a></li>`
                  : `<li><a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a></li>`
              )
              .join('')}</ul>`
          : '';
        return `<section><h2>${escapeHtml(sec.heading)}</h2>${ps}${ul}${links}</section>`;
      })
      .join('');

    return `<div class="kitbox-ssr">${nav}<main><nav aria-label="Breadcrumb"><a href="${HOME_PATH}">${escapeHtml(SITE_NAME)}</a> / <span>${escapeHtml(page.navLabel)}</span></nav><article><h1>${escapeHtml(page.h1)}</h1><p>${escapeHtml(page.intro)}</p>${updatedLine}${emailBlock}${sectionsHtml}</article>${renderFooterHtml()}</main></div>`;
  }

  if (isGuideView(view)) {
    const guide = GUIDE_BY_ID[view];
    const sectionsHtml = guide.sections
      .map((sec) => {
        const ps = sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
        const ul = sec.bullets
          ? `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
          : '';
        return `<section><h2>${escapeHtml(sec.heading)}</h2>${ps}${ul}</section>`;
      })
      .join('');
    const relatedToolsHtml = guide.relatedTools
      .map((toolId) => {
        const tool = TOOL_SEO_BY_ID[toolId];
        return `<article><h3><a href="${getToolPath(tool.id)}">${escapeHtml(tool.name)}</a></h3><p>${escapeHtml(tool.intro)}</p></article>`;
      })
      .join('');
    const otherGuidesHtml = GUIDES_LIST.filter((g) => g.id !== guide.id)
      .map((g) => `<li><a href="${getGuidePath(g.id)}">${escapeHtml(g.shortTitle)}</a></li>`)
      .join('');
    return `<div class="kitbox-ssr">${nav}<main><nav aria-label="Breadcrumb"><a href="${HOME_PATH}">${escapeHtml(SITE_NAME)}</a> / <span>${escapeHtml(guide.shortTitle)}</span></nav><article><h1>${escapeHtml(guide.h1)}</h1><p>${escapeHtml(guide.intro)}</p><p><a href="${getToolPath(guide.primaryTool)}">${escapeHtml(guide.primaryCtaLabel)}</a></p>${sectionsHtml}<section><h2>Tools featured in this guide</h2>${relatedToolsHtml}</section>${renderFaqHtml(guide.faqs)}<section><h2>More guides</h2><ul>${otherGuidesHtml}</ul></section></article>${renderFooterHtml()}</main></div>`;
  }

  if (view !== 'hub') {
    const tool = TOOL_SEO_BY_ID[view];
    const cat = CATEGORY_SEO_BY_ID[tool.category];
    const useCasesHtml =
      tool.useCases.length > 0
        ? `<div><h3>Common use cases</h3><ul>${tool.useCases.map((u) => `<li>${escapeHtml(u)}</li>`).join('')}</ul></div>`
        : '';
    const stepsHtml = tool.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('');
    const relatedHtml = tool.relatedTools
      .map((relId: SeoToolId) => {
        const rel = TOOL_SEO_BY_ID[relId];
        return `<article><h3><a href="${getToolPath(rel.id)}">${escapeHtml(rel.name)}</a></h3><p>${escapeHtml(rel.intro)}</p><a href="${getToolPath(rel.id)}">Open ${escapeHtml(rel.shortName)}</a></article>`;
      })
      .join('');

    return `<div class="kitbox-ssr">${nav}<main><nav aria-label="Breadcrumb"><a href="${HOME_PATH}">${escapeHtml(SITE_NAME)}</a> / <a href="${getCategoryPath(cat.id)}">${escapeHtml(cat.label)}</a> / <span>${escapeHtml(tool.shortName)}</span></nav><article><h1>${escapeHtml(tool.h1)}</h1><p>${escapeHtml(tool.intro)}</p><section><h2>About ${escapeHtml(tool.name)}</h2><p>${escapeHtml(tool.overview)}</p>${useCasesHtml}</section><section><h2>How to use ${escapeHtml(tool.shortName)}</h2><ol>${stepsHtml}</ol></section>${renderFaqHtml(tool.faqs)}<section><h2>Related tools</h2>${relatedHtml}</section></article>${renderFooterHtml()}</main></div>`;
  }

  if (category !== 'all') {
    const cat = CATEGORY_SEO_BY_ID[category];
    const tools = TOOL_SEO_LIST.filter((t) => t.category === cat.id);
    const cardsHtml = tools
      .map(
        (tool) =>
          `<article><h2><a href="${getToolPath(tool.id)}">${escapeHtml(tool.name)}</a></h2><p>${escapeHtml(tool.intro)}</p><a href="${getToolPath(tool.id)}">Open ${escapeHtml(tool.shortName)}</a></article>`
      )
      .join('');
    const otherCats = CATEGORY_SEO_LIST.filter((c) => c.id !== cat.id)
      .map((c) => `<li><a href="${getCategoryPath(c.id)}">${escapeHtml(c.label)}</a></li>`)
      .join('');

    return `<div class="kitbox-ssr">${nav}<main><nav aria-label="Breadcrumb"><a href="${HOME_PATH}">${escapeHtml(SITE_NAME)}</a> / <span>${escapeHtml(cat.label)}</span></nav><h1>${escapeHtml(cat.h1)}</h1><p>${escapeHtml(cat.intro)}</p><section>${cardsHtml}</section><section><h2>About ${escapeHtml(cat.label)}</h2><p>${escapeHtml(cat.overview)}</p></section><section><h2>Other categories</h2><ul>${otherCats}</ul></section>${renderFooterHtml()}</main></div>`;
  }

  // Homepage
  const allCardsHtml = TOOL_SEO_LIST.map((tool) => {
    const cat = CATEGORY_SEO_BY_ID[tool.category];
    return `<article><span>${escapeHtml(cat.label)}</span><h3><a href="${getToolPath(tool.id)}">${escapeHtml(tool.name)}</a></h3><p>${escapeHtml(tool.intro)}</p><a href="${getToolPath(tool.id)}">Open tool</a></article>`;
  }).join('');

  const categoryLinks = CATEGORY_SEO_LIST.map(
    (c) => `<li><a href="${getCategoryPath(c.id)}">${escapeHtml(c.label)}</a></li>`
  ).join('');

  const guideLinksHtml = GUIDES_LIST.map(
    (g) => `<article><h3><a href="${getGuidePath(g.id)}">${escapeHtml(g.shortTitle)}</a></h3><p>${escapeHtml(g.metaDescription)}</p></article>`
  ).join('');

  return `<div class="kitbox-ssr">${nav}<main><h1>${escapeHtml(HOME_SEO.h1)}</h1><p>${escapeHtml(HOME_SEO.intro)}</p><section><h2>Featured Studio: Image Background Remover</h2><p>${escapeHtml(TOOL_SEO_BY_ID['background-remover'].intro)}</p><a href="${getToolPath('background-remover')}">Open Background Remover</a> <a href="${getToolPath('qr-studio')}">Open QR Studio</a></section><nav aria-label="Tool categories"><ul><li><a href="${HOME_PATH}">All (${TOOL_SEO_LIST.length})</a></li>${categoryLinks}</ul></nav><section><h2>All ${TOOL_SEO_LIST.length} free browser tools</h2>${allCardsHtml}</section><section><h2>Private, zero-signup browser utilities</h2><p>${escapeHtml(HOME_SEO.overview)}</p></section>${renderFaqHtml(HOME_SEO.faqs)}<section><h2>Helpful guides</h2>${guideLinksHtml}</section>${renderFooterHtml()}</main></div>`;
}

function buildHeadSeoBlock(
  meta: PageMetadata,
  analytics: { cfBeaconToken: string; plausibleDomain: string }
): string {
  const tags: string[] = [
    `<title>${escapeHtml(meta.seoTitle)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.metaDescription)}" />`,
    `<meta name="robots" content="${escapeHtml(meta.robots)}" />`,
  ];

  if (meta.robots === 'index, follow' && meta.canonicalUrl) {
    tags.push(`<link rel="canonical" href="${escapeHtml(meta.canonicalUrl)}" />`);
  }

  tags.push(
    `<meta property="og:type" content="${meta.ogType}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.seoTitle)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.metaDescription)}" />`
  );

  if (meta.ogUrl) {
    tags.push(`<meta property="og:url" content="${escapeHtml(meta.ogUrl)}" />`);
  }

  tags.push(
    `<meta property="og:image" content="${escapeHtml(meta.ogImageUrl)}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="${OG_IMAGE_WIDTH}" />`,
    `<meta property="og:image:height" content="${OG_IMAGE_HEIGHT}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(meta.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.seoTitle)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.metaDescription)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(meta.ogImageUrl)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(meta.ogImageAlt)}" />`,
    `<link rel="sitemap" type="application/xml" title="Sitemap" href="/sitemap.xml" />`,
    `<link rel="search" type="application/opensearchdescription+xml" title="${escapeHtml(SITE_NAME)}" href="/opensearch.xml" />`,
    `<link rel="alternate" type="text/plain" title="${escapeHtml(SITE_NAME)} LLM Guide" href="/llms.txt" />`
  );

  if (analytics.cfBeaconToken && /^[a-f0-9-]{16,64}$/i.test(analytics.cfBeaconToken)) {
    const beaconJson = JSON.stringify({ token: analytics.cfBeaconToken });
    tags.push(
      `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${beaconJson}'></script>`
    );
  }
  if (analytics.plausibleDomain && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(analytics.plausibleDomain)) {
    tags.push(
      `<script defer data-domain="${escapeHtml(analytics.plausibleDomain)}" src="https://plausible.io/js/script.js"></script>`
    );
  }

  for (const schema of meta.jsonLd) {
    tags.push(`<script type="application/ld+json">${JSON.stringify(schema)}</script>`);
  }

  return tags.join('\n    ');
}

function injectRouteIntoTemplate(
  template: string,
  meta: PageMetadata,
  staticBody: string,
  analytics: { cfBeaconToken: string; plausibleDomain: string }
): string {
  const seoMarkerPattern = /<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/;
  if (!seoMarkerPattern.test(template)) {
    throw new Error('Missing <!-- SEO:START --> ... <!-- SEO:END --> markers in dist/index.html');
  }

  const withHead = template.replace(
    seoMarkerPattern,
    `<!-- SEO:START -->\n    ${buildHeadSeoBlock(meta, analytics)}\n    <!-- SEO:END -->`
  );

  const rootPattern = /<div id="root"><\/div>/;
  if (!rootPattern.test(withHead)) {
    throw new Error('Missing <div id="root"></div> placeholder in dist/index.html');
  }

  return withHead.replace(rootPattern, `<div id="root">${staticBody}</div>`);
}

function writeRouteFile(routePath: string, html: string): void {
  const clean = routePath === '/' ? '' : routePath.replace(/^\/|\/$/g, '');
  const targetDir = clean ? path.join(DIST_DIR, clean) : DIST_DIR;
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
}

function generateSitemap(siteUrl: string): void {
  const paths = getPublicIndexablePaths();
  const today = new Date().toISOString().slice(0, 10);

  if (!siteUrl) {
    const templateXml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<!-- Set VITE_SITE_URL at build time to populate absolute production URLs for Google Search Console. -->',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...paths.map((p) => `  <!-- Route ready: ${escapeXml(p)} -->`),
      '</urlset>',
      '',
    ].join('\n');
    fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), templateXml, 'utf8');
    return;
  }

  const urlsXml = paths
    .map((routePath) => {
      const priority =
        routePath === '/'
          ? '1.0'
          : routePath.startsWith('/tools/')
            ? '0.9'
            : routePath.startsWith('/categories/') || routePath.startsWith('/guides/')
              ? '0.8'
              : '0.5';
      const changefreq = routePath === '/' ? 'weekly' : 'monthly';
      return [
        '  <url>',
        `    <loc>${escapeXml(`${siteUrl}${routePath}`)}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        `    <changefreq>${changefreq}</changefreq>`,
        `    <priority>${priority}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urlsXml,
    '</urlset>',
    '',
  ].join('\n');

  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), xml, 'utf8');
}

function generateRobotsTxt(siteUrl: string): void {
  const lines = ['User-agent: *', 'Allow: /'];

  if (siteUrl) {
    lines.push('', `Sitemap: ${siteUrl}/sitemap.xml`);
  } else {
    lines.push('', '# Set VITE_SITE_URL at build time to append your production Sitemap URL.');
  }

  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), `${lines.join('\n')}\n`, 'utf8');
}

function generateAdsTxt(pubId: string): void {
  const adsTxtPath = path.join(DIST_DIR, 'ads.txt');
  if (!pubId) {
    if (fs.existsSync(adsTxtPath)) {
      fs.unlinkSync(adsTxtPath);
    }
    return;
  }
  fs.writeFileSync(adsTxtPath, `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`, 'utf8');
}

function generateLlmsTxt(siteUrl: string): void {
  const abs = (routePath: string) => (siteUrl ? `${siteUrl}${routePath}` : routePath);
  const lines: string[] = [
    `# ${SITE_NAME}`,
    '',
    `> ${HOME_SEO.metaDescription}`,
    '',
    `${HOME_SEO.overview}`,
    '',
    '## Categories',
    '',
    ...CATEGORY_SEO_LIST.map((cat) => `- [${cat.label}](${abs(getCategoryPath(cat.id))}): ${cat.intro}`),
    '',
    '## Tools',
    '',
    ...TOOL_SEO_LIST.map((tool) => `- [${tool.name}](${abs(getToolPath(tool.id))}): ${tool.intro}`),
    '',
    '## Guides',
    '',
    ...GUIDES_LIST.map((guide) => `- [${guide.h1}](${abs(getGuidePath(guide.id))}): ${guide.metaDescription}`),
    '',
    '## Site Information',
    '',
    ...LEGAL_PAGE_LIST.map((legal) => `- [${legal.navLabel}](${abs(getLegalPath(legal.id))}): ${legal.intro}`),
    `- [Full Tool Guide (llms-full.txt)](${abs('/llms-full.txt')}): Complete reference covering every tool's overview, use cases, steps, and FAQs.`,
    `- [Sitemap](${abs('/sitemap.xml')}): Full XML sitemap of all public pages.`,
    '',
  ];

  fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), lines.join('\n'), 'utf8');
}

function generateLlmsFullTxt(siteUrl: string): void {
  const abs = (routePath: string) => (siteUrl ? `${siteUrl}${routePath}` : routePath);
  const lines: string[] = [
    `# ${SITE_NAME} — Complete Tool Reference`,
    '',
    `> ${HOME_SEO.metaDescription}`,
    '',
    `Published by ${ORGANIZATION_NAME}. Every tool runs privately in the browser with no sign-up required.`,
    '',
    HOME_SEO.overview,
    '',
    '## Homepage FAQs',
    '',
    ...HOME_SEO.faqs.flatMap((faq) => [`### ${faq.question}`, '', faq.answer, '']),
    '## Categories',
    '',
    ...CATEGORY_SEO_LIST.flatMap((cat) => [
      `### ${cat.label}`,
      '',
      `URL: ${abs(getCategoryPath(cat.id))}`,
      '',
      cat.overview,
      '',
    ]),
    '## Tools',
    '',
    ...TOOL_SEO_LIST.flatMap((tool) => {
      const cat = CATEGORY_SEO_BY_ID[tool.category];
      return [
        `### ${tool.name}`,
        '',
        `URL: ${abs(getToolPath(tool.id))}`,
        `Category: ${cat.label} (${abs(getCategoryPath(cat.id))})`,
        '',
        tool.overview,
        '',
        '#### Common use cases',
        '',
        ...tool.useCases.map((u) => `- ${u}`),
        '',
        '#### How to use',
        '',
        ...tool.steps.map((s, idx) => `${idx + 1}. ${s}`),
        '',
        ...(tool.faqs.length > 0
          ? ['#### FAQs', '', ...tool.faqs.flatMap((faq) => [`- **${faq.question}** ${faq.answer}`]), '']
          : []),
      ];
    }),
    '## Guides',
    '',
    ...GUIDES_LIST.flatMap((guide) => [
      `### ${guide.h1}`,
      '',
      `URL: ${abs(getGuidePath(guide.id))}`,
      '',
      guide.intro,
      '',
    ]),
    '## Site Information',
    '',
    ...LEGAL_PAGE_LIST.map((legal) => `- [${legal.navLabel}](${abs(getLegalPath(legal.id))}): ${legal.intro}`),
    `- [Sitemap](${abs('/sitemap.xml')})`,
    `- [Summary Guide (llms.txt)](${abs('/llms.txt')})`,
    '',
  ];

  fs.writeFileSync(path.join(DIST_DIR, 'llms-full.txt'), lines.join('\n'), 'utf8');
}

function generateOpenSearchXml(siteUrl: string): void {
  const searchTemplate = siteUrl ? `${siteUrl}/?q={searchTerms}` : '/?q={searchTerms}';
  const iconHref = siteUrl ? `${siteUrl}/pwa-192x192.png` : '/pwa-192x192.png';
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<OpenSearchDescription xmlns="http://a9.com/-/spec/opensearch/1.1/">',
    `  <ShortName>${escapeXml(SITE_NAME)}</ShortName>`,
    `  <Description>${escapeXml(`Search ${TOOL_SEO_LIST.length} free privacy-first browser tools on ${SITE_NAME}.`)}</Description>`,
    '  <InputEncoding>UTF-8</InputEncoding>',
    `  <Image width="192" height="192" type="image/png">${escapeXml(iconHref)}</Image>`,
    `  <Url type="text/html" method="get" template="${escapeXml(searchTemplate)}"/>`,
    '</OpenSearchDescription>',
    '',
  ].join('\n');

  fs.writeFileSync(path.join(DIST_DIR, 'opensearch.xml'), xml, 'utf8');
}

function main(): void {
  if (!fs.existsSync(TEMPLATE_PATH)) {
    throw new Error(`Build template not found at ${TEMPLATE_PATH}. Run vite build first.`);
  }

  const siteUrl = normalizeSiteUrl(readBuildEnv(['VITE_SITE_URL', 'SITE_URL']));
  const contactEmail = normalizeContactEmail(readBuildEnv(['VITE_CONTACT_EMAIL']));
  const adsensePubId = normalizeAdsensePubId(readBuildEnv(['VITE_ADSENSE_PUB_ID']));
  const analytics = {
    cfBeaconToken: readBuildEnv(['VITE_CF_BEACON_TOKEN']),
    plausibleDomain: readBuildEnv(['VITE_PLAUSIBLE_DOMAIN']),
  };
  const template = fs.readFileSync(TEMPLATE_PATH, 'utf8');

  const routes: { view: AppView; category: SeoCategoryId | 'all' }[] = [
    { view: 'hub', category: 'all' },
    ...CATEGORY_SEO_LIST.map((cat) => ({ view: 'hub' as const, category: cat.id })),
    ...TOOL_SEO_LIST.map((tool) => ({ view: tool.id, category: 'all' as const })),
    ...GUIDES_LIST.map((guide) => ({ view: guide.id, category: 'all' as const })),
    ...LEGAL_PAGE_LIST.map((legal) => ({ view: legal.id, category: 'all' as const })),
    { view: 'favorites', category: 'all' },
    { view: 'recent', category: 'all' },
  ];

  for (const route of routes) {
    const meta = buildPageMetadata(route.view, route.category, siteUrl);
    const staticBody = renderStaticBody(route.view, route.category, contactEmail);
    const html = injectRouteIntoTemplate(template, meta, staticBody, analytics);
    writeRouteFile(meta.path, html);
  }

  generateSitemap(siteUrl);
  generateRobotsTxt(siteUrl);
  generateLlmsTxt(siteUrl);
  generateLlmsFullTxt(siteUrl);
  generateOpenSearchXml(siteUrl);
  generateAdsTxt(adsensePubId);

  const publicCount = getPublicIndexablePaths().length;
  console.log(`[prerender] Generated ${publicCount} indexable pages + 2 noindex shells (favorites, recent) + llms.txt + llms-full.txt + opensearch.xml.`);
  if (siteUrl) {
    console.log(`[prerender] Production origin: ${siteUrl} (canonical, OG, sitemap.xml, robots.txt, llms.txt, llms-full.txt, opensearch.xml populated).`);
  } else {
    console.warn(
      '[prerender] WARNING: VITE_SITE_URL is not configured. Canonical links, absolute OG URLs, and sitemap <loc> entries require VITE_SITE_URL before production deployment.'
    );
  }
  if (adsensePubId) {
    console.log(`[prerender] Generated dist/ads.txt for ${adsensePubId}.`);
  } else {
    console.log('[prerender] Info: VITE_ADSENSE_PUB_ID not set — skipped dist/ads.txt (no fake ID emitted).');
  }
}

main();
