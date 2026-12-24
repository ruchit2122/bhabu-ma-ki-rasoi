import { cache } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { shopifyFetch } from '@/lib/shopify';
import { COLLECTION_QUERY } from '@/lib/queries';
import { ProductGrid } from '@/components/ProductCard';
import type { Collection } from '@/types';

// ONE route for every collection. Per-collection copy/images belong in Shopify
// (collection description, image, metafields), not in copied page files.
type Props = {
  params: Promise<{ handle: string }>;
  searchParams: Promise<{ after?: string }>;
};

const getCollection = cache(async (handle: string, after: string | null) =>
  (await shopifyFetch<{ collection: Collection | null }>(COLLECTION_QUERY, { handle, after })).collection,
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const collection = await getCollection((await params).handle, null);
  if (!collection) return {};
  return {
    title: collection.seo.title || collection.title,
    description: collection.seo.description || collection.description,
  };
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const [{ handle }, { after }] = await Promise.all([params, searchParams]);
  const collection = await getCollection(handle, after ?? null);
  if (!collection) notFound();

  const { nodes, pageInfo } = collection.products;

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="mb-6 text-4xl sm:text-5xl">{collection.title}</h1>
      {collection.description && <p className="mb-8 max-w-2xl text-wine/80">{collection.description}</p>}

      {nodes.length ? <ProductGrid products={nodes} /> : <p className="py-20 text-center text-wine/75">No products yet.</p>}

      {/* ponytail: forward-only cursor pagination; browser Back goes to the previous page */}
      {pageInfo.hasNextPage && pageInfo.endCursor && (
        <div className="mt-10 text-center">
          <Link href={`/collections/${handle}?after=${encodeURIComponent(pageInfo.endCursor)}`} className="btn border border-wine hover:bg-wine hover:text-ivory">
            Next page →
          </Link>
        </div>
      )}
    </main>
  );
}
