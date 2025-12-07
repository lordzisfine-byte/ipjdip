import { kv } from '@vercel/kv';

const MESSAGES_KEY = 'store:messages';

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { name, email, message } = req.body || {};
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Missing fields' });
    }
    const existing = (await kv.get(MESSAGES_KEY)) || [];
    existing.push({
      id: Date.now().toString(),
      name,
      email,
      message,
      createdAt: new Date().toISOString(),
    });
    await kv.set(MESSAGES_KEY, existing);
    return res.status(200).json({ ok: true });
  }

  if (req.method === 'GET') {
    const msgs = (await kv.get(MESSAGES_KEY)) || [];
    return res.status(200).json(msgs);
  }

  res.setHeader('Allow', ['GET', 'POST']);
  res.status(405).end('Method Not Allowed');
}
