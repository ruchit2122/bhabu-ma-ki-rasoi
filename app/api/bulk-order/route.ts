import { BUSINESS_TYPES, LOGO_URL, QUANTITIES, TIMELINES } from '@/lib/bulk';
import { AD_FIELDS } from '@/lib/utm';

// Bulk quote form → Pabbly Connect webhook → Google Sheet. Set PABBLY_WEBHOOK_URL (server only, never NEXT_PUBLIC_).
// ponytail: only a hidden field stops robots; add a rate limit if junk rows appear in the sheet.

/** Field name → longest answer. The names are the ones to map to the columns in Pabbly. */
const ANSWERS = { name: 120, phone: 16, email: 120, business: 120, type: 60, city: 120, products: 200, quantity: 60, timeline: 60, logo: 120, logo_preview: 0, logo_link: 300, message: 600 };
const FIELDS: Record<string, number> = { ...ANSWERS, ...Object.fromEntries(AD_FIELDS.map((name) => [name, 300])) };

export async function POST(req: Request) {
  const body: unknown = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') return new Response('Bad request', { status: 400 });
  const input = body as Record<string, unknown>;
  if (input.website) return Response.json({ saved: true }); // hidden field: only robots fill it in

  const row = Object.fromEntries(
    Object.entries(FIELDS).map(([name, max]) => [name, typeof input[name] === 'string' ? input[name].trim().slice(0, max) : '']),
  ) as Record<keyof typeof ANSWERS, string>;
  row.phone = row.phone.replace(/\D/g, ''); // "+91…" would be read as a sum in the sheet

  const valid =
    row.name && row.business && row.city && row.products &&
    /^\d{10,15}$/.test(row.phone) && /^\S+@\S+$/.test(row.email) &&
    BUSINESS_TYPES.includes(row.type) && QUANTITIES.includes(row.quantity) && TIMELINES.includes(row.timeline);
  if (!valid) return new Response('Please check your answers', { status: 400 });

  // A sheet runs text that starts with = + - @ as a formula. A leading ' keeps it as text.
  for (const [name, value] of Object.entries(row)) if (/^[=+\-@]/.test(value)) row[name as keyof typeof ANSWERS] = `'${value}`;

  // logo_preview is ours only (0 letters taken from the form). The sheet shows the picture itself (=IMAGE cannot show SVG) and a CDN link that downloads the file.
  const link = LOGO_URL.test(row.logo_link) ? row.logo_link : '';
  const logo = { logo_preview: link && !link.endsWith('.svg') ? `=IMAGE("${link}")` : '', logo_link: link && `${link}?download=1` };

  const url = process.env.PABBLY_WEBHOOK_URL;
  if (!url) return Response.json({ saved: false });
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ received: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }), ...row, ...logo }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Pabbly answered ${res.status}`);
    return Response.json({ saved: true });
  } catch (e) {
    console.error('Bulk order was not saved:', e instanceof Error ? e.message : 'unknown error');
    return Response.json({ saved: false }, { status: 502 });
  }
}
