import type { Metadata } from 'next';
import { shopifyFetch } from '@/lib/shopify';
import { SEARCH_QUERY } from '@/lib/queries';
import { ProductGrid } from '@/components/ProductCard';
import type { ProductCard } from '@/types';

export const metadata: Metadata = { title: 'Search', robots: { index: false } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const query = ([(await searchParams).q].flat()[0] ?? '').trim();
  const products = query
    ? (await shopifyFetch<{ products: { nodes: ProductCard[] } }>(SEARCH_QUERY, { query })).products.nodes
    : [];

  return (
    <main className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="mb-6 text-center text-4xl sm:text-5xl">Search</h1>
      {/* Plain GET form: works without JavaScript */}
      <form action="/search" className="mx-auto mb-10 max-w-xl">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Search products…"
          aria-label="Search products"
          className="w-full rounded-full border border-gold px-5 py-3 focus:border-rani focus:outline-2 focus:outline-rani"
        />
      </form>
      {query && (
        <p className="mb-6 text-sm text-wine/75">
          {products.length ? `${products.length} result${products.length === 1 ? '' : 's'} for “${query}”` : `No results for “${query}”`}
        </p>
      )}
      <ProductGrid products={products} />
    </main>
  );
}
