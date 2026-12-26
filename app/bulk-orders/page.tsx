import type { Metadata } from 'next';
import Link from 'next/link';
import { Banner, Heading } from '@/components/Brand';
import BulkForm from '@/components/BulkForm';
import Icon from '@/components/Icon';
import { CATALOG_QUERY } from '@/lib/queries';
import { shopifyFetch } from '@/lib/shopify';
import { FSSAI_LICENCE, MIN_BULK_BOXES, PHONE } from '@/lib/site';
import type { ShopCard } from '@/types';
import bulkWide from '@/public/brand/banners/bulk.jpg';
import bulkTall from '@/public/brand/banners/bulk-phone.jpg';

export const metadata: Metadata = {
  title: 'Bulk Orders for Weddings, Companies and Festivals',
  description: 'Order handmade laddus and millet sweets in bulk for weddings, company gifts, festivals and shops. Tell us how many boxes you need and get a price on WhatsApp.',
};

const STEPS = [
  { title: 'Tell us what you need', text: 'Fill in the form. WhatsApp opens with your answers.' },
  { title: 'Get your price', text: 'We reply with the price and the delivery date.' },
  { title: 'We cook and send', text: 'Your sweets are made fresh by hand and packed in boxes.' },
];

export default async function BulkOrders() {
  // The form still works without the product names.
  const products = await shopifyFetch<{ products: { nodes: ShopCard[] } }>(CATALOG_QUERY)
    .then((d) => d.products.nodes.map((p) => p.title.split(' | ')[0]))
    .catch(() => []);

  return (
    <main>
      <section className="md:px-4 md:pt-6">
        <Banner first wide={bulkWide} tall={bulkTall} alt="Stacks of Peanut Pista Laddu and Millet Delight boxes with ribbons, beside a big brass plate of laddus and millet barfi" className="aspect-2/3 bg-wine text-ivory md:aspect-11/5">
          <p className="mb-2 font-medium text-gold max-[359px]:hidden">Bulk orders, {MIN_BULK_BOXES} boxes or more</p>
          <h1 className="text-3xl leading-[1.1] lg:text-4xl xl:text-5xl">Homemade sweets for all your guests.</h1>
          <p className="mt-4 text-sm leading-relaxed text-ivory/85 max-lg:hidden">For weddings, companies, festivals and shops. Made by hand, in the number you need.</p>
          <a href="#form" className="btn mt-5 bg-marigold text-wine-deep hover:bg-ivory">Get a price</a>
        </Banner>
      </section>

      <section className="mx-auto max-w-5xl px-4 pt-12 md:pt-16">
        <Heading note="Three easy steps">How it works</Heading>
        <ol className="grid gap-6 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-4 sm:flex-col sm:items-center sm:text-center">
              <span className="label flex size-12 shrink-0 items-center justify-center rounded-xl bg-wine text-lg font-semibold text-gold [--line:3px]">{i + 1}</span>
              <div>
                <h3 className="text-lg leading-tight">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-wine/80">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="form" className="mx-auto max-w-5xl scroll-mt-16 px-4 py-12 md:py-16">
        <Heading note="A few quick questions">Tell us about your order</Heading>
        <BulkForm products={products} saves={!!process.env.PABBLY_WEBHOOK_URL} />
        <ul className="mt-10 grid gap-3 border-t border-gold pt-7 text-sm sm:grid-cols-3">
          <li className="flex gap-2.5"><Icon name="check" className="size-5 text-rani" /><span>Want to taste first? <Link href="/collections/all-products" className="font-semibold text-rani underline underline-offset-4">Order one box</Link></span></li>
          <li className="flex gap-2.5"><Icon name="check" className="size-5 text-rani" /><span>FSSAI Lic. No. {FSSAI_LICENCE}</span></li>
          <li className="flex gap-2.5"><Icon name="check" className="size-5 text-rani" /><span>Rather talk? <a href={`tel:${PHONE.replace(/ /g, '')}`} className="whitespace-nowrap font-semibold text-rani underline underline-offset-4">{PHONE}</a></span></li>
        </ul>
      </section>
    </main>
  );
}
