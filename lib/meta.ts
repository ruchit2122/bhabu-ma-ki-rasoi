// Server-side Purchase event (Meta Conversions API). Called from the Shopify order webhook.
import crypto from 'node:crypto';

const sha256 = (v: string) => crypto.createHash('sha256').update(v.trim().toLowerCase()).digest('hex');

type Order = { id: number; total_price: string; currency: string; email?: string; phone?: string };

export async function sendPurchase(order: Order) {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const token = process.env.META_CONVERSIONS_API_TOKEN;
  if (!pixelId || !token) return;

  const res = await fetch(
    `https://graph.facebook.com/${process.env.META_GRAPH_VERSION || 'v24.0'}/${pixelId}/events`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        access_token: token, // in the body, not the URL, so it stays out of logs
        data: [
          {
            event_name: 'Purchase',
            event_time: Math.floor(Date.now() / 1000),
            event_id: `order_${order.id}`, // Meta dedupes on this
            action_source: 'website',
            user_data: {
              ...(order.email && { em: [sha256(order.email)] }),
              ...(order.phone && { ph: [sha256(order.phone.replace(/\D/g, ''))] }),
            },
            custom_data: { value: Number(order.total_price), currency: order.currency, order_id: String(order.id) },
          },
        ],
      }),
    },
  );
  if (!res.ok) console.error('Meta CAPI error', await res.text());
}
