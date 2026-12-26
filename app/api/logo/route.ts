import { put } from '@vercel/blob';
import { LOGO_MAX_MB } from '@/lib/bulk';

// Logo from the bulk quote form → Vercel Blob (public CDN). Vercel sets the keys when a public Blob store is connected
// to the project. Without a store this answers 503, and the form asks the customer to send the logo in WhatsApp.
// ponytail: anyone can upload small pictures here; add a rate limit if junk files appear in the store.

/** The real file type, from its first bytes: the name and the type a browser sends can be false. */
function kind(b: Buffer) {
  if (b.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return { ext: 'png', type: 'image/png' };
  if (b.subarray(0, 3).toString('hex') === 'ffd8ff') return { ext: 'jpg', type: 'image/jpeg' };
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return { ext: 'webp', type: 'image/webp' };
  if (/^\uFEFF?\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i.test(b.toString('utf8', 0, 4000))) return { ext: 'svg', type: 'image/svg+xml' };
}

export async function POST(req: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) return new Response('No file storage', { status: 503 });
  const max = LOGO_MAX_MB * 1024 * 1024;
  if (Number(req.headers.get('content-length')) > max) return new Response('Too big', { status: 413 });
  const file = Buffer.from(await req.arrayBuffer());
  if (file.length > max) return new Response('Too big', { status: 413 });
  const found = kind(file);
  if (!found) return new Response('Not a picture', { status: 415 });
  try {
    const { url } = await put(`logos/logo.${found.ext}`, file, { access: 'public', addRandomSuffix: true, contentType: found.type });
    return Response.json({ url });
  } catch (e) {
    console.error('Logo was not saved:', e instanceof Error ? e.message : 'unknown error');
    return new Response('Not saved', { status: 502 });
  }
}
