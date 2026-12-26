import Image from 'next/image';
import { Heading, MovingIcon } from '@/components/Brand';
import Icon from '@/components/Icon';
import type { Details } from '@/lib/product-details';
import bowls from '@/public/brand/bowls.jpg';
import handmade from '@/public/brand/handmade.jpg';
import kitchen from '@/public/brand/icons/kitchen.webp';
import love from '@/public/brand/icons/love.webp';
import natural from '@/public/brand/icons/natural.webp';
import noSugar from '@/public/brand/icons/no-sugar.webp';

const SECTION = 'mx-auto max-w-7xl px-4 pb-14 md:pb-20';
const WHY = [
  { icon: noSugar, moving: '/brand/icons/no-sugar.avif', label: 'No refined sugar' },
  { icon: natural, moving: '/brand/icons/natural.avif', label: 'No preservatives' },
  { icon: kitchen, moving: '/brand/icons/kitchen.avif', label: 'From a home kitchen' },
  { icon: love, moving: '/brand/icons/love.avif', label: 'Made with love' },
];

/** The picture part of a product page: ingredients, nutrition, when to eat it, facts and how it is made. */
export default function ProductDetails({ name, details: d }: { name: string; details: Details }) {
  const compare = [
    ['Sweetness', d.sweetener, 'Often refined sugar'],
    ['Preservatives', 'None', 'Often added'],
    ['Artificial colour', 'None', 'Often added'],
    ['Made', 'By hand, small batches', 'By machine, big batches'],
  ];

  return (
    <>
      <section className={SECTION}>
        <Heading note="Real food you know by name">What is inside</Heading>
        <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-x-4 gap-y-8 text-center sm:grid-cols-4">
          {d.ingredients.map((i) => (
            <li key={i.name}>
              {/* One photo holds all 12 bowls (3 across, 4 down). Each circle shows one of them. */}
              <span className="relative mx-auto mb-3 block aspect-square w-32 overflow-hidden rounded-full border border-gold sm:w-40">
                <Image src={bowls} alt="" sizes="480px" className="absolute h-[400%] w-[300%] max-w-none" style={{ left: `${(i.bowl % 3) * -100}%`, top: `${Math.floor(i.bowl / 3) * -100}%` }} />
              </span>
              <b className="block font-semibold">{i.name}</b>
              <span className="text-sm text-wine/80">{i.why}</span>
            </li>
          ))}
        </ul>

        {d.nutrition && (
          <div className="mx-auto mt-12 max-w-5xl rounded-2xl border border-gold px-4 py-6 text-center sm:px-8">
            <h3 className="text-lg">In 100 gm</h3>
            <dl className="mt-4 grid grid-cols-2 gap-y-5 sm:grid-cols-4 sm:divide-x sm:divide-gold">
              {d.nutrition.main.map(([value, label]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-sm">{label}</dt>
                  <dd className="text-3xl font-semibold text-rani">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-xs leading-relaxed text-wine/80">{d.nutrition.more}</p>
          </div>
        )}
      </section>

      <section className={`${SECTION} grid items-center gap-8 md:grid-cols-2 md:gap-12`}>
        <Image src={d.moment.photo} alt={d.moment.alt} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-3/2 w-full rounded-2xl object-cover" />
        <div>
          <h2 className="text-3xl leading-tight sm:text-4xl">{d.moment.title}</h2>
          <p className="mt-4 leading-relaxed text-wine/85">{d.moment.text}</p>
          <h3 className="mb-3 mt-6 font-semibold">Good for</h3>
          <ul className="grid gap-x-4 gap-y-2.5 text-sm sm:grid-cols-2">
            {d.moment.goodFor.map((g) => (
              <li key={g} className="flex gap-2"><Icon name="check" className="mt-0.5 size-4 text-rani" />{g}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className={SECTION}>
        <Heading note="See the difference before you buy">Homemade or packaged?</Heading>
        <ul className="mx-auto mb-10 grid max-w-4xl grid-cols-2 gap-6 text-center text-sm font-semibold sm:grid-cols-4">
          {WHY.map((w) => (
            <li key={w.label} className="flex flex-col items-center gap-2">
              <MovingIcon icon={w.icon} moving={w.moving} sizes="96px" className="h-20 w-24 object-contain" />
              {w.label}
            </li>
          ))}
        </ul>
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="overflow-hidden rounded-2xl border border-gold">
            <table className="h-full w-full text-left text-sm">
              <thead>
                <tr className="align-bottom">
                  <td className="w-[28%]" />
                  <th scope="col" className="bg-wine px-3 py-4 font-semibold text-ivory sm:px-4">{name}</th>
                  <th scope="col" className="px-3 py-4 font-medium text-wine/80 sm:px-4">Many packaged sweets</th>
                </tr>
              </thead>
              <tbody>
                {compare.map(([label, ours, others]) => (
                  <tr key={label} className="border-t border-gold/60">
                    <th scope="row" className="px-3 py-3.5 font-medium sm:px-4">{label}</th>
                    <td className="bg-wine px-3 py-3.5 font-semibold text-ivory sm:px-4">{ours}</td>
                    <td className="px-3 py-3.5 text-wine/80 sm:px-4">{others}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <dl className="divide-y divide-gold/60 rounded-2xl border border-gold text-sm">
            {d.facts.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[28%_1fr] gap-3 px-4 py-3">
                <dt className="font-semibold">{label}</dt>
                <dd className="text-wine/85">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className={SECTION}>
        <div className="relative overflow-hidden rounded-2xl bg-[#160907] text-ivory md:flex md:min-h-96 md:items-center">
          <Image src={handmade} alt="Hands with red and gold bangles rolling a laddu above a brass plate of laddus" sizes="(min-width: 1280px) 1280px, 100vw" className="aspect-3/2 w-full object-cover object-[85%_50%] md:absolute md:inset-0 md:h-full" />
          <div className="relative p-6 md:w-[42%] md:p-10">
            <h2 className="text-3xl leading-tight sm:text-4xl">Made the way Bhabu Maa made it</h2>
            <p className="mt-4 leading-relaxed text-ivory/85">She fed everyone who came to our house, always with pure, natural ingredients. We cook the same way today: by hand and in small batches.</p>
          </div>
        </div>
      </section>
    </>
  );
}
