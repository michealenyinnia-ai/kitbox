/**
 * Configurable site, contact, and monetization constants for Kitbox.
 * Never hardcode fake domains, personal emails, or fake AdSense Publisher IDs.
 * Set these in .env.production or your hosting build environment before deploying.
 */

export function normalizeSiteUrl(raw?: string | null): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed === 'MY_APP_URL' || trimmed === 'MY_SITE_URL') return '';

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return '';
    }
    return parsed.origin;
  } catch {
    return '';
  }
}

export function normalizeContactEmail(raw?: string | null): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return '';
  return trimmed;
}

/**
 * Accepts either "pub-1234567890123456", "ca-pub-1234567890123456",
 * or bare numeric "1234567890123456" and returns "pub-<digits>" or "".
 */
export function normalizeAdsensePubId(raw?: string | null): string {
  if (!raw) return '';
  const trimmed = raw.trim().replace(/^ca-/i, '');
  const digits = trimmed.replace(/^pub-/i, '');
  if (!/^\d{10,20}$/.test(digits)) return '';
  return `pub-${digits}`;
}

export function getConfiguredSiteUrl(): string {
  const envUrl =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.VITE_SITE_URL as string | undefined)
      : undefined;
  return normalizeSiteUrl(envUrl);
}

export function getConfiguredContactEmail(): string {
  const envEmail =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.VITE_CONTACT_EMAIL as string | undefined)
      : undefined;
  return normalizeContactEmail(envEmail);
}

export function getRuntimeSiteOrigin(configuredSiteUrl?: string): string {
  const configured = normalizeSiteUrl(configuredSiteUrl ?? getConfiguredSiteUrl());
  if (configured) return configured;
  if (typeof window !== 'undefined' && window.location?.origin) {
    return normalizeSiteUrl(window.location.origin);
  }
  return '';
}

export function resolveAbsoluteUrl(path: string, siteOrigin: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (!siteOrigin) return '';
  return `${siteOrigin}${normalizedPath}`;
}

export const SITE_NAME = 'Kitbox';
export const ORGANIZATION_NAME = 'Auris Technologies';
export const OG_IMAGE_PATH = '/og-image.png';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const POLICY_LAST_UPDATED = 'December 28, 2026';

export function getToolOgImagePath(toolId: string): string {
  return `/og/${toolId}.png`;
}
