import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Banner, Heading } from '@/components/Brand';
import BulkForm from '@/components/BulkForm';
import Icon from '@/components/Icon';
import { FSSAI_LICENCE, MIN_BULK_BOXES, PHONE } from '@/lib/site';
import bulkWide from '@/public/brand/banners/bulk.jpg';
import bulkTall from '@/public/brand/banners/bulk-phone.jpg';
import wedding from '@/public/brand/bulk/wedding.jpg';
import corporate from '@/public/brand/bulk/corporate.jpg';
import festival from '@/public/brand/bulk/festival.jpg';
import shop from '@/public/brand/bulk/shop.jpg';

export const metadata: Metadata = {
  title: 'Bulk Orders for Weddings, Companies and Festivals',
  description: 'Order handmade laddus and millet sweets in bulk for weddings, company gifts, festivals and shops. Tell us how many boxes you need and get a price on WhatsApp.',
};

const OCCASIONS = [
  { title: 'Weddings', text: 'Shaadi, engagement, baby shower', photo: wedding },
  { title: 'Companies', text: 'Gifts for your team and clients', photo: corporate },
  { title: 'Festivals', text: 'Diwali, Rakhi, Lohri, Holi', photo: festival },
  { title: 'Shops', text: 'Stores, cafes and hotels', photo: shop },
];

export default function BulkOrders() {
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

      <section id="form" className="mx-auto max-w-5xl scroll-mt-16 px-4 pt-6 md:pt-10">
        <div className="rounded-3xl bg-cream px-4 py-9 sm:p-10">
          <h2 className="text-center text-3xl sm:text-5xl">Request a Bulk Quote</h2>
          <p className="mx-auto mb-8 mt-3 max-w-xl text-center leading-relaxed text-wine/85">Looking for premium, naturally made food products in bulk? Share your requirements and our team will get in touch with you.</p>
          <BulkForm saves={!!process.env.PABBLY_WEBHOOK_URL} />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 md:py-16">
        <Heading note="For every big order">Made for your occasion</Heading>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {OCCASIONS.map((o) => (
            <li key={o.title} className="label border border-gold p-2.5 pb-5 [--line:4px]">
              <span className="label block aspect-4/3 overflow-hidden before:hidden">
                <Image src={o.photo} alt="" fill sizes="(min-width: 1024px) 250px, 45vw" className="object-cover" />
              </span>
              <h3 className="mt-3 px-1.5 text-base leading-snug">{o.title}</h3>
              <p className="px-1.5 text-xs leading-relaxed text-wine/80">{o.text}</p>
            </li>
          ))}
        </ul>
        <ul className="mt-10 grid gap-3 border-t border-gold pt-7 text-sm sm:grid-cols-3">
          <li className="flex gap-2.5"><Icon name="check" className="size-5 text-rani" /><span>Want to taste first? <Link href="/collections/all-products" className="font-semibold text-rani underline underline-offset-4">Order one box</Link></span></li>
          <li className="flex gap-2.5"><Icon name="check" className="size-5 text-rani" /><span>FSSAI Lic. No. {FSSAI_LICENCE}</span></li>
          <li className="flex gap-2.5"><Icon name="check" className="size-5 text-rani" /><span>Rather talk? <a href={`tel:${PHONE.replace(/ /g, '')}`} className="whitespace-nowrap font-semibold text-rani underline underline-offset-4">{PHONE}</a></span></li>
        </ul>
      </section>
    </main>
  );
}
