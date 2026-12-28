import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { shopifyFetch } from '@/lib/shopify';
import { POLICIES_QUERY } from '@/lib/queries';

// Same URLs Shopify themes use, so old links keep working.
const FIELD = {
  'privacy-policy': 'privacyPolicy',
  'refund-policy': 'refundPolicy',
  'shipping-policy': 'shippingPolicy',
  'terms-of-service': 'termsOfService',
} as const;

type Policy = { title: string; body: string } | null;

type Props = { params: Promise<{ handle: string }> };

const getPolicy = cache(async (handle: string) => {
  const field = FIELD[handle as keyof typeof FIELD];
  if (!field) return null;
  return (await shopifyFetch<{ shop: Record<(typeof FIELD)[keyof typeof FIELD], Policy> }>(POLICIES_QUERY)).shop[field];
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getPolicy((await params).handle))?.title };
}

export default async function PolicyPage({ params }: Props) {
  const policy = await getPolicy((await params).handle);
  if (!policy) notFound();
  return (
    <main className="rte mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-6 text-4xl sm:text-5xl">{policy.title}</h1>
      <div dangerouslySetInnerHTML={{ __html: policy.body }} />
    </main>
  );
}
