import { cache } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { shopifyFetch } from '@/lib/shopify';
import { COLLECTION_QUERY } from '@/lib/queries';
import { CATEGORIES, getCategories } from '@/lib/categories';
import { Arch, ArchShape, Banner, Heading, MovingIcon, NotOnline } from '@/components/Brand';
import { ShopGrid } from '@/components/ShopCard';
import type { Collection, ShopCard } from '@/types';
import shopWide from '@/public/brand/banners/shop.jpg';
import shopTall from '@/public/brand/banners/shop-phone.jpg';
import truck from '@/public/brand/icons/truck.webp';
import fresh from '@/public/brand/icons/fresh.webp';
import fssaiLogo from '@/public/brand/fssai.svg';

// The delivery time comes from the Shipping page in Shopify: change both together.
const FACTS = [
  { icon: truck, moving: '/brand/icons/truck.avif', label: 'Delivered within 7 days' },
  { icon: fssaiLogo, label: 'FSSAI certified' },
  { icon: fresh, moving: '/brand/icons/fresh.avif', label: 'Freshly made' },
];

// ONE route for every collection. Per-collection copy/images belong in Shopify
// (collection description, image, metafields), not in copied page files.
type Props = {
  params: Promise<{ handle: string }>;
  searchParams: Promise<{ after?: string }>;
};

const getCollection = cache((handle: string, after: string | null) =>
  shopifyFetch<{ collection: Collection | null; products: { nodes: ShopCard[] } }>(COLLECTION_QUERY, { handle, after }),
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const { collection } = await getCollection(handle, null);
  if (!collection) return {};
  return {
    title: collection.seo.title || CATEGORIES.find((c) => c.handle === handle)?.title || collection.title,
    description: collection.seo.description || collection.description,
  };
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const [{ handle }, { after }] = await Promise.all([params, searchParams]);
  const [{ collection, products: bestsellers }, categories] = await Promise.all([
    getCollection(handle, after ?? null),
    getCategories(),
  ]);
  if (!collection) notFound();

  const { nodes, pageInfo } = collection.products;
  const category = CATEGORIES.find((c) => c.handle === handle);
  const title = category?.title ?? collection.title;
  const text = collection.description || category?.text;
  const photo = category?.photo ?? collection.image?.url;
  // A small collection should not be a dead end: show what else we make.
  const more = nodes.length < 3 && !after ? bestsellers.nodes.filter((p) => !nodes.some((n) => n.id === p.id)) : [];

  const breadcrumb = (
    <nav aria-label="Breadcrumb" className="mb-3 text-sm text-gold">
      <Link href="/" className="hover:text-ivory">Home</Link>
      <span aria-hidden="true" className="mx-2">/</span>
      <span aria-current="page">{title}</span>
    </nav>
  );

  return (
    <main>
      <ArchShape />

      {/* ── Banner ── */}
      {handle === 'all-products' ? (
        <section className="md:px-4 md:pt-6">
          <Banner first wide={shopWide} tall={shopTall} alt="Saatvik Laddu, Peanut Pista Laddu and two Millet Delight boxes behind brass plates of laddus and millet barfi" className="aspect-4/5 bg-wine text-ivory max-[379px]:aspect-3/4 md:aspect-11/5">
            {breadcrumb}
            <h1 className="text-[2rem] leading-[1.08] lg:text-5xl xl:text-6xl">{title}</h1>
            {text && <p className="mt-3 text-sm leading-relaxed text-ivory/85 max-lg:hidden">{text}</p>}
            <NotOnline />
          </Banner>
        </section>
      ) : (
        <section className="silk overflow-hidden bg-wine text-ivory [--glow:radial-gradient(30rem_24rem_at_85%_50%,var(--color-rani),transparent_75%)]">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-4 py-7 md:gap-12 md:py-7">
            <div className="min-w-0 motion-safe:animate-rise">
              {breadcrumb}
              <h1 className="text-[2rem] leading-[1.08] sm:text-5xl lg:text-6xl">{title}</h1>
              {text && <p className="mt-3 max-w-xl text-sm leading-relaxed text-ivory/85 sm:text-lg">{text}</p>}
            </div>
            {photo && (
              <div className="w-28 shrink-0 sm:w-36 lg:mr-16 lg:w-40">
                <Arch className="aspect-[2/3] bg-wine">
                  <Image src={photo} alt="" fill preload sizes="160px" className="object-cover motion-safe:animate-settle" />
                </Arch>
              </div>
            )}
          </div>
          <div className="zari text-gold" />
        </section>
      )}

      {/* ── Other categories ── */}
      <nav aria-label="Categories" className="mx-auto grid max-w-2xl auto-cols-fr grid-flow-col gap-1 px-3 pt-6 md:pt-8">
        {categories.map((c) => (
          <Link
            key={c.handle}
            href={`/collections/${c.handle}`}
            aria-current={c.handle === handle ? 'page' : undefined}
            className="group flex flex-col items-center gap-2 text-center text-xs leading-tight hover:text-rani aria-[current=page]:font-semibold aria-[current=page]:text-rani sm:text-sm"
          >
            <span className="relative size-16 overflow-hidden rounded-full outline-2 outline-offset-2 outline-gold transition-colors group-hover:outline-rani group-aria-[current=page]:outline-rani sm:size-20">
              <Image src={c.photo} alt="" fill sizes="80px" className="object-cover object-bottom" />
            </span>
            <span className="mt-1 text-balance">{c.title}</span>
          </Link>
        ))}
      </nav>

      {/* ── Products ── */}
      <section aria-label="Products" className="mx-auto max-w-7xl px-4 py-8 md:py-10">
        {nodes.length ? (
          <ShopGrid products={nodes} priority />
        ) : (
          <p className="py-8 text-center text-wine/80">Nothing on this shelf right now. Have a look at our other treats below.</p>
        )}

        {/* ponytail: forward-only cursor pagination; browser Back goes to the previous page */}
        {pageInfo.hasNextPage && pageInfo.endCursor && (
          <div className="mt-10 text-center">
            <Link href={`/collections/${handle}?after=${encodeURIComponent(pageInfo.endCursor)}`} className="btn border border-wine hover:bg-wine hover:text-ivory">
              Next page →
            </Link>
          </div>
        )}

        <ul className="mx-auto mt-8 grid max-w-2xl grid-cols-3 divide-x divide-gold text-center text-xs font-semibold leading-tight sm:text-sm">
          {FACTS.map((f) => (
            <li key={f.label} className="flex flex-col items-center gap-2 px-2">
              <MovingIcon icon={f.icon} moving={f.moving} sizes="64px" className="h-14 w-16 object-contain" />
              <span className="text-balance">{f.label}</span>
            </li>
          ))}
        </ul>
      </section>

      {more.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-14 pt-6 md:pb-20">
          <Heading note="More from our kitchen">You may also like</Heading>
          <ShopGrid products={more} />
        </section>
      )}
    </main>
  );
}
