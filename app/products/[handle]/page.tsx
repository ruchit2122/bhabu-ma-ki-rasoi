import { cache } from 'react';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { shopifyFetch } from '@/lib/shopify';
import { PRODUCT_QUERY, RECOMMENDATIONS_QUERY } from '@/lib/queries';
import ProductForm from '@/components/ProductForm';
import { ProductGrid } from '@/components/ProductCard';
import type { Product, ProductCard } from '@/types';

type Props = { params: Promise<{ handle: string }> };

// POST requests aren't auto-deduped by Next, so cache() makes metadata + page share one fetch.
const getProduct = cache(async (handle: string) =>
  (await shopifyFetch<{ product: Product | null }>(PRODUCT_QUERY, { handle })).product,
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).handle);
  if (!product) return {};
  return {
    title: product.seo.title || product.title,
    description: product.seo.description || product.description.slice(0, 160),
    openGraph: { images: product.featuredImage ? [product.featuredImage.url] : [] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) notFound();

  const { productRecommendations } = await shopifyFetch<{ productRecommendations: ProductCard[] | null }>(
    RECOMMENDATIONS_QUERY,
    { id: product.id },
  );

  const price = product.priceRange.minVariantPrice;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description,
    brand: product.vendor,
    image: product.gallery.nodes.map((i) => i.url),
    offers: {
      '@type': 'Offer',
      price: price.amount,
      priceCurrency: price.currencyCode,
      availability: product.availableForSale ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  const [name, ...details] = product.title.split(' | '); // same split as ProductCard

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <div className="grid gap-10 md:grid-cols-2">
        <div className="grid gap-4">
          {product.gallery.nodes.map((img, i) => (
            <div key={img.url} className="relative aspect-square overflow-hidden rounded-2xl bg-cream">
              <Image src={img.url} alt={img.altText || product.title} fill priority={i === 0} sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
          ))}
        </div>

        <div className="md:sticky md:top-24 md:self-start">
          <h1 className="text-4xl sm:text-5xl">{name}</h1>
          {details.length > 0 && <p className="mt-2 text-wine/75">{details.join(' · ')}</p>}
          <div className="zari my-6 w-45 text-gold" />
          <ProductForm product={product} />
          {/* descriptionHtml comes from your own Shopify admin */}
          <div className="rte mt-8 text-sm" dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} />
        </div>
      </div>

      {!!productRecommendations?.length && (
        <section className="mt-20">
          <h2 className="mb-6 text-3xl">You may also like</h2>
          <ProductGrid products={productRecommendations.slice(0, 4)} />
        </section>
      )}
    </main>
  );
}
