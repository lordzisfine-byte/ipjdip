import { kv } from '@vercel/kv';

const CHAT_KEY = 'store:chatbot';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const rules = (await kv.get(CHAT_KEY)) || [];
    return res.status(200).json(rules);
  }

  if (req.method === 'POST') {
    const { rules } = req.body || {};
    if (!Array.isArray(rules)) {
      return res.status(400).json({ error: 'Invalid rules' });
    }
    await kv.set(CHAT_KEY, rules);
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', ['GET', 'POST']);
  res.status(405).end('Method Not Allowed');
}
