import Image, { type StaticImageData } from 'next/image';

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
