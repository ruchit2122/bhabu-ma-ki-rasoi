import { MIN_BULK_BOXES } from '@/lib/site';

// Bulk order form → Pabbly Connect webhook → Google Sheet. Set PABBLY_WEBHOOK_URL (server only, never NEXT_PUBLIC_).
// ponytail: only a hidden field stops robots; add a rate limit if junk rows appear in the sheet.

/** Field name → longest answer. The names are the ones to map to the columns in Pabbly. */
const FIELDS = { occasion: 40, products: 300, boxes: 6, date: 10, city: 120, pincode: 6, places: 40, name: 120, phone: 16, email: 120, company: 120, gst: 15, message: 600 };

export async function POST(req: Request) {
  const body: unknown = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') return new Response('Bad request', { status: 400 });
  const input = body as Record<string, unknown>;
  if (input.website) return Response.json({ saved: true }); // hidden field: only robots fill it in

  const row = Object.fromEntries(
    Object.entries(FIELDS).map(([name, max]) => [name, typeof input[name] === 'string' ? input[name].trim().slice(0, max) : '']),
  ) as Record<keyof typeof FIELDS, string>;
  row.phone = row.phone.replace(/\D/g, ''); // "+91…" would be read as a sum in the sheet

  const valid =
    row.occasion && row.city && row.name &&
    /^\d+$/.test(row.boxes) && Number(row.boxes) >= MIN_BULK_BOXES &&
    /^\d{4}-\d\d-\d\d$/.test(row.date) && /^[1-9]\d{5}$/.test(row.pincode) && /^\d{10,15}$/.test(row.phone);
  if (!valid) return new Response('Please check your answers', { status: 400 });

  // A sheet runs text that starts with = + - @ as a formula. A leading ' keeps it as text.
  for (const [name, value] of Object.entries(row)) if (/^[=+\-@]/.test(value)) row[name as keyof typeof FIELDS] = `'${value}`;

  const url = process.env.PABBLY_WEBHOOK_URL;
  if (!url) return Response.json({ saved: false });
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ received: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }), ...row }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Pabbly answered ${res.status}`);
    return Response.json({ saved: true });
  } catch (e) {
    console.error('Bulk order was not saved:', e instanceof Error ? e.message : 'unknown error');
    return Response.json({ saved: false }, { status: 502 });
  }
}
