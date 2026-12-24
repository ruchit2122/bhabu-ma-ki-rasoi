import type { Metadata } from 'next';
import { shopifyFetch } from '@/lib/shopify';
import { SEARCH_QUERY } from '@/lib/queries';
import { ProductGrid } from '@/components/ProductCard';
import type { ProductCard } from '@/types';

export const metadata: Metadata = { title: 'Search', robots: { index: false } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const query = ((await searchParams).q ?? '').trim();
  const products = query
    ? (await shopifyFetch<{ products: { nodes: ProductCard[] } }>(SEARCH_QUERY, { query })).products.nodes
    : [];

  return (
    <main className="mx-auto max-w-7xl px-4 py-12">
      {/* Plain GET form: works without JavaScript */}
      <form action="/search" className="mx-auto mb-10 max-w-xl">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Search products…"
          aria-label="Search products"
          className="w-full rounded-full border px-5 py-3 text-sm focus:border-black focus:outline-none"
        />
      </form>
      {query && (
        <p className="mb-6 text-sm text-gray-600">
          {products.length ? `${products.length} results for “${query}”` : `No results for “${query}”`}
        </p>
      )}
      <ProductGrid products={products} />
    </main>
  );
}
