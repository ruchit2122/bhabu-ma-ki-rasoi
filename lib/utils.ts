import type { Money } from '@/types';

export function formatMoney({ amount, currencyCode }: Money) {
  return new Intl.NumberFormat(process.env.NEXT_PUBLIC_LOCALE || 'en-US', {
    style: 'currency',
    currency: currencyCode,
  }).format(Number(amount));
}

// Shopify menu links are absolute (https://store.myshopify.com/collections/x).
// Turn the store's own links into local paths; leave external links alone.
export function toLocalPath(url: string) {
  try {
    const u = new URL(url);
    const bare = (h: string) => h.replace(/^www\./, '');
    const site = process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL).host : '';
    const own = u.host.endsWith('.myshopify.com') || (site && bare(u.host) === bare(site));
    return own ? u.pathname + u.search : url;
  } catch {
    return url;
  }
}

// Meta Pixel event, no-op when the pixel isn't loaded.
export function track(event: string, data?: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  (window as Window & { fbq?: (...args: unknown[]) => void }).fbq?.('track', event, data);
}
