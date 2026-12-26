'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Icon from '@/components/Icon';
import { LOGO_MAX_MB, type LogoAnswer } from '@/lib/bulk';
import box from '@/public/brand/bulk/logo-box.jpg';

const TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
const PRINT_PIXELS = 1000; // smaller logos get a "may print blurred" note

type Logo = { file: File; src: string; small?: boolean; light?: boolean };

/** White logos with a see-through background would disappear on the cream panel. */
function isLight(img: HTMLImageElement) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 48;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  ctx.drawImage(img, 0, 0, 48, 48);
  const { data } = ctx.getImageData(0, 0, 48, 48);
  let alpha = 0, light = 0;
  for (let i = 0; i < data.length; i += 4) {
    alpha += data[i + 3];
    light += data[i + 3] * (0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2]);
  }
  return alpha > 0 && alpha / (48 * 48) < 240 && light / alpha > 200;
}

/** Biggest letters (in % of the photo's width) that fit the words into `width`, on `lines` lines. */
function fit(text: string, width: number, lines: number, max: number) {
  const longest = Math.max(...text.split(/\s+/).map((word) => word.length));
  return Math.max(1.6, Math.min(max, width / (0.68 * longest), (width * lines * 0.8) / (0.62 * text.length)));
}

/** Optional logo upload with a live picture of the box. The file goes to our store (app/api/logo) as soon as it is chosen.
    If that fails, the form asks the customer to send it in WhatsApp. */
export default function LogoField({ business, phone, answer, onChange }: { business: string; phone: string; answer: LogoAnswer; onChange: (logo: LogoAnswer) => void }) {
  const [logo, setLogo] = useState<Logo | null>(null);
  const [error, setError] = useState('');
  const latest = useRef<File | null>(null); // an older upload that ends late must not replace a newer logo

  const src = logo?.src;
  useEffect(() => () => { if (src) URL.revokeObjectURL(src); }, [src]);

  function choose(file: File | null, problem = '') {
    setError(problem);
    setLogo(file && { file, src: URL.createObjectURL(file) });
    latest.current = file;
    onChange({ name: file?.name ?? '', url: '', busy: !!file });
    if (file) {
      fetch('/api/logo', { method: 'POST', body: file, signal: AbortSignal.timeout(30_000) })
        .then((res) => (res.ok ? res.json() : { url: '' }))
        .catch(() => ({ url: '' }))
        .then(({ url }: { url: string }) => { if (latest.current === file) onChange({ name: file.name, url, busy: false }); });
    }
  }

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ''; // the same file can be chosen again
    if (!file) return;
    if (!TYPES.includes(file.type)) choose(null, 'We can only show PNG, JPG, WEBP or SVG pictures. You can send other files to us in WhatsApp.');
    else if (file.size > LOGO_MAX_MB * 1024 * 1024) choose(null, `This file is too big. Please choose one under ${LOGO_MAX_MB} MB, or send it to us in WhatsApp.`);
    else choose(file);
  }

  const textWidth = logo ? 24 : 42;

  function loaded(e: React.SyntheticEvent<HTMLImageElement>) {
    const img = e.currentTarget;
    const small = logo?.file.type !== 'image/svg+xml' && Math.max(img.naturalWidth, img.naturalHeight) < PRINT_PIXELS;
    setLogo(logo && { ...logo, small, light: isLight(img) });
  }

  return (
    <fieldset className="grid overflow-hidden rounded-3xl bg-wine text-ivory sm:col-span-2 sm:grid-cols-2">
      <legend className="sr-only">Your logo on the boxes (optional)</legend>
      <div className="@container relative self-center sm:max-lg:ml-5 sm:max-lg:overflow-hidden sm:max-lg:rounded-2xl">
        <Image src={box} alt={logo ? 'Your logo on the front of our box' : 'Our box with an empty place for your logo'} sizes="(min-width: 1024px) 460px, (min-width: 640px) 48vw, 92vw" className="h-auto w-full" />
        <span aria-hidden="true" className={`absolute left-(--l) top-(--t) flex h-(--h) w-(--w) items-center justify-center gap-[1.5cqw] p-[1.5cqw] font-semibold ${logo?.light ? 'rounded-md bg-wine text-ivory' : 'text-wine'}`} style={PANEL}>
          {logo && (
            // eslint-disable-next-line @next/next/no-img-element -- a file on the customer's device
            <img
              key={logo.src}
              src={logo.src}
              alt=""
              onLoad={loaded}
              onError={() => choose(null, 'We could not open this picture. Please try another one.')}
              className={`h-full min-w-0 flex-1 animate-pop object-contain ${logo.light ? '' : 'mix-blend-multiply'}`}
            />
          )}
          {(business || phone) && (
            <span className={`flex flex-col justify-center gap-[0.6cqw] leading-[1.15] ${logo ? 'w-[24cqw] shrink-0' : 'w-full text-center'}`}>
              {business && <span className="line-clamp-3 wrap-anywhere" style={{ fontSize: `${fit(business, textWidth, business.length > 30 ? 3 : 2, 4.6)}cqw` }}>{business}</span>}
              {phone && <span className="truncate font-medium" style={{ fontSize: `${fit(phone.replace(/ /g, '-'), textWidth, 1.25, 3)}cqw` }}>{phone}</span>}
            </span>
          )}
          {!logo && !business && !phone && <span className="text-sm text-wine/75 lg:text-base">Your logo here</span>}
        </span>
      </div>

      <div className="flex min-w-0 flex-col justify-center px-5 py-8 sm:p-6 lg:p-10">
        <p className="text-sm font-medium text-gold">{logo ? 'Preview' : 'Optional'}</p>
        <h3 className="mt-1 text-2xl leading-tight lg:text-3xl">{logo ? 'Your logo looks lovely here.' : 'Your logo on our box'}</h3>
        <p className="mt-3 text-sm leading-relaxed text-ivory/85">{logo ? 'It goes on the front, below the product name.' : 'Upload your logo and see it on the box with your business name and mobile number.'}</p>

        <div role="status">
          {logo && <p className="mt-5 flex items-center gap-2.5 text-sm font-medium"><Icon name="check" className="size-5 shrink-0 text-marigold" /><span className="truncate">{logo.file.name}</span></p>}
          {logo?.small && <p className="mt-3 text-sm leading-relaxed text-gold">This logo is small and may print blurred. Send us a bigger one if you have it.</p>}
          {error && <p className="mt-4 rounded-xl bg-ivory px-4 py-3 text-sm font-medium text-rani">{error}</p>}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <label className="btn cursor-pointer bg-marigold text-wine-deep hover:bg-ivory has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-ivory">
            {/* the input covers the button, so dropping a file on it works too */}
            <input type="file" accept={TYPES.join(',')} onChange={pick} aria-describedby="logo-note" className="absolute inset-0 cursor-pointer opacity-0 file:cursor-pointer" />
            {logo ? 'Change logo' : 'Upload your logo'}
          </label>
          {logo && <button type="button" onClick={() => choose(null)} className="py-2 text-sm font-semibold underline underline-offset-4 hover:text-marigold">Remove</button>}
        </div>

        <p id="logo-note" className="mt-6 border-t border-ivory/20 pt-4 text-xs leading-relaxed text-ivory/80">
          {!logo ? `PNG, JPG, WEBP or SVG picture, up to ${LOGO_MAX_MB} MB.` : answer.busy ? 'Sending your logo to us…' : answer.url ? 'We have your logo.' : 'Please also send this file to us in the WhatsApp chat.'}
          {logo && ' The final print can look a little different.'}
          {(business || phone) && ' If you do not want your name or number on the box, write it below.'}
        </p>
      </div>
    </fieldset>
  );
}

/** Where the empty panel is in logo-box.jpg. */
const PANEL = { '--l': '26.5%', '--t': '65.8%', '--w': '46.6%', '--h': '16.1%' } as React.CSSProperties;
