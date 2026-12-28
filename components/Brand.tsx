import Image, { getImageProps, type StaticImageData } from 'next/image';
import truck from '@/public/brand/icons/truck.webp';
import fresh from '@/public/brand/icons/fresh.webp';
import fssaiLogo from '@/public/brand/fssai.svg';

// Small brand pieces shared by the home and collection pages.

/** Moving icon. It stands still for visitors who ask their device for less motion, and in browsers too old to play it. */
export function MovingIcon({ icon, moving, sizes, className }: { icon: StaticImageData; moving?: string; sizes: string; className: string }) {
  return (
    <picture>
      {moving && <source srcSet={moving} type="image/avif" media="(prefers-reduced-motion: no-preference)" />}
      <Image src={icon} alt="" sizes={sizes} className={className} />
    </picture>
  );
}

/** Truck, FSSAI logo and fresh laddus in one row. `delivery` is the text under the truck. */
export function Facts({ delivery, className }: { delivery: string; className: string }) {
  const facts = [
    { icon: truck, moving: '/brand/icons/truck.avif', label: delivery },
    { icon: fssaiLogo, label: 'FSSAI certified' },
    { icon: fresh, moving: '/brand/icons/fresh.avif', label: 'Freshly made' },
  ];
  return (
    <ul className={`grid grid-cols-3 divide-x divide-gold text-center text-xs font-semibold leading-tight ${className}`}>
      {facts.map((f) => (
        <li key={f.label} className="flex flex-col items-center gap-2 px-2">
          <MovingIcon icon={f.icon} moving={f.moving} sizes="64px" className="h-14 w-16 object-contain" />
          <span className="text-balance">{f.label}</span>
        </li>
      ))}
    </ul>
  );
}

export function Heading({ note, children }: { note: string; children: React.ReactNode }) {
  return (
    <div data-reveal className="mb-10 text-center">
      {/* The nine-dot diamond from our boxes */}
      <svg viewBox="0 0 22 22" className="mx-auto mb-4 h-6 w-6 text-rani in-[.silk]:text-gold" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" aria-hidden="true">
        <path d="M11 3h0M7 7h0M15 7h0M3 11h0M11 11h0M19 11h0M7 15h0M15 15h0M11 19h0" />
      </svg>
      <h2 className="text-4xl sm:text-5xl">{children}</h2>
      <p className="mt-2 text-current/80">{note}</p>
    </div>
  );
}

// Palace-window arch, drawn in a 90×160 box and stretched to fit. It cuts the photo and draws the line around it.
const ARCH =
  'M0 160V53Q0 47 4 47A9.6 9.6 0 0 1 8.5 30A9.4 9.4 0 0 1 19.8 17.4A8.2 8.2 0 0 1 33 11.1C36 5.1 42 6 45 0' +
  'C48 6 54 5.1 57 11.1A8.2 8.2 0 0 1 70.2 17.4A9.4 9.4 0 0 1 81.5 30A9.6 9.6 0 0 1 86 47Q90 47 90 53V160Z';

export function Arch({ className, line = 'text-gold', children }: { className: string; line?: string; children: React.ReactNode }) {
  return (
    <div className="relative w-full p-2 sm:p-3">
      <svg viewBox="0 0 90 160" preserveAspectRatio="none" className={`absolute inset-0 h-full w-full overflow-visible ${line}`} aria-hidden="true">
        <path d={ARCH} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className={`@container relative overflow-hidden [clip-path:url(#arch)] ${className}`}>{children}</div>
    </div>
  );
}

/** The arch shape itself. Put it once on every page that uses <Arch>. */
export function ArchShape() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <clipPath id="arch" clipPathUnits="objectBoundingBox">
        <path d={ARCH} transform="scale(0.0111111 0.00625)" />
      </clipPath>
    </svg>
  );
}

/** Photo banner with a wide photo for computers and a tall one for phones; each visitor downloads only one.
    The text sits on the empty part of the photo: left on computers, top on phones. */
export function Banner({ wide, tall, alt, className = '', first, children }: { wide: StaticImageData; tall: StaticImageData; alt: string; className?: string; first?: boolean; children: React.ReactNode }) {
  const { props: { srcSet } } = getImageProps({ src: wide, alt, sizes: '(min-width: 1280px) 1248px, 100vw' });
  const { props: { style, ...phone } } = getImageProps({ src: tall, alt, sizes: '100vw', ...(first && { loading: 'eager', fetchPriority: 'high' }) });
  return (
    <div data-reveal={first ? undefined : ''} className={`relative mx-auto max-w-lg overflow-hidden sm:rounded-2xl md:flex md:max-w-7xl md:items-center ${className}`}>
      <picture>
        <source media="(min-width: 768px)" srcSet={srcSet} sizes="(min-width: 1280px) 1248px, 100vw" />
        {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes with the props */}
        <img {...phone} style={{ color: style?.color }} className="absolute inset-0 size-full object-cover object-bottom md:object-[50%_30%]" />
      </picture>
      <div className="relative p-6 pt-8 md:w-[38%] md:p-6 md:pr-0 lg:p-8 lg:pl-14 lg:pr-0">{children}</div>
    </div>
  );
}
