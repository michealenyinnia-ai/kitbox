import {
  CATEGORY_SEO_BY_ID,
  CATEGORY_SEO_LIST,
  HOME_SEO,
  TOOL_SEO_BY_ID,
  TOOL_SEO_LIST,
  type SeoCategoryId,
  type SeoToolId,
} from '../data/seoContent';
import { LEGAL_PAGE_BY_ID, LEGAL_PAGE_LIST, type LegalPageId } from '../data/legalContent';
import { GUIDE_BY_ID, GUIDES_LIST, type GuideId } from '../data/guidesContent';
import {
  OG_IMAGE_HEIGHT,
  OG_IMAGE_PATH,
  OG_IMAGE_WIDTH,
  ORGANIZATION_NAME,
  SITE_NAME,
  getToolOgImagePath,
  resolveAbsoluteUrl,
} from './siteConfig';

export type AppView = 'hub' | 'favorites' | 'recent' | LegalPageId | GuideId | SeoToolId;

export interface ParsedRoute {
  view: AppView;
  category: SeoCategoryId | 'all';
  /** Set when an incoming legacy query-string or non-trailing-slash URL should normalize. */
  redirectPath?: string;
}

export interface PageMetadata {
  path: string;
  seoTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  ogType: 'website';
  ogUrl: string;
  ogImageUrl: string;
  ogImageAlt: string;
  robots: 'index, follow' | 'noindex, follow';
  jsonLd: Record<string, unknown>[];
}

export const HOME_PATH = '/';
export const FAVORITES_PATH = '/favorites/';
export const RECENT_PATH = '/recent/';

const VALID_TOOL_IDS = new Set<string>(TOOL_SEO_LIST.map((t) => t.id));
const VALID_CATEGORY_IDS = new Set<string>(CATEGORY_SEO_LIST.map((c) => c.id));
const VALID_LEGAL_IDS = new Set<string>(LEGAL_PAGE_LIST.map((p) => p.id));
const VALID_GUIDE_IDS = new Set<string>(GUIDES_LIST.map((g) => g.id));

export function isLegalView(view: AppView): view is LegalPageId {
  return VALID_LEGAL_IDS.has(view);
}

export function isGuideView(view: AppView): view is GuideId {
  return VALID_GUIDE_IDS.has(view);
}

export function getToolPath(id: SeoToolId): string {
  return `/tools/${id}/`;
}

export function getCategoryPath(id: SeoCategoryId): string {
  return `/categories/${id}/`;
}

export function getLegalPath(id: LegalPageId): string {
  return `/${id}/`;
}

export function getGuidePath(id: GuideId): string {
  return `/guides/${id}/`;
}

export function getRoutePath(view: AppView, category: SeoCategoryId | 'all'): string {
  if (view === 'favorites') return FAVORITES_PATH;
  if (view === 'recent') return RECENT_PATH;
  if (isLegalView(view)) return getLegalPath(view);
  if (isGuideView(view)) return getGuidePath(view);
  if (view !== 'hub') return getToolPath(view);
  if (category !== 'all') return getCategoryPath(category);
  return HOME_PATH;
}

function normalizePathname(pathname: string): string {
  if (!pathname) return '/';
  const cleaned = pathname.replace(/\/{2,}/g, '/');
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

export function parseLocation(pathname: string, search: string): ParsedRoute {
  const path = normalizePathname(pathname);
  const params = new URLSearchParams(search || '');

  // Legacy query-string compatibility (?tool=..., ?category=..., ?view=...)
  const toolParam = params.get('tool');
  if (toolParam && VALID_TOOL_IDS.has(toolParam)) {
    const id = toolParam as SeoToolId;
    return {
      view: id,
      category: 'all',
      redirectPath: getToolPath(id),
    };
  }

  const categoryParam = params.get('category');
  if (categoryParam && VALID_CATEGORY_IDS.has(categoryParam)) {
    const cat = categoryParam as SeoCategoryId;
    return {
      view: 'hub',
      category: cat,
      redirectPath: getCategoryPath(cat),
    };
  }

  const viewParam = params.get('view');
  if (viewParam === 'favorites') {
    return {
      view: 'favorites',
      category: 'all',
      redirectPath: FAVORITES_PATH,
    };
  }
  if (viewParam === 'recent') {
    return {
      view: 'recent',
      category: 'all',
      redirectPath: RECENT_PATH,
    };
  }

  // Clean legal & trust routes: /about/, /contact/, /privacy/, /terms/
  const legalMatch = path.match(/^\/(about|contact|privacy|terms)\/?$/);
  if (legalMatch) {
    const id = legalMatch[1] as LegalPageId;
    const canonical = getLegalPath(id);
    return {
      view: id,
      category: 'all',
      redirectPath: path !== canonical ? canonical : undefined,
    };
  }

  // Guide routes: /guides/{slug}/
  const guideMatch = path.match(/^\/guides\/([^/]+)\/?$/);
  if (guideMatch && VALID_GUIDE_IDS.has(guideMatch[1])) {
    const id = guideMatch[1] as GuideId;
    const canonical = getGuidePath(id);
    return {
      view: id,
      category: 'all',
      redirectPath: path !== canonical ? canonical : undefined,
    };
  }

  // Clean path routes: /tools/{slug}/, /categories/{slug}/, /favorites/, /recent/
  const toolMatch = path.match(/^\/tools\/([^/]+)\/?$/);
  if (toolMatch && VALID_TOOL_IDS.has(toolMatch[1])) {
    const id = toolMatch[1] as SeoToolId;
    const canonical = getToolPath(id);
    return {
      view: id,
      category: 'all',
      redirectPath: path !== canonical ? canonical : undefined,
    };
  }

  const categoryMatch = path.match(/^\/categories\/([^/]+)\/?$/);
  if (categoryMatch && VALID_CATEGORY_IDS.has(categoryMatch[1])) {
    const cat = categoryMatch[1] as SeoCategoryId;
    const canonical = getCategoryPath(cat);
    return {
      view: 'hub',
      category: cat,
      redirectPath: path !== canonical ? canonical : undefined,
    };
  }

  if (path === '/favorites' || path === '/favorites/') {
    return {
      view: 'favorites',
      category: 'all',
      redirectPath: path !== FAVORITES_PATH ? FAVORITES_PATH : undefined,
    };
  }

  if (path === '/recent' || path === '/recent/') {
    return {
      view: 'recent',
      category: 'all',
      redirectPath: path !== RECENT_PATH ? RECENT_PATH : undefined,
    };
  }

  return { view: 'hub', category: 'all' };
}

export function buildPageMetadata(
  view: AppView,
  category: SeoCategoryId | 'all',
  siteOrigin: string
): PageMetadata {
  const path = getRoutePath(view, category);
  const absoluteUrl = resolveAbsoluteUrl(path, siteOrigin);
  const absoluteOgImage = resolveAbsoluteUrl(OG_IMAGE_PATH, siteOrigin) || OG_IMAGE_PATH;
  const homeUrl = resolveAbsoluteUrl(HOME_PATH, siteOrigin);

  // Personal localStorage-backed views: explicitly exclude from indexing
  if (view === 'favorites') {
    return {
      path,
      seoTitle: 'Pinned Tools — Kitbox',
      metaDescription: 'Access your personally pinned Kitbox browser tools saved locally on this device.',
      canonicalUrl: absoluteUrl,
      ogType: 'website',
      ogUrl: absoluteUrl,
      ogImageUrl: absoluteOgImage,
      ogImageAlt: 'Kitbox — Free browser scanners, calculators, and everyday utilities',
      robots: 'noindex, follow',
      jsonLd: [],
    };
  }

  if (view === 'recent') {
    return {
      path,
      seoTitle: 'Recently Used Tools — Kitbox',
      metaDescription: 'Quickly reopen your recently used Kitbox browser tools saved locally on this device.',
      canonicalUrl: absoluteUrl,
      ogType: 'website',
      ogUrl: absoluteUrl,
      ogImageUrl: absoluteOgImage,
      ogImageAlt: 'Kitbox — Free browser scanners, calculators, and everyday utilities',
      robots: 'noindex, follow',
      jsonLd: [],
    };
  }

  // Standalone trust & legal pages: AboutPage / ContactPage / WebPage + BreadcrumbList
  if (isLegalView(view)) {
    const legal = LEGAL_PAGE_BY_ID[view];
    const pageSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': legal.schemaType,
      name: legal.h1,
      description: legal.metaDescription,
      inLanguage: 'en',
      isPartOf: {
        '@type': 'WebSite',
        name: SITE_NAME,
        ...(homeUrl ? { url: homeUrl } : {}),
      },
      publisher: {
        '@type': 'Organization',
        name: ORGANIZATION_NAME,
      },
    };
    if (absoluteUrl) pageSchema.url = absoluteUrl;

    const breadcrumb: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: SITE_NAME,
          ...(homeUrl ? { item: homeUrl } : {}),
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: legal.navLabel,
          ...(absoluteUrl ? { item: absoluteUrl } : {}),
        },
      ],
    };

    return {
      path,
      seoTitle: legal.seoTitle,
      metaDescription: legal.metaDescription,
      canonicalUrl: absoluteUrl,
      ogType: 'website',
      ogUrl: absoluteUrl,
      ogImageUrl: absoluteOgImage,
      ogImageAlt: `${legal.h1} — ${SITE_NAME} by ${ORGANIZATION_NAME}`,
      robots: 'index, follow',
      jsonLd: [pageSchema, breadcrumb],
    };
  }

  // Guide page: Article + BreadcrumbList + FAQPage
  if (isGuideView(view)) {
    const guide = GUIDE_BY_ID[view];
    const primaryToolOgPath = getToolOgImagePath(guide.primaryTool);
    const guideOgImage = resolveAbsoluteUrl(primaryToolOgPath, siteOrigin) || absoluteOgImage;

    const article: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.h1,
      description: guide.metaDescription,
      datePublished: guide.updatedDate,
      dateModified: guide.updatedDate,
      inLanguage: 'en',
      author: {
        '@type': 'Organization',
        name: ORGANIZATION_NAME,
      },
      publisher: {
        '@type': 'Organization',
        name: ORGANIZATION_NAME,
        ...(homeUrl ? { url: homeUrl } : {}),
      },
      image: guideOgImage,
    };
    if (absoluteUrl) article.mainEntityOfPage = { '@type': 'WebPage', '@id': absoluteUrl };

    const breadcrumb: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: SITE_NAME,
          ...(homeUrl ? { item: homeUrl } : {}),
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: guide.shortTitle,
          ...(absoluteUrl ? { item: absoluteUrl } : {}),
        },
      ],
    };

    const jsonLd: Record<string, unknown>[] = [article, breadcrumb];
    if (guide.faqs.length > 0) {
      jsonLd.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: guide.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }

    return {
      path,
      seoTitle: guide.seoTitle,
      metaDescription: guide.metaDescription,
      canonicalUrl: absoluteUrl,
      ogType: 'website',
      ogUrl: absoluteUrl,
      ogImageUrl: guideOgImage,
      ogImageAlt: `${guide.h1} — ${SITE_NAME}`,
      robots: 'index, follow',
      jsonLd,
    };
  }

  // Individual tool page: SoftwareApplication + BreadcrumbList
  if (view !== 'hub') {
    const tool = TOOL_SEO_BY_ID[view];
    const cat = CATEGORY_SEO_BY_ID[tool.category];
    const categoryUrl = resolveAbsoluteUrl(getCategoryPath(cat.id), siteOrigin);

    const toolOgPath = getToolOgImagePath(tool.id);
    const toolOgImage = resolveAbsoluteUrl(toolOgPath, siteOrigin) || toolOgPath;

    const softwareApp: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: tool.name,
      applicationCategory: tool.schemaCategory,
      operatingSystem: 'Any',
      browserRequirements: 'Requires a modern web browser with JavaScript enabled',
      inLanguage: 'en',
      isAccessibleForFree: true,
      description: tool.metaDescription,
      featureList: tool.steps,
      publisher: {
        '@type': 'Organization',
        name: ORGANIZATION_NAME,
      },
    };
    if (absoluteUrl) softwareApp.url = absoluteUrl;
    if (toolOgImage) softwareApp.image = toolOgImage;

    const breadcrumbItems = [
      {
        '@type': 'ListItem',
        position: 1,
        name: SITE_NAME,
        ...(homeUrl ? { item: homeUrl } : {}),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: cat.label,
        ...(categoryUrl ? { item: categoryUrl } : {}),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: tool.name,
        ...(absoluteUrl ? { item: absoluteUrl } : {}),
      },
    ];

    const breadcrumb: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems,
    };

    const jsonLd: Record<string, unknown>[] = [softwareApp, breadcrumb];
    if (tool.steps.length > 0) {
      const howTo: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: `How to use ${tool.shortName}`,
        description: tool.intro,
        step: tool.steps.map((text, index) => ({
          '@type': 'HowToStep',
          position: index + 1,
          text,
        })),
      };
      if (absoluteUrl) howTo.url = absoluteUrl;
      jsonLd.push(howTo);
    }
    if (tool.faqs.length > 0) {
      jsonLd.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: tool.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }

    return {
      path,
      seoTitle: tool.seoTitle,
      metaDescription: tool.metaDescription,
      canonicalUrl: absoluteUrl,
      ogType: 'website',
      ogUrl: absoluteUrl,
      ogImageUrl: toolOgImage,
      ogImageAlt: `${tool.name} on ${SITE_NAME} — ${cat.label}`,
      robots: 'index, follow',
      jsonLd,
    };
  }

  // Category page: CollectionPage + BreadcrumbList
  if (category !== 'all') {
    const cat = CATEGORY_SEO_BY_ID[category];
    const categoryTools = TOOL_SEO_LIST.filter((t) => t.category === cat.id);

    const collectionPage: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: cat.h1,
      description: cat.metaDescription,
      inLanguage: 'en',
      isPartOf: {
        '@type': 'WebSite',
        name: SITE_NAME,
        ...(homeUrl ? { url: homeUrl } : {}),
      },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: categoryTools.map((tool, index) => {
          const toolUrl = resolveAbsoluteUrl(getToolPath(tool.id), siteOrigin);
          return {
            '@type': 'ListItem',
            position: index + 1,
            name: tool.name,
            ...(toolUrl ? { url: toolUrl } : {}),
          };
        }),
      },
    };
    if (absoluteUrl) collectionPage.url = absoluteUrl;

    const breadcrumb: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: SITE_NAME,
          ...(homeUrl ? { item: homeUrl } : {}),
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: cat.label,
          ...(absoluteUrl ? { item: absoluteUrl } : {}),
        },
      ],
    };

    return {
      path,
      seoTitle: cat.seoTitle,
      metaDescription: cat.metaDescription,
      canonicalUrl: absoluteUrl,
      ogType: 'website',
      ogUrl: absoluteUrl,
      ogImageUrl: absoluteOgImage,
      ogImageAlt: `${cat.label} tools on ${SITE_NAME}`,
      robots: 'index, follow',
      jsonLd: [collectionPage, breadcrumb],
    };
  }

  // Homepage: WebSite + Organization + ItemList + FAQPage
  const webSite: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    alternateName: 'Kitbox Tools',
    inLanguage: 'en',
    description: HOME_SEO.metaDescription,
    publisher: {
      '@type': 'Organization',
      name: ORGANIZATION_NAME,
    },
  };
  if (homeUrl) {
    webSite.url = homeUrl;
    webSite.potentialAction = {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${homeUrl}?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    };
  }

  const organization: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: ORGANIZATION_NAME,
    ...(homeUrl ? { url: homeUrl } : {}),
    ...(absoluteOgImage ? { logo: resolveAbsoluteUrl('/pwa-512x512.png', siteOrigin) || '/pwa-512x512.png' } : {}),
  };

  const toolList: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${SITE_NAME} Free Browser Tools`,
    numberOfItems: TOOL_SEO_LIST.length,
    itemListElement: TOOL_SEO_LIST.map((tool, index) => {
      const toolUrl = resolveAbsoluteUrl(getToolPath(tool.id), siteOrigin);
      return {
        '@type': 'ListItem',
        position: index + 1,
        name: tool.name,
        ...(toolUrl ? { url: toolUrl } : {}),
      };
    }),
  };

  const homeFaq: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HOME_SEO.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return {
    path,
    seoTitle: HOME_SEO.seoTitle,
    metaDescription: HOME_SEO.metaDescription,
    canonicalUrl: absoluteUrl,
    ogType: 'website',
    ogUrl: absoluteUrl,
    ogImageUrl: absoluteOgImage,
    ogImageAlt: 'Kitbox — 24 free privacy-first browser scanners, PDF tools, calculators, converters, and utilities',
    robots: 'index, follow',
    jsonLd: [webSite, organization, toolList, homeFaq],
  };
}

export function getPublicIndexablePaths(): string[] {
  return [
    HOME_PATH,
    ...CATEGORY_SEO_LIST.map((cat) => getCategoryPath(cat.id)),
    ...TOOL_SEO_LIST.map((tool) => getToolPath(tool.id)),
    ...GUIDES_LIST.map((guide) => getGuidePath(guide.id)),
    ...LEGAL_PAGE_LIST.map((legal) => getLegalPath(legal.id)),
  ];
}

export { OG_IMAGE_WIDTH, OG_IMAGE_HEIGHT };
