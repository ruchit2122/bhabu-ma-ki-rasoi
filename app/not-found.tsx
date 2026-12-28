import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-4xl sm:text-5xl">This page is not here</h1>
      <p className="mt-4 leading-relaxed text-wine/85">The link may be old. Our laddus and millet sweets are still waiting for you.</p>
      <Link href="/collections/all-products" className="btn mt-7 bg-rani text-ivory hover:bg-wine">See all products</Link>
    </main>
  );
}
