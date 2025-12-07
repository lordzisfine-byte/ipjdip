import '../styles/globals.css';

export default function MyApp({ Component, pageProps }) {
  return (
    <div className="app-shell">
      <header className="header">
        <div className="header-inner">
          <div className="logo">THE STORE</div>

          <nav className="nav">
            <a href="/" className="nav-link">Home</a>
            <a href="/#contact" className="nav-link">Contact</a>
            <a href="/#faq" className="nav-link">FAQ</a>
            <a href="/admin" className="nav-link">Admin</a>
          </nav>

          <div className="header-right">
            <input
              id="searchBox"
              className="search-input"
              placeholder="Search…"
            />
            <div className="cart-chip" id="cartChip">
              <span>Cart</span>
              <span className="cart-count-pill" id="cartCount">0</span>
            </div>
          </div>
        </div>
      </header>

      <main className="app-main">
        <Component {...pageProps} />
      </main>

      <footer className="footer">
        © {new Date().getFullYear()} THE STORE · Server-side demo
      </footer>
    </div>
  );
}
