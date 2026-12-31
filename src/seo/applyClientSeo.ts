import { buildPageMetadata, OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH, type AppView } from './routes';
import { getRuntimeSiteOrigin, SITE_NAME } from './siteConfig';
import type { SeoCategoryId } from '../data/seoContent';

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  const existing = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!href) {
    existing?.remove();
    return;
  }
  if (existing) {
    existing.setAttribute('href', href);
  } else {
    const link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    link.setAttribute('href', href);
    document.head.appendChild(link);
  }
}

function syncJsonLd(items: Record<string, unknown>[]): void {
  document.head.querySelectorAll('script[type="application/ld+json"]').forEach((el) => el.remove());
  for (const schema of items) {
    const script = document.createElement('script');
    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }
}

export function applyClientSeo(view: AppView, category: SeoCategoryId | 'all'): void {
  const siteOrigin = getRuntimeSiteOrigin();
  const meta = buildPageMetadata(view, category, siteOrigin);

  document.title = meta.seoTitle;
  upsertMeta('name', 'description', meta.metaDescription);
  upsertMeta('name', 'robots', meta.robots);

  // Exclude personal favorites/recent views from canonical indexing signals
  upsertCanonical(meta.robots === 'index, follow' ? meta.canonicalUrl : '');

  upsertMeta('property', 'og:type', meta.ogType);
  upsertMeta('property', 'og:locale', 'en_US');
  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('property', 'og:title', meta.seoTitle);
  upsertMeta('property', 'og:description', meta.metaDescription);
  if (meta.ogUrl) {
    upsertMeta('property', 'og:url', meta.ogUrl);
  }
  upsertMeta('property', 'og:image', meta.ogImageUrl);
  upsertMeta('property', 'og:image:type', 'image/png');
  upsertMeta('property', 'og:image:width', String(OG_IMAGE_WIDTH));
  upsertMeta('property', 'og:image:height', String(OG_IMAGE_HEIGHT));
  upsertMeta('property', 'og:image:alt', meta.ogImageAlt);

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', meta.seoTitle);
  upsertMeta('name', 'twitter:description', meta.metaDescription);
  upsertMeta('name', 'twitter:image', meta.ogImageUrl);
  upsertMeta('name', 'twitter:image:alt', meta.ogImageAlt);

  syncJsonLd(meta.jsonLd);
}
