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

export default async function PolicyPage({ params }: { params: Promise<{ handle: string }> }) {
  const field = FIELD[(await params).handle as keyof typeof FIELD];
  if (!field) notFound();
  const { shop } = await shopifyFetch<{ shop: Record<(typeof FIELD)[keyof typeof FIELD], Policy> }>(POLICIES_QUERY);
  const policy = shop[field];
  if (!policy) notFound();
  return (
    <main className="rte mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-6 text-3xl font-semibold">{policy.title}</h1>
      <div dangerouslySetInnerHTML={{ __html: policy.body }} />
    </main>
  );
}
