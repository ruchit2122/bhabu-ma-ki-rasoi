'use client';

import { useState, useSyncExternalStore } from 'react';
import Image, { type StaticImageData } from 'next/image';
import Icon from '@/components/Icon';
import { MIN_BULK_BOXES, PHONE, whatsapp } from '@/lib/site';
import { track } from '@/lib/utils';
import wedding from '@/public/brand/bulk/wedding.jpg';
import corporate from '@/public/brand/bulk/corporate.jpg';
import festival from '@/public/brand/bulk/festival.jpg';
import shop from '@/public/brand/bulk/shop.jpg';

// `business`: also ask for the company name and GST number.
const OCCASIONS: { name: string; text: string; photo: StaticImageData; business?: boolean }[] = [
  { name: 'Wedding or function', text: 'Shaadi, engagement, baby shower', photo: wedding },
  { name: 'Company gifts', text: 'For your team and clients', photo: corporate, business: true },
  { name: 'Festival', text: 'Diwali, Rakhi, Lohri, Holi', photo: festival },
  { name: 'Shop or resale', text: 'Stores, cafes and hotels', photo: shop, business: true },
];

const FIELD = 'mt-1.5 block w-full rounded-xl border border-gold bg-ivory px-4 py-3 text-base placeholder:text-wine/55 focus:border-rani focus:outline-2 focus:outline-rani';

const never = () => () => {};
const tomorrow = () => new Date(Date.now() + 86_400_000).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }); // 2026-12-31

function Field({ label, optional, wide, ...input }: { label: string; optional?: boolean; wide?: boolean } & React.ComponentProps<'input'>) {
  return (
    <label className={`block text-sm font-semibold ${wide ? 'sm:col-span-2' : ''}`}>
      {label}{optional && <span className="font-normal text-wine/75"> (optional)</span>}
      <input required={!optional} maxLength={120} className={`${FIELD} font-normal`} {...input} />
    </label>
  );
}

/** Bulk order questions. "Send" opens WhatsApp with every answer already typed, and also sends them to our sheet
    (app/api/bulk-order) when that is set up (`saves`). */
export default function BulkForm({ products, saves }: { products: string[]; saves: boolean }) {
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [link, setLink] = useState('');
  const [saved, setSaved] = useState(false);
  const earliest = useSyncExternalStore(never, tomorrow, () => ''); // the visitor's day, not the day the page was built

  function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (name: string) => String(data.get(name) ?? '').trim();
    const date = new Date(get('date')).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    const lines = [
      ['For', occasion.name],
      ['Products', data.getAll('product').join(', ') || 'Please suggest'],
      ['Boxes (400 gm)', get('boxes')],
      ['Needed by', date],
      ['Deliver to', `${get('city')} ${get('pincode')}, ${get('places')}`],
      ['Name', get('name')],
      ['Phone', get('phone')],
      ['Email', get('email')],
      ['Company', get('company')],
      ['GST number', get('gst').toUpperCase()],
      ['Message', get('message')],
    ];
    const url = whatsapp(['*Bulk order*', ...lines.filter(([, value]) => value).map(([name, value]) => `${name}: ${value}`)].join('\n'));
    track('Lead', { content_name: 'Bulk order', content_category: occasion.name });
    setLink(url);
    setSaved(false);
    // keepalive: it still arrives when the phone jumps to WhatsApp. If it fails, the WhatsApp message is still there.
    if (saves) {
      fetch('/api/bulk-order', {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(data), occasion: occasion.name, products: data.getAll('product').join(', ') || 'Please suggest' }),
      })
        .then((res) => (res.ok ? res.json() : { saved: false }))
        .then((answer: { saved: boolean }) => setSaved(answer.saved))
        .catch(() => {});
    }
    window.open(url, '_blank', 'noopener');
  }

  return (
    <form onSubmit={send} className="space-y-9">
      <fieldset>
        <legend className="mb-3.5 text-xl font-semibold">What is it for?</legend>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {OCCASIONS.map((o) => (
            <label key={o.name} className="label group cursor-pointer border border-gold bg-ivory p-2.5 pb-5 transition-colors [--line:4px] hover:border-rani has-checked:border-rani has-checked:bg-cream has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-rani">
              <input type="radio" name="occasion" checked={o === occasion} onChange={() => setOccasion(o)} className="sr-only" />
              <span className="label block aspect-4/3 overflow-hidden before:hidden">
                <Image src={o.photo} alt="" fill sizes="(min-width: 1024px) 250px, 45vw" className="object-cover" />
              </span>
              <span className="mt-2.5 flex items-start justify-between gap-1 px-1.5">
                <span className="leading-snug">
                  <b className="block text-sm font-semibold sm:text-base">{o.name}</b>
                  <span className="text-xs text-wine/80">{o.text}</span>
                </span>
                <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center rounded-full bg-rani text-ivory opacity-0 transition-opacity group-has-checked:opacity-100 max-sm:absolute max-sm:right-4 max-sm:top-4">
                  <Icon name="check" className="size-3" />
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3.5 text-xl font-semibold">Your order</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <div role="group" aria-labelledby="bulk-products" className="sm:col-span-2">
            <p id="bulk-products" className="text-sm font-semibold">Products<span className="font-normal text-wine/75"> (choose one or more)</span></p>
            <div className="mt-2 flex flex-wrap gap-2.5">
              {[...products, 'Not sure, please suggest'].map((p) => (
                <label key={p} className="flex cursor-pointer items-center gap-2 rounded-full border border-gold px-4 py-2.5 text-sm font-medium transition-colors hover:border-rani has-checked:border-rani has-checked:bg-rani has-checked:text-ivory has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-rani">
                  <input type="checkbox" name="product" value={p} className="size-4 accent-marigold" />
                  {p}
                </label>
              ))}
            </div>
          </div>
          <Field label={`How many boxes of 400 gm? (${MIN_BULK_BOXES} or more)`} name="boxes" type="number" inputMode="numeric" min={MIN_BULK_BOXES} max={100000} placeholder={`For example ${MIN_BULK_BOXES}`} />
          <Field label="When do you need it?" name="date" type="date" min={earliest} />
          <Field label="Delivery city" name="city" autoComplete="address-level2" />
          <Field label="PIN code" name="pincode" inputMode="numeric" pattern="[1-9][0-9]{5}" title="6 numbers, like 380015" autoComplete="postal-code" placeholder="6 numbers" />
          <label className="block text-sm font-semibold sm:col-span-2">
            Where should we send it?
            <span className="relative block">
              <select name="places" className={`${FIELD} appearance-none pr-12 font-normal`}>
                <option>All to one address</option>
                <option>To many addresses</option>
                <option>I will pick it up</option>
              </select>
              <Icon name="arrow" className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 rotate-90" />
            </span>
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3.5 text-xl font-semibold">About you</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Your name" name="name" autoComplete="name" />
          <Field label="Phone number" name="phone" type="tel" pattern="[0-9+ ]{10,16}" title="At least 10 numbers" autoComplete="tel" placeholder="10 numbers" />
          {occasion.business && <Field label="Company or shop name" name="company" autoComplete="organization" />}
          {occasion.business && <Field label="GST number" name="gst" optional pattern="[0-9A-Za-z]{15}" title="15 letters and numbers" autoCapitalize="characters" />}
          <Field label="Email" name="email" type="email" optional wide autoComplete="email" />
          <label className="block text-sm font-semibold sm:col-span-2">
            Anything else?<span className="font-normal text-wine/75"> (optional)</span>
            <textarea name="message" rows={3} maxLength={600} placeholder="Budget for each box, packing, allergies, or your questions" className={`${FIELD} font-normal`} />
          </label>
        </div>
      </fieldset>

      <div>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button className="btn w-full bg-rani text-base text-ivory hover:bg-wine"><Icon name="whatsapp" className="size-5" /> Send on WhatsApp</button>
        <div role="status">
          {link ? (
            <p className="mt-4 rounded-xl bg-cream p-4 text-sm leading-relaxed">
              <b className="font-semibold">{saved ? 'We got your order details.' : 'One last step: press send in WhatsApp.'}</b>{' '}
              {saved ? 'Press send in WhatsApp too, so we can reply to you there.' : 'Your answers are already typed there.'}
              Did WhatsApp not open? <a href={link} target="_blank" rel="noopener noreferrer" className="font-semibold text-rani underline underline-offset-4">Open it here</a> or call <a href={`tel:${PHONE.replace(/ /g, '')}`} className="whitespace-nowrap font-semibold text-rani underline underline-offset-4">{PHONE}</a>.
            </p>
          ) : (
            <p className="mt-3 text-center text-sm text-wine/80">WhatsApp opens with your answers already typed. You only press send.{saves && ' We also keep your answers, so we can call you back.'}</p>
          )}
        </div>
      </div>
    </form>
  );
}
