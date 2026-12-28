import type { Money } from '@/types';

export function formatMoney({ amount, currencyCode }: Money) {
  return new Intl.NumberFormat(process.env.NEXT_PUBLIC_LOCALE || 'en-US', {
    style: 'currency',
    currency: currencyCode,
    trailingZeroDisplay: 'stripIfInteger', // ₹599, not ₹599.00
  }).format(Number(amount));
}

// Shopify menu links are absolute, on the store's primary domain
// (https://bhabumaakirasoi.com/collections/x). Turn the store's own links into
// local paths; leave external links alone. `shopHost` is shop.primaryDomain.host.
export function toLocalPath(url: string, shopHost = '') {
  try {
    const u = new URL(url);
    const bare = (h: string) => h.replace(/^www\./, '');
    const host = bare(u.host);
    const site = process.env.NEXT_PUBLIC_SITE_URL ? bare(new URL(process.env.NEXT_PUBLIC_SITE_URL).host) : '';
    const own =
      host.endsWith('.myshopify.com') ||
      host === bare(shopHost) ||
      (!!site && (host === site || host.endsWith('.' + site)));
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

/** gid://shopify/Product/123 → 123, the id that Meta's product catalog uses. */
export const numericId = (gid: string) => gid.split('/').pop()!;
