import React, { useEffect, useState } from 'react';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/products')
      .then(r => r.json())
      .then(setProducts)
      .catch(err => console.error('Load products error', err));

    const input = document.getElementById('searchBox');
    if (input) {
      input.oninput = (e) => setSearch(e.target.value.toLowerCase());
    }
  }, []);

  const openProduct = (p) => {
    setSelected(p);
    setSize(p.sizes?.[0] || '');
    setQty(1);
  };

  const filtered = products.filter(p =>
    !search ||
    p.name.toLowerCase().includes(search) ||
    (p.description || '').toLowerCase().includes(search)
  );

  return (
    <div>
      {!selected && (
        <>
          <div className="page-title">Products</div>
          <div className="page-subtitle">
            Curated essentials, synced from Vercel KV (server-side).
          </div>

          <div className="product-grid">
            {filtered.map(p => {
              const isSale = p.salePrice && p.salePrice < p.price;
              return (
                <div
                  key={p.id}
                  className="product-card"
                  onClick={() => openProduct(p)}
                >
                  <div className="product-thumb">
                    <img src={p.images?.[0] || 'https://via.placeholder.com/600x600?text=Product'} />
                  </div>

                  {p.topSeller && (
                    <div className="product-pill">TOP SELLER</div>
                  )}

                  <div className="product-title">{p.name}</div>
                  <div className="product-desc">
                    {p.description}
                  </div>

                  <div className="price-row">
                    {isSale && (
                      <span className="price-old">£{p.price}</span>
                    )}
                    <span className="price-main">
                      £{isSale ? p.salePrice : p.price}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div id="contact" style={{ marginTop: 60 }}>
            <div className="page-title">Contact</div>
            <div className="surface">
              <p style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 16 }}>
                Drop us a line and we’ll get back within 24 hours.
              </p>
              <ContactForm />
            </div>
          </div>

          <div id="faq" style={{ marginTop: 60 }}>
            <div className="page-title">FAQ</div>
            <FaqBlock />
          </div>
        </>
      )}

      {selected && (
        <ProductDetail
          product={selected}
          size={size}
          setSize={setSize}
          qty={qty}
          setQty={setQty}
          back={() => setSelected(null)}
        />
      )}
    </div>
  );
}

function ProductDetail({ product, size, setSize, qty, setQty, back }) {
  const isSale = product.salePrice && product.salePrice < product.price;

  const addToCart = async () => {
    // Here you could also call /api/orders or a cart API
    alert(`Added ${qty} × ${product.name} (${size}) to cart (client-side demo).`);
  };

  return (
    <div>
      <button
        className="btn btn-ghost"
        onClick={back}
        style={{ marginBottom: 20 }}
      >
        ← Back to products
      </button>

      <div className="detail-layout">
        <div className="detail-image">
          <img src={product.images?.[0] || 'https://via.placeholder.com/800x800?text=Product'} />
        </div>

        <div>
          <h1 style={{ fontSize: 26, marginBottom: 8 }}>{product.name}</h1>
          <p style={{ color: 'var(--muted)', marginBottom: 18 }}>
            {product.description}
          </p>

          <div className="price-row" style={{ marginBottom: 24 }}>
            {isSale && (
              <span className="price-old">£{product.price}</span>
            )}
            <span className="price-main" style={{ fontSize: 22 }}>
              £{isSale ? product.salePrice : product.price}
            </span>
          </div>

          <div style={{ marginBottom: 14 }}>
            <div className="label">Size</div>
            <select
              className="select"
              value={size}
              onChange={e => setSize(e.target.value)}
            >
              {product.sizes?.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: 14 }}>
            <div className="label">Quantity</div>
            <input
              className="input"
              type="number"
              min={1}
              value={qty}
              onChange={e => setQty(Number(e.target.value) || 1)}
              style={{ maxWidth: 120 }}
            />
          </div>

          <button className="btn" onClick={addToCart}>
            <span>Add to cart</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function ContactForm() {
  const [form, setForm] = React.useState({ name: '', email: '', message: '' });
  const [loading, setLoading] = React.useState(false);

  const change = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      alert('Fill all fields');
      return;
    }
    setLoading(true);
    try {
      await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      setForm({ name: '', email: '', message: '' });
      alert('Message sent');
    } catch {
      alert('Error sending message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 12 }}>
      <div>
        <div className="label">Name</div>
        <input
          className="input"
          name="name"
          value={form.name}
          onChange={change}
        />
      </div>
      <div>
        <div className="label">Email</div>
        <input
          className="input"
          name="email"
          type="email"
          value={form.email}
          onChange={change}
        />
      </div>
      <div>
        <div className="label">Message</div>
        <textarea
          className="input"
          style={{ minHeight: 120, resize: 'vertical' }}
          name="message"
          value={form.message}
          onChange={change}
        />
      </div>
      <button className="btn" type="submit" disabled={loading}>
        {loading ? 'Sending…' : 'Send'}
      </button>
    </form>
  );
}

function FaqBlock() {
  return (
    <div className="surface">
      <p style={{ fontSize: 14, marginBottom: 12 }}>
        <b>Shipping?</b> 3–5 business days in most regions.
      </p>
      <p style={{ fontSize: 14, marginBottom: 12 }}>
        <b>Returns?</b> 30-day money back guarantee.
      </p>
      <p style={{ fontSize: 14 }}>
        <b>Payments?</b> PayPal (and more if you extend).
      </p>
    </div>
  );
}
