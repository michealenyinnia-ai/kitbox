/**
 * Automated SEO & AdSense-Readiness Acceptance Audit for Kitbox `dist/` output.
 * Verifies all 26 public HTML pages (home, 4 categories, 17 tools, 4 trust/legal pages),
 * metadata uniqueness, canonicals, JSON-LD, sitemap.xml, robots.txt, optional ads.txt,
 * mandatory Privacy Policy AdSense cookie disclosures, internal anchor graph, and PWA files.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CATEGORY_SEO_LIST, TOOL_SEO_LIST } from '../src/data/seoContent';
import { LEGAL_PAGE_LIST } from '../src/data/legalContent';
import { GUIDE_BY_ID, GUIDES_LIST, type GuideId } from '../src/data/guidesContent';
import {
  getCategoryPath,
  getGuidePath,
  getLegalPath,
  getPublicIndexablePaths,
  getToolPath,
} from '../src/seo/routes';
import { normalizeAdsensePubId, normalizeSiteUrl } from '../src/seo/siteConfig';

const DIST_DIR = path.join(process.cwd(), 'dist');

function readProductionOrigin(): string {
  const fromEnv = normalizeSiteUrl(process.env.VITE_SITE_URL || process.env.SITE_URL);
  if (fromEnv) return fromEnv;
  const envProdPath = path.join(process.cwd(), '.env.production');
  if (fs.existsSync(envProdPath)) {
    const raw = fs.readFileSync(envProdPath, 'utf8');
    const match = raw.match(/^VITE_SITE_URL\s*=\s*["']?([^"'\r\n]+)["']?/m);
    if (match?.[1]) return normalizeSiteUrl(match[1]);
  }
  return '';
}

const EXPECTED_ORIGIN = readProductionOrigin();
const EXPECTED_PUB_ID = normalizeAdsensePubId(process.env.VITE_ADSENSE_PUB_ID);

function readRouteHtml(routePath: string): string {
  const clean = routePath === '/' ? '' : routePath.replace(/^\/|\/$/g, '');
  const filePath = clean ? path.join(DIST_DIR, clean, 'index.html') : path.join(DIST_DIR, 'index.html');
  assert.ok(fs.existsSync(filePath), `Missing prerendered HTML for ${routePath}: ${filePath}`);
  return fs.readFileSync(filePath, 'utf8');
}

function matchSingle(html: string, pattern: RegExp, label: string, routePath: string): string {
  const m = html.match(pattern);
  assert.ok(m && m[1], `Missing ${label} on ${routePath}`);
  return m[1];
}

function extractRootHtml(html: string, routePath: string): string {
  const idx = html.indexOf('<div id="root">');
  assert.ok(idx !== -1, `Missing <div id="root"> on ${routePath}`);
  const endIdx = html.indexOf('<script type="module"', idx);
  return html.slice(idx, endIdx === -1 ? html.length : endIdx);
}

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function main(): void {
  const publicPaths = getPublicIndexablePaths();
  assert.equal(
    publicPaths.length,
    38,
    `Expected 38 public routes (1 home + 4 categories + 24 tools + 5 guides + 4 legal/trust), got ${publicPaths.length}`
  );

  const seenTitles = new Set<string>();
  const seenDescs = new Set<string>();
  const seenCanonicals = new Set<string>();
  const seenH1s = new Set<string>();
  const validPathSet = new Set<string>([...publicPaths, '/favorites/', '/recent/']);

  const schemaSummary = new Map<string, number>();

  for (const routePath of publicPaths) {
    const html = readRouteHtml(routePath);
    const title = matchSingle(html, /<title>([^<]+)<\/title>/i, '<title>', routePath);
    const desc = matchSingle(html, /<meta\s+name="description"\s+content="([^"]+)"/i, 'meta description', routePath);
    const robots = matchSingle(html, /<meta\s+name="robots"\s+content="([^"]+)"/i, 'meta robots', routePath);
    const ogTitle = matchSingle(html, /<meta\s+property="og:title"\s+content="([^"]+)"/i, 'og:title', routePath);
    const ogDesc = matchSingle(html, /<meta\s+property="og:description"\s+content="([^"]+)"/i, 'og:description', routePath);
    const ogLocale = matchSingle(html, /<meta\s+property="og:locale"\s+content="([^"]+)"/i, 'og:locale', routePath);
    const ogImage = matchSingle(html, /<meta\s+property="og:image"\s+content="([^"]+)"/i, 'og:image', routePath);
    const ogImageAlt = matchSingle(html, /<meta\s+property="og:image:alt"\s+content="([^"]+)"/i, 'og:image:alt', routePath);
    const twCard = matchSingle(html, /<meta\s+name="twitter:card"\s+content="([^"]+)"/i, 'twitter:card', routePath);
    const twImage = matchSingle(html, /<meta\s+name="twitter:image"\s+content="([^"]+)"/i, 'twitter:image', routePath);
    const twImageAlt = matchSingle(html, /<meta\s+name="twitter:image:alt"\s+content="([^"]+)"/i, 'twitter:image:alt', routePath);

    assert.equal(robots, 'index, follow', `Public page ${routePath} must not be noindex`);
    assert.equal(ogLocale, 'en_US', `Unexpected og:locale on ${routePath}`);
    assert.equal(ogTitle, title, `og:title mismatch on ${routePath}`);
    assert.equal(ogDesc, desc, `og:description mismatch on ${routePath}`);
    assert.equal(twCard, 'summary_large_image');
    if (routePath.startsWith('/tools/')) {
      const slug = routePath.replace(/^\/tools\/|\/$/g, '');
      assert.ok(ogImage.endsWith(`/og/${slug}.png`), `Expected per-tool og:image on ${routePath}: ${ogImage}`);
      assert.ok(twImage.endsWith(`/og/${slug}.png`), `Expected per-tool twitter:image on ${routePath}: ${twImage}`);
      assert.ok(fs.existsSync(path.join(DIST_DIR, 'og', `${slug}.png`)), `Missing dist/og/${slug}.png`);
    } else if (routePath.startsWith('/guides/')) {
      const guideId = routePath.replace(/^\/guides\/|\/$/g, '') as GuideId;
      const guide = GUIDE_BY_ID[guideId];
      assert.ok(guide, `Unknown guide route: ${routePath}`);
      assert.ok(
        ogImage.endsWith(`/og/${guide.primaryTool}.png`),
        `Expected primary tool og:image on ${routePath}: ${ogImage}`
      );
      assert.ok(
        twImage.endsWith(`/og/${guide.primaryTool}.png`),
        `Expected primary tool twitter:image on ${routePath}: ${twImage}`
      );
    } else {
      assert.ok(ogImage.endsWith('/og-image.png'), `Unexpected og:image on ${routePath}: ${ogImage}`);
      assert.ok(twImage.endsWith('/og-image.png'), `Unexpected twitter:image on ${routePath}: ${twImage}`);
    }
    assert.ok(ogImageAlt.length >= 10, `Short og:image:alt on ${routePath}`);
    assert.equal(twImageAlt, ogImageAlt, `twitter:image:alt mismatch on ${routePath}`);
    assert.ok(html.includes('rel="sitemap"'), `Missing sitemap link tag on ${routePath}`);
    assert.ok(html.includes('href="/opensearch.xml"'), `Missing opensearch link tag on ${routePath}`);
    assert.ok(html.includes('href="/llms.txt"'), `Missing llms.txt alternate link tag on ${routePath}`);

    const decodedTitle = title.replace(/&amp;/g, '&').replace(/&#39;/g, "'");
    const decodedDesc = desc.replace(/&amp;/g, '&').replace(/&#39;/g, "'");
    assert.ok(
      decodedTitle.length >= 30 && decodedTitle.length <= 60,
      `Title length out of 30-60 range on ${routePath}: ${decodedTitle.length} ("${decodedTitle}")`
    );
    assert.ok(
      decodedDesc.length >= 120 && decodedDesc.length <= 160,
      `Description length out of 120-160 range on ${routePath}: ${decodedDesc.length}`
    );

    if (EXPECTED_ORIGIN) {
      const canonical = matchSingle(html, /<link\s+rel="canonical"\s+href="([^"]+)"/i, 'canonical', routePath);
      const ogUrl = matchSingle(html, /<meta\s+property="og:url"\s+content="([^"]+)"/i, 'og:url', routePath);
      assert.equal(canonical, `${EXPECTED_ORIGIN}${routePath}`, `Bad canonical on ${routePath}`);
      assert.equal(ogUrl, `${EXPECTED_ORIGIN}${routePath}`, `Bad og:url on ${routePath}`);
      assert.ok(!seenCanonicals.has(canonical), `Duplicate canonical: ${canonical}`);
      seenCanonicals.add(canonical);
    }

    assert.ok(!seenTitles.has(title), `Duplicate title on ${routePath}: ${title}`);
    assert.ok(!seenDescs.has(desc), `Duplicate description on ${routePath}: ${desc}`);
    seenTitles.add(title);
    seenDescs.add(desc);

    // Non-JS content validation inside <div id="root">
    const rootHtml = extractRootHtml(html, routePath);
    const h1Matches = [...rootHtml.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
    assert.equal(h1Matches.length, 1, `Expected exactly 1 <h1> on ${routePath}, found ${h1Matches.length}`);
    const h1Text = stripTags(h1Matches[0][1]);
    assert.ok(!seenH1s.has(h1Text), `Duplicate H1 across routes: ${h1Text}`);
    seenH1s.add(h1Text);

    const visibleWords = stripTags(rootHtml).split(/\s+/).filter(Boolean).length;
    assert.ok(visibleWords >= 120, `Insufficient non-JS content on ${routePath}: ${visibleWords} words`);

    // Ensure every public page links to About, Contact, Privacy Policy, and Terms
    for (const legal of LEGAL_PAGE_LIST) {
      assert.ok(
        rootHtml.includes(`href="${getLegalPath(legal.id)}"`),
        `Missing link to ${getLegalPath(legal.id)} on ${routePath}`
      );
    }

    // Validate all internal anchor hrefs resolve to valid routes
    const hrefMatches = [...rootHtml.matchAll(/<a[^>]+href="([^"]+)"/gi)];
    assert.ok(hrefMatches.length >= 24, `Expected crawlable internal links on ${routePath}`);
    for (const match of hrefMatches) {
      const href = match[1];
      if (href.startsWith('/')) {
        assert.ok(validPathSet.has(href), `Broken internal link "${href}" found on ${routePath}`);
      }
    }

    // Validate every JSON-LD script block parses cleanly and matches expected schemas
    const jsonLdMatches = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
    assert.ok(jsonLdMatches.length >= 2, `Expected JSON-LD schemas on ${routePath}`);
    const typesOnPage = new Set<string>();
    const parsedSchemas: Record<string, unknown>[] = [];
    for (const m of jsonLdMatches) {
      const parsed = JSON.parse(m[1]) as Record<string, unknown>;
      assert.equal(parsed['@context'], 'https://schema.org');
      assert.ok(typeof parsed['@type'] === 'string' && parsed['@type'], `Missing @type in JSON-LD on ${routePath}`);
      const schemaType = parsed['@type'] as string;
      typesOnPage.add(schemaType);
      parsedSchemas.push(parsed);
      schemaSummary.set(schemaType, (schemaSummary.get(schemaType) ?? 0) + 1);
    }

    if (routePath === '/') {
      assert.ok(typesOnPage.has('WebSite'), 'Homepage missing WebSite JSON-LD');
      assert.ok(typesOnPage.has('Organization'), 'Homepage missing Organization JSON-LD');
      assert.ok(typesOnPage.has('ItemList'), 'Homepage missing ItemList JSON-LD');
      assert.ok(typesOnPage.has('FAQPage'), 'Homepage missing FAQPage JSON-LD');
      if (EXPECTED_ORIGIN) {
        const webSiteSchema = parsedSchemas.find((s) => s['@type'] === 'WebSite');
        const action = webSiteSchema?.potentialAction as { '@type'?: string; target?: { urlTemplate?: string } } | undefined;
        assert.equal(action?.['@type'], 'SearchAction', 'Homepage WebSite missing SearchAction potentialAction');
        assert.equal(
          action?.target?.urlTemplate,
          `${EXPECTED_ORIGIN}/?q={search_term_string}`,
          'Homepage SearchAction target urlTemplate mismatch'
        );
      }
    } else if (routePath.startsWith('/tools/')) {
      assert.ok(rootHtml.includes('Common use cases'), `${routePath} missing prerendered Common use cases section`);
      assert.ok(typesOnPage.has('SoftwareApplication'), `${routePath} missing SoftwareApplication JSON-LD`);
      assert.ok(typesOnPage.has('BreadcrumbList'), `${routePath} missing BreadcrumbList JSON-LD`);
      assert.ok(typesOnPage.has('HowTo'), `${routePath} missing HowTo JSON-LD`);
      assert.ok(typesOnPage.has('FAQPage'), `${routePath} missing FAQPage JSON-LD`);
    } else if (routePath.startsWith('/guides/')) {
      assert.ok(typesOnPage.has('Article'), `${routePath} missing Article JSON-LD`);
      assert.ok(typesOnPage.has('BreadcrumbList'), `${routePath} missing BreadcrumbList JSON-LD`);
      assert.ok(typesOnPage.has('FAQPage'), `${routePath} missing FAQPage JSON-LD`);
    } else if (routePath.startsWith('/categories/')) {
      assert.ok(typesOnPage.has('CollectionPage'), `${routePath} missing CollectionPage JSON-LD`);
      assert.ok(typesOnPage.has('BreadcrumbList'), `${routePath} missing BreadcrumbList JSON-LD`);
    } else {
      assert.ok(typesOnPage.has('BreadcrumbList'), `${routePath} missing BreadcrumbList JSON-LD`);
    }
  }

  // AdSense mandatory Privacy Policy disclosure check (visible without JS!)
  const privacyHtml = readRouteHtml('/privacy/');
  assert.ok(privacyHtml.includes('Google AdSense'), '/privacy/ must mention Google AdSense');
  assert.ok(privacyHtml.includes('Third-party vendors, including Google, use cookies'), '/privacy/ missing Google cookie disclosure');
  assert.ok(privacyHtml.includes('https://adssettings.google.com/'), '/privacy/ missing Google Ads Settings opt-out link');
  assert.ok(privacyHtml.includes('https://www.aboutads.info/choices/'), '/privacy/ missing AboutAds opt-out link');

  // Personal views must be noindex, follow and excluded from sitemap
  for (const personal of ['/favorites/', '/recent/']) {
    const html = readRouteHtml(personal);
    const robots = matchSingle(html, /<meta\s+name="robots"\s+content="([^"]+)"/i, 'meta robots', personal);
    assert.equal(robots, 'noindex, follow', `${personal} must be noindex, follow`);
    assert.ok(!/<link\s+rel="canonical"/i.test(html), `${personal} should not declare a canonical tag`);
  }

  // Sitemap validation
  const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
  assert.ok(fs.existsSync(sitemapPath), 'Missing dist/sitemap.xml');
  const sitemap = fs.readFileSync(sitemapPath, 'utf8');
  assert.ok(sitemap.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
  assert.ok(!sitemap.includes('/favorites/'), 'sitemap.xml must exclude /favorites/');
  assert.ok(!sitemap.includes('/recent/'), 'sitemap.xml must exclude /recent/');
  if (EXPECTED_ORIGIN) {
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert.equal(locs.length, publicPaths.length, `Expected ${publicPaths.length} <loc> entries in sitemap.xml`);
    assert.equal(new Set(locs).size, publicPaths.length, 'sitemap.xml contains duplicate URLs');
    for (const p of publicPaths) {
      assert.ok(locs.includes(`${EXPECTED_ORIGIN}${p}`), `sitemap.xml missing ${EXPECTED_ORIGIN}${p}`);
    }
  }

  // robots.txt validation
  const robotsPath = path.join(DIST_DIR, 'robots.txt');
  assert.ok(fs.existsSync(robotsPath), 'Missing dist/robots.txt');
  const robotsTxt = fs.readFileSync(robotsPath, 'utf8');
  assert.ok(robotsTxt.includes('User-agent: *'));
  assert.ok(robotsTxt.includes('Allow: /'));
  assert.ok(!/Disallow:\s*\//i.test(robotsTxt), 'robots.txt must not block crawling');
  if (EXPECTED_ORIGIN) {
    assert.ok(
      robotsTxt.includes(`Sitemap: ${EXPECTED_ORIGIN}/sitemap.xml`),
      'robots.txt missing expected Sitemap directive'
    );
  }

  // Optional ads.txt check when Publisher ID is supplied
  if (EXPECTED_PUB_ID) {
    const adsTxtPath = path.join(DIST_DIR, 'ads.txt');
    assert.ok(fs.existsSync(adsTxtPath), 'Missing dist/ads.txt when VITE_ADSENSE_PUB_ID is set');
    const adsTxt = fs.readFileSync(adsTxtPath, 'utf8').trim();
    assert.equal(adsTxt, `google.com, ${EXPECTED_PUB_ID}, DIRECT, f08c47fec0942fa0`);
  }

  // llms.txt discovery index validation
  const llmsPath = path.join(DIST_DIR, 'llms.txt');
  assert.ok(fs.existsSync(llmsPath), 'Missing dist/llms.txt');
  const llmsTxt = fs.readFileSync(llmsPath, 'utf8');
  for (const tool of TOOL_SEO_LIST) {
    assert.ok(llmsTxt.includes(getToolPath(tool.id)), `llms.txt missing ${tool.id}`);
  }
  for (const cat of CATEGORY_SEO_LIST) {
    assert.ok(llmsTxt.includes(getCategoryPath(cat.id)), `llms.txt missing ${cat.id}`);
  }
  for (const guide of GUIDES_LIST) {
    assert.ok(llmsTxt.includes(getGuidePath(guide.id)), `llms.txt missing guide ${guide.id}`);
  }
  if (EXPECTED_ORIGIN) {
    assert.ok(llmsTxt.includes(`${EXPECTED_ORIGIN}/sitemap.xml`), 'llms.txt missing absolute sitemap link');
    assert.ok(llmsTxt.includes(`${EXPECTED_ORIGIN}/llms-full.txt`), 'llms.txt missing absolute llms-full.txt link');
  }

  // llms-full.txt complete reference validation
  const llmsFullPath = path.join(DIST_DIR, 'llms-full.txt');
  assert.ok(fs.existsSync(llmsFullPath), 'Missing dist/llms-full.txt');
  const llmsFullTxt = fs.readFileSync(llmsFullPath, 'utf8');
  assert.ok(llmsFullTxt.includes('#### Common use cases'), 'llms-full.txt missing Common use cases sections');
  assert.ok(llmsFullTxt.includes('#### How to use'), 'llms-full.txt missing How to use sections');
  for (const tool of TOOL_SEO_LIST) {
    assert.ok(llmsFullTxt.includes(getToolPath(tool.id)), `llms-full.txt missing ${tool.id}`);
  }
  for (const guide of GUIDES_LIST) {
    assert.ok(llmsFullTxt.includes(getGuidePath(guide.id)), `llms-full.txt missing guide ${guide.id}`);
  }

  // opensearch.xml validation
  const opensearchPath = path.join(DIST_DIR, 'opensearch.xml');
  assert.ok(fs.existsSync(opensearchPath), 'Missing dist/opensearch.xml');
  const opensearchXml = fs.readFileSync(opensearchPath, 'utf8');
  assert.ok(opensearchXml.includes('<OpenSearchDescription xmlns="http://a9.com/-/spec/opensearch/1.1/">'));
  assert.ok(opensearchXml.includes('/?q={searchTerms}'), 'opensearch.xml missing /?q={searchTerms} template');
  if (EXPECTED_ORIGIN) {
    assert.ok(
      opensearchXml.includes(`${EXPECTED_ORIGIN}/?q={searchTerms}`),
      'opensearch.xml missing expected production origin'
    );
  }

  // Preserve Google Search Console verification file
  assert.ok(
    fs.existsSync(path.join(DIST_DIR, 'google82513b7f5c1a6cc5.html')),
    'Missing Google Search Console verification file in dist/'
  );

  // PWA & image assets
  for (const asset of [
    'manifest.webmanifest',
    'sw.js',
    'og-image.png',
    'favicon.ico',
    'icon.svg',
    'apple-touch-icon.png',
    'pwa-192x192.png',
    'pwa-512x512.png',
    'pwa-maskable-512x512.png',
  ]) {
    assert.ok(fs.existsSync(path.join(DIST_DIR, asset)), `Missing dist/${asset}`);
  }

  // Tool & category route coverage check
  assert.equal(TOOL_SEO_LIST.length, 24);
  assert.equal(CATEGORY_SEO_LIST.length, 4);
  assert.equal(GUIDES_LIST.length, 5);
  assert.equal(LEGAL_PAGE_LIST.length, 4);
  for (const tool of TOOL_SEO_LIST) {
    assert.ok(publicPaths.includes(getToolPath(tool.id)));
  }
  for (const guide of GUIDES_LIST) {
    assert.ok(publicPaths.includes(getGuidePath(guide.id)));
  }
  for (const cat of CATEGORY_SEO_LIST) {
    assert.ok(publicPaths.includes(getCategoryPath(cat.id)));
  }

  console.log('[verify-seo] PASS: All 38 public pages (incl. 5 guides), 24 per-tool OG cards, Article/HowTo/SearchAction/FAQPage/ItemList/SoftwareApplication schemas, llms.txt, llms-full.txt, opensearch.xml, sitemap.xml, robots.txt, Google verification file, and PWA assets verified.');
  console.log('[verify-seo] JSON-LD counts:', Object.fromEntries(schemaSummary.entries()));
}

main();
