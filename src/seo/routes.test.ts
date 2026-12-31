import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CATEGORY_SEO_LIST, TOOL_SEO_LIST } from '../data/seoContent';
import { LEGAL_PAGE_LIST } from '../data/legalContent';
import { GUIDE_BY_ID, GUIDES_LIST, type GuideId } from '../data/guidesContent';
import {
  buildPageMetadata,
  getCategoryPath,
  getGuidePath,
  getLegalPath,
  getPublicIndexablePaths,
  getToolPath,
  parseLocation,
} from './routes';
import { normalizeAdsensePubId, normalizeContactEmail } from './siteConfig';

const TEST_ORIGIN = 'https://kitbox.example';

test('parseLocation handles clean paths for home, all categories, all 24 tools, and 4 trust/legal pages', () => {
  assert.deepEqual(parseLocation('/', ''), { view: 'hub', category: 'all' });

  for (const cat of CATEGORY_SEO_LIST) {
    const res = parseLocation(getCategoryPath(cat.id), '');
    assert.equal(res.view, 'hub');
    assert.equal(res.category, cat.id);
    assert.equal(res.redirectPath, undefined);
  }

  for (const tool of TOOL_SEO_LIST) {
    const res = parseLocation(getToolPath(tool.id), '');
    assert.equal(res.view, tool.id);
    assert.equal(res.category, 'all');
    assert.equal(res.redirectPath, undefined);
  }

  for (const legal of LEGAL_PAGE_LIST) {
    const res = parseLocation(getLegalPath(legal.id), '');
    assert.equal(res.view, legal.id);
    assert.equal(res.category, 'all');
    assert.equal(res.redirectPath, undefined);
  }

  for (const guide of GUIDES_LIST) {
    const res = parseLocation(getGuidePath(guide.id), '');
    assert.equal(res.view, guide.id);
    assert.equal(res.category, 'all');
    assert.equal(res.redirectPath, undefined);
  }

  // Missing trailing slash normalizes to canonical trailing slash path
  assert.equal(parseLocation('/tools/bmi-calculator', '').redirectPath, '/tools/bmi-calculator/');
  assert.equal(parseLocation('/categories/scanners', '').redirectPath, '/categories/scanners/');
  assert.equal(parseLocation('/guides/merge-pdf-without-uploading', '').redirectPath, '/guides/merge-pdf-without-uploading/');
  assert.equal(parseLocation('/privacy', '').redirectPath, '/privacy/');
  assert.equal(parseLocation('/about', '').redirectPath, '/about/');
});

test('parseLocation preserves legacy query-string URLs via redirectPath', () => {
  assert.deepEqual(parseLocation('/', '?tool=background-remover'), {
    view: 'background-remover',
    category: 'all',
    redirectPath: '/tools/background-remover/',
  });

  assert.deepEqual(parseLocation('/', '?category=calculators'), {
    view: 'hub',
    category: 'calculators',
    redirectPath: '/categories/calculators/',
  });

  assert.deepEqual(parseLocation('/', '?view=favorites'), {
    view: 'favorites',
    category: 'all',
    redirectPath: '/favorites/',
  });

  assert.deepEqual(parseLocation('/', '?view=recent'), {
    view: 'recent',
    category: 'all',
    redirectPath: '/recent/',
  });
});

test('every public page has unique SEO title, description, canonical URL, and valid JSON-LD', () => {
  const routes = [
    { view: 'hub' as const, category: 'all' as const },
    ...CATEGORY_SEO_LIST.map((c) => ({ view: 'hub' as const, category: c.id })),
    ...TOOL_SEO_LIST.map((t) => ({ view: t.id, category: 'all' as const })),
    ...GUIDES_LIST.map((g) => ({ view: g.id, category: 'all' as const })),
    ...LEGAL_PAGE_LIST.map((l) => ({ view: l.id, category: 'all' as const })),
  ];

  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const canonicals = new Set<string>();

  for (const route of routes) {
    const meta = buildPageMetadata(route.view, route.category, TEST_ORIGIN);
    assert.equal(meta.robots, 'index, follow');
    assert.ok(meta.seoTitle.length >= 20 && meta.seoTitle.length <= 75, `Title length for ${meta.path}: ${meta.seoTitle}`);
    assert.ok(
      meta.metaDescription.length >= 100 && meta.metaDescription.length <= 180,
      `Description length for ${meta.path}: ${meta.metaDescription}`
    );
    assert.equal(meta.canonicalUrl, `${TEST_ORIGIN}${meta.path}`);
    assert.equal(meta.ogUrl, `${TEST_ORIGIN}${meta.path}`);
    if (TOOL_SEO_LIST.some((t) => t.id === route.view)) {
      assert.equal(meta.ogImageUrl, `${TEST_ORIGIN}/og/${route.view}.png`);
    } else if (GUIDES_LIST.some((g) => g.id === route.view)) {
      const guide = GUIDE_BY_ID[route.view as GuideId];
      assert.equal(meta.ogImageUrl, `${TEST_ORIGIN}/og/${guide.primaryTool}.png`);
    } else {
      assert.equal(meta.ogImageUrl, `${TEST_ORIGIN}/og-image.png`);
    }
    assert.ok(meta.jsonLd.length >= 2, `Expected JSON-LD schemas for ${meta.path}`);

    assert.ok(!titles.has(meta.seoTitle), `Duplicate title: ${meta.seoTitle}`);
    assert.ok(!descriptions.has(meta.metaDescription), `Duplicate description: ${meta.metaDescription}`);
    assert.ok(!canonicals.has(meta.canonicalUrl), `Duplicate canonical: ${meta.canonicalUrl}`);

    titles.add(meta.seoTitle);
    descriptions.add(meta.metaDescription);
    canonicals.add(meta.canonicalUrl);

    const jsonText = JSON.stringify(meta.jsonLd);
    assert.ok(!jsonText.includes('"aggregateRating":'), 'Must not invent ratings');
    assert.ok(!jsonText.includes('"review":'), 'Must not invent reviews');
  }

  assert.equal(getPublicIndexablePaths().length, 38);
});

test('favorites and recent personal views are excluded from indexing and public sitemap', () => {
  const publicPaths = getPublicIndexablePaths();
  assert.ok(!publicPaths.includes('/favorites/'));
  assert.ok(!publicPaths.includes('/recent/'));

  const favMeta = buildPageMetadata('favorites', 'all', TEST_ORIGIN);
  assert.equal(favMeta.robots, 'noindex, follow');

  const recentMeta = buildPageMetadata('recent', 'all', TEST_ORIGIN);
  assert.equal(recentMeta.robots, 'noindex, follow');
});

test('every tool has accurate overview, steps, FAQs, and valid related tool links', () => {
  const validIds = new Set<string>(TOOL_SEO_LIST.map((t) => t.id));
  for (const tool of TOOL_SEO_LIST) {
    assert.ok(tool.overview.length >= 60, `Overview too short for ${tool.id}`);
    assert.ok(tool.steps.length >= 3, `Expected at least 3 steps for ${tool.id}`);
    assert.ok(tool.faqs.length >= 2, `Expected at least 2 FAQs for ${tool.id}`);
    assert.ok(tool.relatedTools.length >= 3, `Expected at least 3 related tools for ${tool.id}`);
    for (const rel of tool.relatedTools) {
      assert.ok(validIds.has(rel), `Invalid related tool id "${rel}" on ${tool.id}`);
      assert.notEqual(rel, tool.id, `Tool ${tool.id} should not link to itself as related`);
    }
  }
});

test('AdSense Publisher ID and contact email normalizers reject invalid inputs safely', () => {
  assert.equal(normalizeAdsensePubId('ca-pub-1234567890123456'), 'pub-1234567890123456');
  assert.equal(normalizeAdsensePubId('pub-1234567890123456'), 'pub-1234567890123456');
  assert.equal(normalizeAdsensePubId('1234567890123456'), 'pub-1234567890123456');
  assert.equal(normalizeAdsensePubId('pub-XXXXXXXXXXXXXXXX'), '');
  assert.equal(normalizeAdsensePubId(''), '');

  assert.equal(normalizeContactEmail('support@example.com'), 'support@example.com');
  assert.equal(normalizeContactEmail('not-an-email'), '');
  assert.equal(normalizeContactEmail(''), '');
});
