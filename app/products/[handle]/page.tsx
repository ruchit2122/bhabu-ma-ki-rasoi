import { cache } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { shopifyFetch } from '@/lib/shopify';
import { CATALOG_QUERY, PRODUCT_QUERY } from '@/lib/queries';
import { getDetails } from '@/lib/product-details';
import { REVIEWS } from '@/lib/reviews';
import { whatsapp } from '@/lib/site';
import { Heading, MovingIcon } from '@/components/Brand';
import Gallery from '@/components/Gallery';
import Icon from '@/components/Icon';
import ProductDetails from '@/components/ProductDetails';
import ProductForm from '@/components/ProductForm';
import { ShopGrid } from '@/components/ShopCard';
import type { Product, ShopCard } from '@/types';
import truck from '@/public/brand/icons/truck.webp';
import fresh from '@/public/brand/icons/fresh.webp';
import fssaiLogo from '@/public/brand/fssai.svg';

const FACTS = [
  { icon: truck, moving: '/brand/icons/truck.avif', label: 'Free delivery in India' },
  { icon: fssaiLogo, label: 'FSSAI certified' },
  { icon: fresh, moving: '/brand/icons/fresh.avif', label: 'Freshly made' },
];

// Questions that are the same for every product.
const ORDER_FAQ = [
  ['How do I pay?', 'You pay online on our secure Shopify checkout page. It shows you every way to pay before you confirm.'],
  ['Can I cancel my order?', 'Yes. Before we send it, you can cancel and get all your money back.'],
];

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

function Question({ q, a, open }: { q: string; a: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold hover:text-rani">
        {q}
        <Icon name="arrow" className="size-4 rotate-90 text-rani transition-transform group-open:-rotate-90" />
      </summary>
      <div className="rte pb-1 text-sm leading-relaxed text-wine/85">{a}</div>
    </details>
  );
}

export default async function ProductPage({ params }: Props) {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) notFound();

  const { products } = await shopifyFetch<{ products: { nodes: ShopCard[] } }>(CATALOG_QUERY);
  const others = products.nodes.filter((p) => p.id !== product.id && p.availableForSale);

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
  const more = getDetails(handle);

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <div className="mx-auto grid max-w-7xl gap-6 px-4 pb-12 md:grid-cols-2 md:gap-10 md:pt-8 lg:gap-14">
        <div className="min-w-0 md:sticky md:top-24 md:self-start">
          <Gallery photos={product.gallery.nodes} name={name} />
        </div>

        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="mb-3 text-sm text-wine/75">
            <Link href="/" className="hover:text-rani">Home</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <Link href="/collections/all-products" className="hover:text-rani">All Products</Link>
          </nav>
          <h1 className="text-[2rem] leading-tight sm:text-5xl">{name}</h1>
          {details.length > 0 && <p className="mt-2 text-sm text-wine/80 sm:text-base">{details.join(' · ')}</p>}
          {more && (
            <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm font-medium">
              {more.points.map((p) => <li key={p} className="flex gap-1.5"><Icon name="check" className="mt-0.5 size-4 text-rani" />{p}</li>)}
            </ul>
          )}
          <div className="zari my-5 w-45 text-gold" />

          <ProductForm key={product.id} product={product} partner={others[0]} />

          <ul className="mt-7 grid grid-cols-3 divide-x divide-gold text-center text-xs font-semibold leading-tight sm:text-sm">
            {FACTS.map((f) => (
              <li key={f.label} className="flex flex-col items-center gap-2 px-2">
                <MovingIcon icon={f.icon} moving={f.moving} sizes="64px" className="h-14 w-16 object-contain" />
                <span className="text-balance">{f.label}</span>
              </li>
            ))}
          </ul>

          <div className="mt-7 divide-y divide-gold border-y border-gold">
            {[
              // descriptionHtml comes from your own Shopify admin
              { q: `About ${name}`, open: true, a: <div className="rte [&_h3]:m-0 [&_h3]:text-[1em] [&_h3]:font-normal [&_h3]:tracking-normal [&_h3]:text-wrap" dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} /> },
              { q: 'When will I get it?', a: <p>We send your order in 1–2 working days, and it arrives within 7 days. Delivery is free. <Link href="/pages/shipping">Shipping details</Link></p> },
              { q: 'What if the box is damaged or wrong?', a: <p>Tell us within 2 days after you get it, and we replace it or take it back. Please keep it unused, in its box, with the invoice. <Link href="/pages/refund-cancellations">Return rules</Link></p> },
            ].map((f) => <Question key={f.q} {...f} />)}
          </div>
        </div>
      </div>

      {more && <ProductDetails name={name} details={more} />}

      <section className="mx-auto max-w-7xl px-4 pb-14 md:pb-20">
        <Heading note="Real comments from Instagram">Loved by our customers</Heading>
        <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-3 lg:px-0">
          {REVIEWS.map((r) => (
            <li key={r.user} className="w-[84%] max-w-sm shrink-0 snap-center lg:w-auto lg:max-w-none">
              <figure className="flex h-full flex-col justify-between gap-5 rounded-2xl border border-gold p-6">
                <blockquote className="leading-relaxed">{r.text}</blockquote>
                <figcaption className="flex items-center gap-3 text-sm font-semibold">
                  {r.photo && <Image src={r.photo} alt="" sizes="40px" className="size-10 rounded-full" />}
                  <span className="min-w-0 wrap-anywhere">{r.user}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center text-sm">
          Did you try it?{' '}
          <a href={whatsapp(`Hi! I bought ${name}. My review: `)} target="_blank" rel="noopener noreferrer" className="font-semibold text-rani underline underline-offset-4">Send us your review</a>
        </p>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-14 md:pb-20">
        <Heading note="Quick answers">Before you buy</Heading>
        <div className="divide-y divide-gold border-y border-gold">
          {[...(more?.faq ?? []), ...ORDER_FAQ].map(([q, a]) => <Question key={q} q={q} a={<p>{a}</p>} />)}
        </div>
        <p className="mt-8 text-center">
          <a href={whatsapp(`Hi! I have a question about ${name}.`)} target="_blank" rel="noopener noreferrer" className="btn border border-wine hover:bg-wine hover:text-ivory">
            <Icon name="whatsapp" /> Ask us on WhatsApp
          </a>
        </p>
      </section>

      {/* The first other product is already offered under "Try both". */}
      {others.length > 1 && (
        <section className="mx-auto max-w-7xl px-4 pb-14 md:pb-20">
          <Heading note="More from our kitchen">You may also like</Heading>
          <ShopGrid products={others.slice(1)} />
        </section>
      )}

      <div id="buy-bar" className="sticky bottom-0 z-30" />
    </main>
  );
}
