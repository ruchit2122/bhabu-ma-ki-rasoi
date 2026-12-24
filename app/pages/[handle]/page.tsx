import { notFound } from 'next/navigation';
import { shopifyFetch } from '@/lib/shopify';
import { PAGE_QUERY } from '@/lib/queries';

// Shopify admin → Online Store → Pages (About, Contact, FAQ…) render here at /pages/<handle>.
export default async function ShopifyPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const { page } = await shopifyFetch<{ page: { title: string; body: string } | null }>(PAGE_QUERY, { handle });
  if (!page) notFound();
  return (
    <main className="rte mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-6 text-3xl font-semibold">{page.title}</h1>
      <div dangerouslySetInnerHTML={{ __html: page.body }} />
    </main>
  );
}
