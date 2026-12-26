'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Icon from '@/components/Icon';
import type { Image as Photo } from '@/types';

/** Product photos: swipe on phones, arrows or small photos on computers. The browser does the sliding. */
export default function Gallery({ photos, name }: { photos: Photo[]; name: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  const show = (i: number) => {
    const el = track.current;
    el?.scrollTo({ left: i * el.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  const ARROW = 'absolute top-1/2 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-ivory/90 text-wine transition-colors hover:bg-ivory disabled:opacity-40 md:flex';

  return (
    <section aria-label={`Photos of ${name}`} className="min-w-0">
      <div className="relative overflow-hidden max-md:-mx-4 md:rounded-2xl md:border md:border-gold">
        <div
          ref={track}
          onScroll={(e) => setNow(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none]"
        >
          {photos.map((p, i) => (
            <div key={p.url} className="relative aspect-square w-full shrink-0 snap-center bg-cream">
              <Image src={p.url} alt={p.altText || `${name}, photo ${i + 1}`} fill preload={i === 0} sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
          ))}
        </div>
        {photos.length > 1 && (
          <>
            <button onClick={() => show(now - 1)} disabled={now === 0} aria-label="Previous photo" className={`${ARROW} left-3`}><Icon name="arrow" className="size-5 rotate-180" /></button>
            <button onClick={() => show(now + 1)} disabled={now === photos.length - 1} aria-label="Next photo" className={`${ARROW} right-3`}><Icon name="arrow" className="size-5" /></button>
            <span className="absolute bottom-3 right-3 rounded-full bg-wine-deep/85 px-3 py-1 text-xs font-semibold text-ivory">{now + 1} / {photos.length}</span>
          </>
        )}
      </div>
      {photos.length > 1 && (
        <div className="mt-3 flex gap-2.5 overflow-x-auto p-1 [scrollbar-width:none]">
          {photos.map((p, i) => (
            <button key={p.url} onClick={() => show(i)} aria-label={`Photo ${i + 1}`} aria-current={i === now} className="relative size-16 shrink-0 overflow-hidden rounded-xl outline-2 outline-offset-1 outline-transparent transition-colors hover:outline-gold aria-[current=true]:outline-rani lg:size-18">
              <Image src={p.url} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
