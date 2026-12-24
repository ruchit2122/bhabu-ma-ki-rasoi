import crypto from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { SHOPIFY_TAG } from '@/lib/shopify';
import { sendPurchase } from '@/lib/meta';

/**
 * One endpoint for every Shopify webhook: https://<your-site>/api/shopify/webhook
 *  - products/*, collections/*, inventory_levels/update → refresh cached pages
 *  - orders/paid → Meta Conversions API Purchase event
 */
export async function POST(req: Request) {
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET;
  if (!secret) return new Response('SHOPIFY_WEBHOOK_SECRET not set', { status: 500 });

  const raw = await req.text();
  const expected = crypto.createHmac('sha256', secret).update(raw, 'utf8').digest();
  const received = Buffer.from(req.headers.get('x-shopify-hmac-sha256') ?? '', 'base64');
  if (received.length !== expected.length || !crypto.timingSafeEqual(received, expected)) {
    return new Response('Unauthorized', { status: 401 });
  }

  const topic = req.headers.get('x-shopify-topic');
  if (topic === 'orders/paid') {
    await sendPurchase(JSON.parse(raw));
  } else {
    revalidateTag(SHOPIFY_TAG, 'max');
  }
  return new Response('OK');
}
