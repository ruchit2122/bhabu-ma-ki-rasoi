import type { MetadataRoute } from 'next';
import { shopifyFetch } from '@/lib/shopify';
import { SITEMAP_QUERY } from '@/lib/queries';

type Entry = { handle: string; updatedAt: string };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const { products, collections } = await shopifyFetch<{ products: { nodes: Entry[] }; collections: { nodes: Entry[] } }>(SITEMAP_QUERY);
  return [
    { url: site },
    { url: `${site}/bulk-orders` },
    ...collections.nodes.map((c) => ({ url: `${site}/collections/${c.handle}`, lastModified: c.updatedAt })),
    ...products.nodes.map((p) => ({ url: `${site}/products/${p.handle}`, lastModified: p.updatedAt })),
  ];
}
