import { Fragment } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Poppins } from 'next/font/google';
import { getCategories } from '@/lib/categories';
import { shopifyFetch } from '@/lib/shopify';
import { HOME_QUERY } from '@/lib/queries';
import { REVIEWS } from '@/lib/reviews';
import { INSTAGRAM, whatsapp } from '@/lib/site';
import HomeMotion from '@/components/HomeMotion';
import { Arch, ArchShape, Banner, Heading, MovingIcon } from '@/components/Brand';
import Icon from '@/components/Icon';
import ProductCard from '@/components/ProductCard';
import type { ProductCard as Card } from '@/types';
// Imported (not '/brand/x.jpg' strings) so the URL changes with the file and caches never show an old photo.
import heroPhoto from '@/public/brand/hero.jpg';
import ingredientsPhoto from '@/public/brand/ingredients.jpg';
import handmadePhoto from '@/public/brand/handmade.jpg';
import familyWide from '@/public/brand/banners/family.jpg';
import familyTall from '@/public/brand/banners/family-phone.jpg';
import dryfruitWide from '@/public/brand/banners/dryfruit.jpg';
import dryfruitTall from '@/public/brand/banners/dryfruit-phone.jpg';
import instagramPhoto from '@/public/brand/instagram.jpg';
import bhabuMaaArt from '@/public/brand/bhabu-maa.webp';
import offersArt from '@/public/brand/bhabu-maa-offers.webp';
import fssaiLogo from '@/public/brand/fssai.svg';
// 3D icons standing still. The moving ones (.avif) are used by their address: Next.js cannot import that kind of file yet.
import truck from '@/public/brand/icons/truck.webp';
import fresh from '@/public/brand/icons/fresh.webp';
import noSugar from '@/public/brand/icons/no-sugar.webp';
import kitchen from '@/public/brand/icons/kitchen.webp';
import natural from '@/public/brand/icons/natural.webp';
import love from '@/public/brand/icons/love.webp';
import neeta from '@/public/brand/reviews/neeta.soni.108.webp';
import sapan from '@/public/brand/reviews/sapan_1303.webp';

// Montserrat has no Hindi letters. Poppins has them in the same round style: only for the name on the hero photo.
const hindi = Poppins({ subsets: ['devanagari'], weight: '600' });

const SHOP_ALL = '/collections/all-products';

const TRUST = [
  { icon: truck, moving: '/brand/icons/truck.avif', label: 'Free shipping' },
  { icon: fssaiLogo, label: 'FSSAI certified' },
  { icon: fresh, moving: '/brand/icons/fresh.avif', label: 'Freshly made' },
];

const PROMISES = [
  { icon: noSugar, moving: '/brand/icons/no-sugar.avif', title: 'No artificial sugar, no palm oil' },
  { icon: kitchen, moving: '/brand/icons/kitchen.avif', title: 'From kitchen, not factory' },
  { icon: natural, moving: '/brand/icons/natural.avif', title: '100% natural, no preservatives' },
  { icon: love, moving: '/brand/icons/love.avif', title: "Made with mom's love" },
];

// Bhabu Maa's drawing is cut into five see-through layers, stacked in one picture so they always load
// together. Listed here from back to front; `layer` is the place in the picture, `origin` the joint.
const NANI = [
  { layer: 0, move: 'origin-[32.1%_59.7%] motion-safe:animate-wave' }, // arm with the spatula
  { layer: 4, move: '' }, // body and table
  { layer: 1, move: 'origin-[49.4%_39.9%] motion-safe:animate-nod' }, // head
  { layer: 2, move: 'origin-[67.4%_61.5%] motion-safe:animate-stir' }, // arm with the spoon
  { layer: 3, move: '' }, // sleeve over that arm
];
const STEAM = ['left-[17%] bottom-[19%]', 'left-[43%] bottom-[20%]', 'left-[22%] bottom-[21%]', 'left-[47%] bottom-[22%]'];
const STEAM_HELP = ['left-[85%] bottom-[27%]', 'left-[90%] bottom-[29%]'];

const STATS = [
  { value: '74', label: 'years of family recipes' },
  { value: '100%', label: 'natural ingredients' },
  { value: '0', label: 'preservatives or colours' },
];


// Short ones, shown under the photo like comments on a post.
const SHORT_REVIEWS = [
  { user: 'neeta.soni.108', photo: neeta, text: 'very nice 🙌💗🙌' },
  { user: 'sapan_1303', photo: sapan, text: 'Well done 🙌🏼❤️❤️' },
];

// A tap opens WhatsApp with the question already typed.
const QUESTIONS = ['Which box is best for a gift?', 'What is inside the laddus?'];

const FAQS = [
  {
    q: 'What makes Bhabu Maa Ki Rasoi unique?',
    a: 'We carry forward a 74-year-old family legacy rooted in pure, home-style cooking. All our products are handmade with natural ingredients, just like our founder Bhabu Maa used to make for her family.',
  },
  {
    q: 'Do you use preservatives or artificial colors?',
    a: 'No. We never use any preservatives, artificial sweeteners, or synthetic colors. Everything is made fresh with 100% natural ingredients.',
  },
  {
    q: 'Is the food actually handmade?',
    a: 'Yes. All our sweets and snacks are handmade in small batches using traditional methods passed down through generations.',
  },
  {
    q: 'Why is it called Bhabu Maa Ki Rasoi?',
    a: 'The name honors our founder’s mother, who inspired the philosophy of feeding with love, care, and honesty. It’s a tribute to her timeless kitchen values.',
  },
  {
    q: 'How do you ensure quality in every batch?',
    a: 'Every ingredient is carefully sourced, and our team follows slow-cooking, small-batch preparation to preserve authentic taste and nutrition.',
  },
];

const BUTTON = 'btn bg-marigold text-wine-deep hover:bg-ivory';
const BUTTON_LINE = 'btn border border-gold/70 hover:bg-gold hover:text-wine-deep';

function Steam({ place, i }: { place: string; i: number }) {
  return (
    <svg viewBox="0 0 24 100" className={`absolute w-[2.4%] text-ivory opacity-60 motion-safe:animate-steam ${place}`} style={{ '--delay': `${-0.9 * i}s` } as React.CSSProperties} fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" aria-hidden="true">
      <path d="M12 95C-2 76 24 66 12 48S4 22 14 6" />
    </svg>
  );
}

export default async function Home() {
  const [{ products }, categories] = await Promise.all([
    shopifyFetch<{ products: { nodes: Card[] } }>(HOME_QUERY),
    getCategories(),
  ]);

  return (
    <main>
      <HomeMotion />
      <ArchShape />

      {/* ── Hero ── */}
      <section data-hero className="silk overflow-hidden bg-wine text-ivory [--glow:radial-gradient(34rem_36rem_at_50%_78%,var(--color-rani),transparent_75%)] md:[--glow:radial-gradient(56rem_44rem_at_80%_44%,#c4145a,transparent_72%)]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 md:grid-cols-[1.15fr_0.85fr] md:py-20">
          <div>
            <p className="mb-4 font-medium text-gold motion-safe:animate-rise">
              Handmade in small batches
            </p>
            <h1 className="text-[2.6rem] leading-[1.06] sm:text-6xl md:text-[2.6rem] lg:text-[3.4rem] xl:text-[4.25rem]">
              Healthy snacks &amp; mithai, <span className="text-marigold xl:block">just like Maa made.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-ivory/85 [--delay:80ms] motion-safe:animate-rise">
              Laddus and millet delights made with 100% natural ingredients. No artificial sugar, no palm oil,
              no preservatives. A 74-year-old family recipe, delivered to your door.
            </p>
            <div className="mt-8 grid max-w-md grid-cols-2 gap-3 [--delay:160ms] motion-safe:animate-rise">
              <Link href={SHOP_ALL} className={BUTTON}>Shop now</Link>
              <a href="#story" className={BUTTON_LINE}>Our story</a>
            </div>
            <ul className="label mt-5 grid max-w-md grid-cols-3 divide-x divide-gold bg-ivory px-2 py-4 text-center text-xs font-semibold leading-tight text-wine [--delay:240ms] [--line:5px] motion-safe:animate-rise sm:text-[13px]">
              {TRUST.map((t) => (
                <li key={t.label} className="flex flex-col items-center gap-2 px-2">
                  <MovingIcon icon={t.icon} moving={t.moving} sizes="64px" className="h-14 w-16 object-contain" />
                  {t.label}
                </li>
              ))}
            </ul>
          </div>

          <div data-hero-photo className="relative mx-auto w-full max-w-[300px] sm:max-w-sm">
            <Arch className="aspect-[9/16]">
              <Image
                src={heroPhoto}
                alt="Peanut Pista Laddu and Millet Delight boxes against a pink wall, behind a brass plate of laddus and barfi with marigold flowers"
                fill
                preload
                sizes="(min-width: 640px) 384px, 280px"
                className="object-cover motion-safe:animate-settle"
              />
              <p lang="hi" className={`absolute inset-x-0 top-[13%] text-center ${hindi.className} text-[12cqw] leading-[1.3] text-gold-light`}>
                भाबू माँ<br />की रसोई
              </p>
            </Arch>
          </div>
        </div>
        <div className="zari text-gold" />
      </section>

      {/* ── Promises ── */}
      <section>
        <ul className="mx-auto grid max-w-7xl grid-cols-2 px-4 pt-2 lg:grid-cols-4 lg:pt-6">
          {PROMISES.map((p) => (
            <li key={p.title} className="border-gold px-2 py-4 odd:border-r max-lg:nth-[-n+2]:border-b lg:py-2 lg:not-last:border-r">
              <div data-reveal className="flex flex-col items-center gap-2 text-center">
                <MovingIcon icon={p.icon} moving={p.moving} sizes="144px" className="w-28 lg:w-36" />
                <span className="text-balance text-sm font-semibold leading-snug sm:text-base">
                  {/* Break after the comma, not in the middle of "no palm oil" */}
                  {p.title.split(/(?<=,) /).map((part) => <Fragment key={part}><span className="inline-block">{part}</span> </Fragment>)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ── Bestsellers ── */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:py-20">
        <Heading note="Fresh from the kitchen">Our bestsellers</Heading>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          <Link
            data-reveal
            href={categories.some((c) => c.handle === 'winter-special') ? '/collections/winter-special' : SHOP_ALL}
            className="group relative col-span-2 flex flex-col overflow-hidden rounded-2xl bg-[#800331] text-ivory md:min-h-[22rem] md:justify-center"
          >
            <div className="relative aspect-[5/4] sm:aspect-[2/1] md:absolute md:inset-0 md:aspect-auto">
              <Image
                src={ingredientsPhoto}
                alt="Laddus and millet barfi on a brass plate, on pink silk, surrounded by bowls of dates, peanuts, pistachios, makhana, millets and seeds"
                fill
                sizes="(min-width: 1024px) 640px, 100vw"
                className="object-cover object-right md:object-left"
              />
            </div>
            <div className="relative p-6 md:w-[41%] md:py-8 md:pl-8 md:pr-0 lg:w-1/2 xl:w-[46%]">
              <p className="mb-2 font-medium text-gold-light">Winter special</p>
              <h3 className="text-2xl leading-tight xl:text-3xl">Warm, nourishing treats for the season.</h3>
              <p className="mt-3 text-sm text-ivory/85">
                Clean ingredients that keep the body warm and naturally support immunity.
              </p>
              <span className="btn mt-6 bg-marigold text-wine-deep group-hover:bg-ivory">
                Shop now →
              </span>
            </div>
          </Link>
          {products.nodes.map((p) => (
            <div key={p.id} data-reveal>
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </section>

      {/* ── All boxes ── */}
      <section className="pb-16 md:px-4 md:pb-20">
        <Banner wide={familyWide} tall={familyTall} alt="Peanut Pista Laddu, Saatvik Laddu, Millet Delight Ragi and Millet Delight Jowar boxes with peanuts, dates and seeds" className="aspect-2/3 md:aspect-[2000/723]">
          <h2 className="text-3xl leading-[1.1] md:text-2xl lg:text-4xl xl:text-5xl">Meet the whole family.</h2>
          <p className="mt-4 text-sm leading-relaxed max-lg:hidden">Laddus rolled by hand and millet delights cut by hand, in small batches.</p>
          <Link href={SHOP_ALL} className="btn mt-5 bg-wine text-ivory hover:bg-rani">Shop all products</Link>
        </Banner>
      </section>

      {/* ── Categories ── */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-16 md:pb-20">
          <Heading note="Find your favourite">Shop by category</Heading>
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {categories.map((c) => (
              <Link key={c.handle} data-reveal href={`/collections/${c.handle}`} className="group flex flex-col items-center text-center">
                <Arch className="aspect-[2/3] bg-wine">
                  <Image
                    src={c.photo}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 290px, 50vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </Arch>
                <h3 className="mt-4 text-xl leading-tight sm:text-2xl">{c.title}</h3>
                <p className="mb-3 mt-1 max-w-60 text-balance text-sm text-wine/75">{c.text}</p>
                <span className="mt-auto border-b-2 border-marigold pb-0.5 text-sm font-semibold text-rani">
                  Shop <span className="inline-block transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── Handmade ── */}
      <section className="relative flex flex-col overflow-hidden bg-[#160907] text-ivory lg:min-h-[42rem] lg:justify-center">
        <div data-drift className="relative aspect-[5/4] overflow-hidden sm:aspect-[2/1] lg:absolute lg:inset-0 lg:aspect-auto">
          <Image
            src={handmadePhoto}
            alt="Hands with red and gold bangles rolling a laddu above a brass plate of laddus, with bowls of dates, peanuts, pistachios and seeds"
            fill
            sizes="100vw"
            className="object-cover object-[right_35%]"
          />
          <div className="absolute inset-y-0 left-0 hidden w-2/5 bg-linear-to-r from-[#160907] to-transparent lg:block" />
        </div>
        <div className="relative mx-auto w-full max-w-7xl px-4 py-12 lg:py-20">
          <div data-reveal className="lg:max-w-md">
            <p className="mb-3 font-medium text-gold">From kitchen, not factory</p>
            <h2 className="text-4xl leading-[1.08] sm:text-5xl">Handmade in small batches.</h2>
            <p className="mt-5 leading-relaxed text-ivory/85">
              Every ingredient is carefully sourced, then slow-cooked the traditional way, using methods passed
              down through generations.
            </p>
            <Link href={SHOP_ALL} className={`mt-8 ${BUTTON}`}>
              Shop all products
            </Link>
          </div>
        </div>
      </section>

      {/* ── Story ── */}
      <section id="story" className="scroll-mt-20 bg-marigold">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-20">
          <div data-reveal className="mx-auto w-full max-w-md">
            <Arch className="aspect-[4/5] silk bg-rani" line="text-wine">
              <div data-nani role="img" aria-label="Illustration of Bhabu Maa smiling, waving her spatula and stirring a pot" className="absolute bottom-0 left-[-14%] aspect-[1080/797] w-[134%] data-away:**:[animation-play-state:paused]">
                {NANI.map(({ layer, move }) => (
                  <div key={layer} className={`absolute inset-0 overflow-hidden ${move}`}>
                    <Image src={bhabuMaaArt} alt="" sizes="(min-width: 768px) 600px, 134vw" className="absolute w-full max-w-none" style={{ top: `${-100 * layer}%` }} />
                  </div>
                ))}
                {STEAM.map((place, i) => <Steam key={place} place={place} i={i} />)}
              </div>
            </Arch>
          </div>
          <div data-reveal>
            <p className="mb-3 font-medium text-wine/85">Our story</p>
            <h2 className="text-4xl leading-[1.08] sm:text-5xl">Inspired by a mother who fed everyone with love.</h2>
            <p className="mt-5 leading-relaxed text-wine">
              Bhabu Maa Ki Rasoi is inspired by my mother, who had a special way of making everyone feel at home
              with her food. She would happily feed anyone who came to our house, always using pure, natural
              ingredients. For her, food was never just about taste. It was about love, care, and making sure
              everyone felt nourished.
            </p>
            <p className="mt-4 leading-relaxed text-wine">
              We carry that tradition forward: food that’s simple, pure, and made with the same attention she
              put into every meal.
            </p>
            <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-wine/30 pt-6">
              {STATS.map((s) => (
                <div key={s.label}>
                  <dt className="text-3xl font-semibold tracking-tight sm:text-4xl">{s.value}</dt>
                  <dd className="mt-1 text-xs leading-snug text-wine/90 sm:text-sm">{s.label}</dd>
                </div>
              ))}
            </dl>
            <Link href="/pages/about-us" className="btn mt-8 bg-wine text-ivory hover:bg-rani">
              More about us
            </Link>
          </div>
        </div>
      </section>

      {/* ── Reviews ── */}
      <section className="silk overflow-hidden bg-wine text-ivory [--glow:radial-gradient(52rem_40rem_at_50%_60%,#8a0f42,transparent_75%)]">
        <div className="mx-auto max-w-7xl px-4 py-16 md:py-24">
          <Heading note="Real comments from our Instagram">What our customers say</Heading>
          <div className="grid gap-4 lg:grid-cols-[5fr_8fr] lg:gap-5">
            {/* Phones: swipe sideways (never up and down, or the list would catch the finger that scrolls the page).
                Large screens: the first comment is the big one. */}
            <ul className="-mx-4 -mb-8 flex snap-x snap-mandatory gap-3 overflow-x-auto overflow-y-hidden px-4 pb-8 [scrollbar-width:none] lg:order-last lg:mx-0 lg:mb-0 lg:grid lg:grid-cols-2 lg:gap-5 lg:overflow-visible lg:p-0">
              {REVIEWS.map((r) => (
                <li key={r.user} data-reveal className="group w-[84%] max-w-sm shrink-0 snap-center first:text-lg lg:w-auto lg:max-w-none lg:first:col-span-2 lg:first:text-2xl">
                  <figure className="label flex h-full flex-col justify-between gap-7 bg-ivory p-8 text-wine group-nth-[3n+1]:bg-marigold group-nth-[3n]:bg-rani group-nth-[3n]:text-ivory sm:p-10">
                    <blockquote className="font-medium leading-relaxed">{r.text}</blockquote>
                    <figcaption className="flex items-center gap-3 text-sm">
                      {r.photo && <Image src={r.photo} alt="" sizes="48px" className="size-12 rounded-full ring-2 ring-current/25 ring-offset-2 ring-offset-transparent" />}
                      <span className="min-w-0 leading-snug">
                        <b className="block wrap-anywhere font-semibold">{r.user}</b>
                        <span className="mt-0.5 flex items-center gap-1.5 opacity-90"><Icon name="instagram" className="size-3.5" /> Instagram</span>
                      </span>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>

            <a data-reveal href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="group flex flex-col overflow-hidden rounded-[1.25rem] bg-wine-deep [corner-shape:scoop]">
              <span className="relative block aspect-square grow overflow-hidden sm:aspect-video lg:aspect-auto">
                <Image src={instagramPhoto} alt="Peanut Pista Laddu box beside a brass plate of laddus and lit diyas" fill sizes="(min-width: 1024px) 480px, 100vw" className="object-cover object-[50%_60%] transition-transform duration-700 group-hover:scale-105" />
              </span>
              <span className="flex flex-col gap-2.5 p-6 text-sm">
                {SHORT_REVIEWS.map((r) => (
                  <span key={r.user} className="flex items-center gap-2.5">
                    <Image src={r.photo} alt="" sizes="32px" className="size-8 rounded-full" />
                    <span><b className="font-semibold">{r.user}</b> {r.text}</span>
                  </span>
                ))}
                <span className="btn mt-2.5 bg-ivory text-wine-deep group-hover:bg-marigold">
                  <Icon name="instagram" /> See more on Instagram
                </span>
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* ── Dryfruit Mix: not in the Shopify store yet, so the button opens WhatsApp. When it is, link to its product page. ── */}
      <section className="md:px-4 md:py-20">
        <Banner wide={dryfruitWide} tall={dryfruitTall} alt="Green Dryfruit Mix Roasted Masala pouch beside a wooden bowl of cashews, almonds and seeds" className="aspect-2/3 text-ivory md:aspect-2/1 md:items-start md:justify-end lg:pt-10">
          <p className="mb-2 font-medium text-gold max-[379px]:hidden md:max-lg:hidden">Not only sweets</p>
          <h2 className="text-3xl leading-[1.1] lg:text-4xl xl:text-5xl">Dryfruit Mix, roasted masala.</h2>
          <p className="mt-4 text-sm leading-relaxed text-ivory/85 max-lg:hidden">Nuts and seeds with a savoury masala coat.</p>
          <a href={whatsapp('Hi! I would like to know about the Dryfruit Mix (Roasted Masala).')} target="_blank" rel="noopener noreferrer" className={`${BUTTON} mt-5`}><Icon name="whatsapp" className="size-5" /> Ask on WhatsApp</a>
          <p className="mt-3 text-xs">Not in the online shop yet.</p>
        </Banner>
      </section>

      {/* ── FAQs ── */}
      <section className="bg-cream">
        <div className="mx-auto max-w-3xl px-4 py-16 md:py-20">
          <Heading note="Good to know">Brand FAQs</Heading>
          <div className="border-t border-gold">
            {FAQS.map((f) => (
              <details key={f.q} data-reveal className="group border-b border-gold py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {f.q}
                  <span className="text-2xl leading-none text-rani transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-3 max-w-prose leading-relaxed text-wine/85">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── Help ── */}
      <section className="silk overflow-hidden bg-rani text-wine [--glow:radial-gradient(44rem_34rem_at_25%_80%,#d91f63,transparent_72%)]">
        <div className="mx-auto grid max-w-6xl items-end px-4 pt-14 md:grid-cols-[5fr_6fr] md:gap-10 md:pt-16">
          <div data-reveal className="relative md:order-last md:mb-16 md:self-center">
            <div className="label bg-ivory px-7 py-9 sm:p-11">
              <h2 className="text-3xl sm:text-4xl">Not sure what to order?</h2>
              <p className="mt-3 text-wine/85">Ask us on WhatsApp. Tap a question and it is already typed for you.</p>
              <ul className="mt-6 flex flex-wrap gap-2.5">
                {QUESTIONS.map((q) => (
                  <li key={q}>
                    <a href={whatsapp(`Hi! ${q}`)} target="_blank" rel="noopener noreferrer" className="inline-block rounded-2xl rounded-bl-none bg-cream px-4 py-3 text-sm font-medium transition-colors hover:bg-marigold">{q}</a>
                  </li>
                ))}
                <li><Link href="/bulk-orders" className="inline-block rounded-2xl rounded-bl-none bg-cream px-4 py-3 text-sm font-medium transition-colors hover:bg-marigold">Order in bulk →</Link></li>
              </ul>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href={whatsapp()} target="_blank" rel="noopener noreferrer" className="btn grow bg-wine text-ivory hover:bg-rani">
                  <Icon name="whatsapp" className="size-6 text-[#25d366]" /> Chat on WhatsApp
                </a>
                <Link href={SHOP_ALL} className="btn grow border border-wine/50 hover:bg-wine hover:text-ivory">Shop all products</Link>
              </div>
            </div>
            {/* The tail of the speech bubble points at Bhabu Maa */}
            <svg viewBox="0 0 40 30" className="absolute left-[46%] top-full -mt-px w-10 text-ivory md:-left-7 md:top-[72%] md:mt-0 md:rotate-90 lg:top-1/2" fill="currentColor" aria-hidden="true">
              <path d="M0 0h40C26 4 16 14 14 30 12 16 8 6 0 0Z" />
            </svg>
          </div>
          <div className="@container relative mx-auto mt-10 w-full max-w-sm md:mt-0 md:max-w-lg">
            <Image src={offersArt} alt="Illustration of Bhabu Maa offering a bowl of food" sizes="(min-width: 768px) 500px, 384px" className="w-full" />
            {STEAM_HELP.map((place, i) => <Steam key={place} place={place} i={i} />)}
          </div>
        </div>
      </section>
    </main>
  );
}
