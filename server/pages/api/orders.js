import { kv } from '@vercel/kv';

const ORDERS_KEY = 'store:orders';

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { items, total, status } = req.body || {};
    if (!Array.isArray(items) || typeof total !== 'number') {
      return res.status(400).json({ error: 'Invalid order' });
    }
    const existing = (await kv.get(ORDERS_KEY)) || [];
    existing.push({
      id: Date.now().toString(),
      items,
      total,
      status: status || 'Pending',
      createdAt: new Date().toISOString(),
    });
    await kv.set(ORDERS_KEY, existing);
    return res.status(200).json({ ok: true });
  }

  if (req.method === 'GET') {
    const orders = (await kv.get(ORDERS_KEY)) || [];
    return res.status(200).json(orders);
  }

  res.setHeader('Allow', ['GET', 'POST']);
  res.status(405).end('Method Not Allowed');
}
