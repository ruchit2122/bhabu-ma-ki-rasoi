'use client';

import { whatsapp } from '@/lib/site';

/** Shown when a page cannot load, for example when Shopify does not answer. */
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-4xl sm:text-5xl">Something went wrong</h1>
      <p className="mt-4 leading-relaxed text-wine/85">The page did not load. Please try again, or order with us on WhatsApp.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button onClick={() => retry()} className="btn bg-rani text-ivory hover:bg-wine">Try again</button>
        <a href={whatsapp()} target="_blank" rel="noopener noreferrer" className="btn border border-wine hover:bg-wine hover:text-ivory">Ask us on WhatsApp</a>
      </div>
    </main>
  );
}
