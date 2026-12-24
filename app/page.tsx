import Link from 'next/link';
import { shopifyFetch } from '@/lib/shopify';
import { PRODUCTS_QUERY } from '@/lib/queries';
import { ProductGrid } from '@/components/ProductCard';
import type { ProductCard } from '@/types';

export default async function Home() {
  const { products } = await shopifyFetch<{ products: { nodes: ProductCard[] } }>(PRODUCTS_QUERY, { first: 8 });

  return (
    <main>
      {/* Replace with your brand hero (static images live in /public). */}
      <section className="flex h-[60vh] flex-col items-center justify-center gap-4 bg-gray-100 text-center">
        <h1 className="text-4xl font-semibold">Bhabu Ma ki Rasoi</h1>
        <Link href="/collections/all" className="underline">Shop all</Link>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="mb-6 text-2xl font-semibold">Bestsellers</h2>
        <ProductGrid products={products.nodes} />
      </section>
    </main>
  );
}
