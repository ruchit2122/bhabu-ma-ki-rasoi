import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { shopifyFetch } from '@/lib/shopify';
import { PAGE_QUERY } from '@/lib/queries';

type Props = { params: Promise<{ handle: string }> };
type Page = { title: string; body: string; bodySummary: string; seo: { title: string | null; description: string | null } | null };

const getPage = cache(async (handle: string) => (await shopifyFetch<{ page: Page | null }>(PAGE_QUERY, { handle })).page);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPage((await params).handle);
  if (!page) return {};
  return { title: page.seo?.title || page.title, description: page.seo?.description || page.bodySummary.slice(0, 160) || undefined };
}

// Shopify admin → Online Store → Pages (About, Contact, FAQ…) render here at /pages/<handle>.
export default async function ShopifyPage({ params }: Props) {
  const page = await getPage((await params).handle);
  if (!page) notFound();
  return (
    <main className="rte mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-6 text-4xl sm:text-5xl">{page.title}</h1>
      <div dangerouslySetInnerHTML={{ __html: page.body }} />
    </main>
  );
}
