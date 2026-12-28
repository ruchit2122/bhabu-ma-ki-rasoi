'use client';

import { useState } from 'react';
import Icon from '@/components/Icon';
import LogoField from '@/components/LogoField';
import { BUSINESS_TYPES, type LogoAnswer, PRODUCTS, QUANTITIES, TIMELINES } from '@/lib/bulk';
import { PHONE, whatsapp } from '@/lib/site';
import { track } from '@/lib/utils';
import { readAd } from '@/lib/utm';

const FIELD = 'mt-1.5 block w-full rounded-xl border border-gold bg-ivory px-4 py-3 text-base font-normal placeholder:text-wine/55 focus:border-rani focus:outline-2 focus:outline-rani';
const Star = () => <span aria-hidden="true" className="text-rani"> *</span>;

function Field({ label, ...input }: { label: string } & React.ComponentProps<'input'>) {
  return (
    <label className="block text-sm font-semibold">
      {label}<Star />
      <input required maxLength={120} className={FIELD} {...input} />
    </label>
  );
}

function Choice({ label, name, empty, options }: { label: string; name: string; empty: string; options: string[] }) {
  return (
    <label className="block text-sm font-semibold">
      {label}<Star />
      <span className="relative block">
        <select name={name} required defaultValue="" className={`${FIELD} appearance-none truncate pr-12 invalid:text-wine/65`}>
          <option value="" disabled>{empty}</option>
          {options.map((o) => <option key={o} className="text-wine">{o}</option>)}
        </select>
        <Icon name="arrow" className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 rotate-90" />
      </span>
    </label>
  );
}

/** Bulk quote form. "Send" opens WhatsApp with every answer already typed, and also sends them to our sheet
    (app/api/bulk-order) when that is set up (`saves`). */
export default function BulkForm({ saves }: { saves: boolean }) {
  const [products, setProducts] = useState<string[]>([]);
  const [logo, setLogo] = useState<LogoAnswer>({ name: '', url: '', busy: false });
  const [business, setBusiness] = useState(''); // these two also show on the box
  const [phone, setPhone] = useState('');
  const [link, setLink] = useState('');
  const [saved, setSaved] = useState(false);

  function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const answers = { ...Object.fromEntries(new FormData(e.currentTarget)), products: products.join(', '), logo: logo.name, logo_link: logo.url } as Record<string, string>;
    const lines = [
      ['Name', answers.name],
      ['Mobile', answers.phone],
      ['Email', answers.email],
      ['Business', answers.business],
      ['Business type', answers.type],
      ['City', answers.city],
      ['Products', answers.products],
      ['Monthly quantity', answers.quantity],
      ['Timeline', answers.timeline],
      ['Logo on boxes', logo.url || (logo.name && `Yes, I will send the file here (${logo.name})`)],
      ['More details', answers.message],
    ];
    const url = whatsapp(['*Bulk quote request*', ...lines.filter(([, value]) => value.trim()).map(([name, value]) => `${name}: ${value.trim()}`)].join('\n'));
    track('Lead', { content_name: 'Bulk quote', content_category: answers.type });
    setLink(url);
    setSaved(false);
    // keepalive: it still arrives when the phone jumps to WhatsApp. If it fails, the WhatsApp message is still there.
    if (saves) {
      fetch('/api/bulk-order', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...readAd(), ...answers }) })
        .then((res) => (res.ok ? res.json() : { saved: false }))
        .then((answer: { saved: boolean }) => setSaved(answer.saved))
        .catch(() => {});
    }
    window.open(url, '_blank', 'noopener');
  }

  return (
    <form onSubmit={send} className="grid gap-5 sm:grid-cols-2">
      <Field label="Full Name" name="name" autoComplete="name" />
      <Field label="Mobile Number" name="phone" type="tel" pattern=" *\+?([ \-]*[0-9]){10,15} *" title="10 to 15 numbers" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <Field label="Email Address" name="email" type="email" autoComplete="email" />
      <Field label="Business Name" name="business" autoComplete="organization" placeholder="Or your own name" value={business} onChange={(e) => setBusiness(e.target.value)} />
      <div className="sm:col-span-2"><Field label="City / Location" name="city" autoComplete="address-level2" /></div>

      <fieldset className="sm:col-span-2">
        <legend className="text-sm font-semibold">Which products are you interested in?<Star /></legend>
        <p className="mt-0.5 text-sm text-wine/80">Select all that apply.</p>
        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((p, i) => (
            <label key={p} className="flex cursor-pointer items-center gap-3 rounded-xl border border-gold bg-ivory px-4 py-3 text-sm font-medium transition-colors hover:border-rani has-checked:border-rani has-checked:bg-rani has-checked:text-ivory has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-rani">
              <input
                type="checkbox"
                required={i === 0 && !products.length} // the browser then asks for at least one
                checked={products.includes(p)}
                onChange={(e) => setProducts(PRODUCTS.filter((x) => (x === p ? e.target.checked : products.includes(x))))}
                className="size-4.5 accent-marigold"
              />
              {p}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:col-span-2 lg:grid-cols-3">
        <Choice label="Monthly Quantity Required" name="quantity" empty="Select quantity" options={QUANTITIES} />
        <Choice label="Business Type" name="type" empty="Select business type" options={BUSINESS_TYPES} />
        <Choice label="Purchase Timeline" name="timeline" empty="Select timeline" options={TIMELINES} />
      </div>

      <LogoField business={business.trim()} phone={phone.trim()} answer={logo} onChange={setLogo} />

      <label className="block text-sm font-semibold sm:col-span-2">
        Additional Requirements
        <textarea name="message" rows={3} maxLength={600} placeholder="Packing, delivery date, budget or your questions" className={FIELD} />
      </label>

      <div className="sm:col-span-2">
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button disabled={logo.busy} className="btn w-full bg-rani text-base text-ivory hover:bg-wine disabled:cursor-wait disabled:opacity-70"><Icon name="whatsapp" className="size-5" /> {logo.busy ? 'Sending your logo…' : 'Request a quote'}</button>
        <div role="status">
          {link ? (
            <p className="mt-4 rounded-xl bg-ivory p-4 text-sm leading-relaxed">
              <b className="font-semibold">{saved ? 'We got your request.' : 'One last step: press send in WhatsApp.'}</b>{' '}
              {saved ? 'Press send in WhatsApp too, so we can reply to you there.' : 'Your answers are already typed there.'}{' '}
              {logo.name && !logo.url && <b className="font-semibold">Then attach your logo in the same chat. </b>}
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
