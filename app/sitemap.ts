import type { MetadataRoute } from 'next';
import { getCategories } from '@/lib/categories';
import { shopifyFetch } from '@/lib/shopify';
import { SITEMAP_QUERY } from '@/lib/queries';
import { SITE_URL } from '@/lib/site';

/** Only the collections that the site itself shows, so test collections in Shopify stay out of Google. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ products }, categories] = await Promise.all([
    shopifyFetch<{ products: { nodes: { handle: string; updatedAt: string }[] } }>(SITEMAP_QUERY),
    getCategories(),
  ]);
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/bulk-orders` },
    ...categories.map((c) => ({ url: `${SITE_URL}/collections/${c.handle}` })),
    ...products.nodes.map((p) => ({ url: `${SITE_URL}/products/${p.handle}`, lastModified: p.updatedAt })),
  ];
}
