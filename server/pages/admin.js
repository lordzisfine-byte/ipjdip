import React, { useEffect, useState } from 'react';

export default function Admin() {
  const [authed, setAuthed] = useState(false);
  const [pass, setPass] = useState('');
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null);
  const [tab, setTab] = useState('products');
  const [orders, setOrders] = useState([]);
  const [messages, setMessages] = useState([]);
  const [chatRules, setChatRules] = useState([]);
  const [paypalId, setPaypalId] = useState('');

  useEffect(() => {
    if (authed) {
      loadAll();
    }
  }, [authed]);

  const loadAll = async () => {
    const [pRes, oRes, mRes, cRes] = await Promise.all([
      fetch('/api/products'),
      fetch('/api/orders'),
      fetch('/api/messages'),
      fetch('/api/chatbot'),
    ]);
    setProducts(await pRes.json());
    setOrders(await oRes.json());
    setMessages(await mRes.json());
    setChatRules(await cRes.json());
    // paypalId could be stored in KV as part of settings via another API if needed
  };

  const login = () => {
    if (pass === 'admin123') {
      setAuthed(true);
    } else {
      alert('Wrong password');
    }
  };

  const startNew = () => {
    setEditing({
      id: Date.now().toString(),
      name: '',
      description: '',
      price: 0,
      salePrice: 0,
      images: ['https://via.placeholder.com/800x800?text=Product'],
      sizes: ['Standard'],
      options: [],
      topSeller: false,
      soldOut: false,
    });
  };

  const saveProduct = async () => {
    const updated = products.filter(p => p.id !== editing.id).concat(editing);
    await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ products: updated }),
    });
    setEditing(null);
    loadAll();
  };

  const deleteProduct = async (id) => {
    const updated = products.filter(p => p.id !== id);
    await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ products: updated }),
    });
    loadAll();
  };

  const saveChatbot = async () => {
    await fetch('/api/chatbot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rules: chatRules }),
    });
    alert('Chatbot rules saved');
  };

  if (!authed) {
    return (
      <div className="surface" style={{ maxWidth: 420, margin: '60px auto' }}>
        <h2 style={{ marginBottom: 16 }}>Admin Login</h2>
        <div className="label">Password</div>
        <input
          className="input"
          type="password"
          value={pass}
          onChange={e => setPass(e.target.value)}
        />
        <button className="btn" style={{ marginTop: 16 }} onClick={login}>
          Enter dashboard
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="page-title">Admin Dashboard</div>
      <div className="page-subtitle">
        Server-side data via Vercel KV. Changes are global.
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
        {['products','orders','messages','chatbot'].map(t => (
          <button
            key={t}
            className={'btn btn-ghost'}
            style={{
              padding: '6px 12px',
              background: tab === t ? 'rgba(34,197,94,0.15)' : 'transparent',
            }}
            onClick={() => setTab(t)}
          >
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'products' && !editing && (
        <>
          <button className="btn" onClick={startNew} style={{ marginBottom: 20 }}>
            + New product
          </button>

          <div className="product-grid">
            {products.map(p => (
              <div key={p.id} className="product-card">
                <div className="product-thumb">
                  <img src={p.images?.[0] || ''} />
                </div>
                <div className="product-title">{p.name}</div>
                <div className="product-desc">£{p.salePrice || p.price}</div>
                <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                  <button
                    className="btn"
                    style={{ fontSize: 12, padding: '6px 12px' }}
                    onClick={() => setEditing(p)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-ghost"
                    style={{ fontSize: 12, padding: '6px 12px' }}
                    onClick={() => deleteProduct(p.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'products' && editing && (
        <div className="surface" style={{ marginTop: 24 }}>
          <h2 style={{ marginBottom: 16 }}>Edit product</h2>
          <div className="label">Name</div>
          <input
            className="input"
            value={editing.name}
            onChange={e => setEditing({ ...editing, name: e.target.value })}
          />
          <div className="label" style={{ marginTop: 8 }}>Description</div>
          <textarea
            className="input"
            style={{ minHeight: 80 }}
            value={editing.description}
            onChange={e => setEditing({ ...editing, description: e.target.value })}
          />
          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <div style={{ flex: 1 }}>
              <div className="label">Price</div>
              <input
                className="input"
                type="number"
                value={editing.price}
                onChange={e => setEditing({ ...editing, price: parseFloat(e.target.value) || 0 })}
              />
            </div>
            <div style={{ flex: 1 }}>
              <div className="label">Sale price</div>
              <input
                className="input"
                type="number"
                value={editing.salePrice}
                onChange={e => setEditing({ ...editing, salePrice: parseFloat(e.target.value) || 0 })}
              />
            </div>
          </div>
          <div className="label" style={{ marginTop: 8 }}>Sizes (comma)</div>
          <input
            className="input"
            value={editing.sizes.join(',')}
            onChange={e => setEditing({ ...editing, sizes: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
          />
          <div className="label" style={{ marginTop: 8 }}>Image URL</div>
          <input
            className="input"
            value={editing.images?.[0] || ''}
            onChange={e => setEditing({ ...editing, images: [e.target.value] })}
          />
          <div style={{ marginTop: 12, display: 'flex', gap: 12 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="checkbox"
                checked={editing.topSeller}
                onChange={e => setEditing({ ...editing, topSeller: e.target.checked })}
              />
              Top seller
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="checkbox"
                checked={editing.soldOut}
                onChange={e => setEditing({ ...editing, soldOut: e.target.checked })}
              />
              Sold out
            </label>
          </div>

          <div style={{ marginTop: 18, display: 'flex', gap: 10 }}>
            <button className="btn" onClick={saveProduct}>Save</button>
            <button className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div style={{ marginTop: 10 }}>
          {!orders.length && (
            <div className="surface">No orders yet.</div>
          )}
          {orders.map(o => (
            <div key={o.id} className="surface" style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 13, marginBottom: 4 }}>Order #{o.id}</div>
              <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 4 }}>
                {new Date(o.createdAt).toLocaleString()} · £{o.total}
              </div>
              <div style={{ fontSize: 13 }}>Items: {o.items.length}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'messages' && (
        <div style={{ marginTop: 10 }}>
          {!messages.length && (
            <div className="surface">No messages yet.</div>
          )}
          {messages.map(m => (
            <div key={m.id} className="surface" style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>
                {m.name} · {m.email}
              </div>
              <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
                {m.message || m.msg}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'chatbot' && (
        <div className="surface" style={{ marginTop: 10 }}>
          <h3 style={{ marginBottom: 10 }}>Chatbot rules (trigger → response)</h3>
          {chatRules.map((r, idx) => (
            <div key={idx} style={{ marginBottom: 10 }}>
              <div className="label">Trigger</div>
              <input
                className="input"
                value={r.trigger}
                onChange={e => {
                  const next = [...chatRules];
                  next[idx] = { ...next[idx], trigger: e.target.value };
                  setChatRules(next);
                }}
              />
              <div className="label" style={{ marginTop: 6 }}>Response</div>
              <textarea
                className="input"
                style={{ minHeight: 60 }}
                value={r.response}
                onChange={e => {
                  const next = [...chatRules];
                  next[idx] = { ...next[idx], response: e.target.value };
                  setChatRules(next);
                }}
              />
            </div>
          ))}
          <button
            className="btn btn-ghost"
            style={{ marginRight: 10 }}
            onClick={() => setChatRules(r => r.concat({ trigger: '', response: '' }))}
          >
            + Add rule
          </button>
          <button className="btn" onClick={saveChatbot}>Save rules</button>
        </div>
      )}
    </div>
  );
}
