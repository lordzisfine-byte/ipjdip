import { kv } from '@vercel/kv';

const PRODUCTS_KEY = 'store:products';

const DEFAULT_PRODUCTS = [
  {
    id: '1',
    name: 'AIRPODS PRO',
    description: 'Top-tier wireless earbuds with ANC and spatial audio.',
    price: 249.99,
    salePrice: 199.99,
    topSeller: true,
    images: ['https://via.placeholder.com/800x800?text=AirPods+Pro'],
    sizes: ['Standard'],
    options: [{ name: 'Generation', values: ['1', '2'] }],
    soldOut: false
  },
  {
    id: '2',
    name: 'CLASSIC SNEAKERS',
    description: 'Minimal everyday sneakers with premium materials.',
    price: 89.99,
    salePrice: 43,
    topSeller: true,
    images: ['https://via.placeholder.com/800x800?text=Classic+Sneakers'],
    sizes: ['7','8','9','10','11'],
    options: [{ name: 'Color', values: ['Black','White'] }],
    soldOut: false
  },
  {
    id: '3',
    name: 'LIMITED EDITION JACKET',
    description: 'Windproof insulated jacket for cold city nights.',
    price: 189.99,
    salePrice: 129.99,
    topSeller: false,
    images: ['https://via.placeholder.com/800x800?text=Jacket'],
    sizes: ['S','M','L','XL'],
    options: [{ name: 'Color', values: ['Green','Black'] }],
    soldOut: false
  }
];

async function ensureDefaults() {
  let products = await kv.get(PRODUCTS_KEY);
  if (!products) {
    await kv.set(PRODUCTS_KEY, DEFAULT_PRODUCTS);
    return DEFAULT_PRODUCTS;
  }
  return products;
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const products = await ensureDefaults();
    return res.status(200).json(products);
  }

  if (req.method === 'POST') {
    const { products } = req.body || {};
    if (!Array.isArray(products)) {
      return res.status(400).json({ error: 'Invalid payload' });
    }
    await kv.set(PRODUCTS_KEY, products);
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', ['GET', 'POST']);
  res.status(405).end('Method Not Allowed');
}
