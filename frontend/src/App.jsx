import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './App.css';
import { useAuth }           from './hooks/useAuth';
import { useCart }           from './context/CartContext';
import LoginModal            from './components/LoginModal';
import FinancialDashboard    from './components/FinancialDashboard';
import CRMView               from './components/CRMView';
import KanbanView            from './components/KanbanView';
import ProductDetailModal    from './components/ProductDetailModal';
import CartSidebar           from './components/CartSidebar';
import { MyOrders, AdminAddProduct } from './components/AuthViews';

const API = import.meta.env.VITE_API_URL || '/api';

// ── Product Card ──────────────────────────────────────────────────────────────
function ProductCard({ product, onClick }) {
  const price = product.variants?.find(v => v.price > 0)?.price;
  return (
    <motion.article className="product-card"
      initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }} transition={{ duration: 0.35 }}
      onClick={() => onClick(product)}
      style={{ cursor: 'pointer' }}>
      <div className="card-img-wrap">
        <img src={product.imageUrl} alt={product.name} className="card-img" />
        {product.dustCover === 1 && <span className="card-badge-dust">CUBREPOLVOS</span>}
        <span className="card-badge">{product.collection || product.categoryId?.toUpperCase()}</span>
      </div>
      <div className="card-body">
        <p className="card-brand">{product.brandId}</p>
        <h3 className="card-name">"{product.name}"</h3>
        <div className="card-footer">
          <span className="card-price">{price ? `$${price.toLocaleString('es-MX')} MXN` : '—'}</span>
          <button className="btn-ghost" onClick={e => { e.stopPropagation(); onClick(product); }}>VER +</button>
        </div>
      </div>
    </motion.article>
  );
}

// ── Storefront ────────────────────────────────────────────────────────────────
function StorefrontView({ products, loading, onProductClick }) {
  const [filter, setFilter] = useState('all');
  const cats = ['all', 'gorra', 'playera', 'sudadera', 'accesorio'];
  const filtered = filter === 'all' ? products : products.filter(p => p.categoryId === filter);

  return (
    <section className="storefront">
      <motion.div className="storefront-hero"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
        <h2 className="hero-title">LATEST<br />DROPS</h2>
        <p className="hero-sub">Streetwear de alta gama. Edición limitada.</p>
      </motion.div>

      <div className="filter-bar">
        {cats.map(f => (
          <button key={f} className={`filter-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'all' ? 'ALL' : f.toUpperCase() + 'S'}
          </button>
        ))}
        <span className="filter-count">{filtered.length} items</span>
      </div>

      {loading
        ? <p className="state-msg">CARGANDO COLECCIÓN...</p>
        : <div className="product-grid">{filtered.map(p => <ProductCard key={p.id} product={p} onClick={onProductClick} />)}</div>
      }
    </section>
  );
}

// ── Navigation ─────────────────────────────────────────────────────────────────
function buildNav(isAdmin, isCustomer) {
  const base = [{ id: 'storefront', label: 'SHOP', icon: '🛍️' }];
  if (isCustomer || isAdmin) base.push({ id: 'my-orders', label: 'MIS PEDIDOS', icon: '📋' });
  if (isAdmin) base.push(
    { id: 'financial', label: 'ANALYTICS', icon: '📊' },
    { id: 'crm',       label: 'CRM',       icon: '👥' },
    { id: 'kanban',    label: 'LOGÍSTICA', icon: '📦' },
    { id: 'admin',     label: 'ADMIN',     icon: '⚙️' },
  );
  return base;
}

// ── APP ROOT ──────────────────────────────────────────────────────────────────
export default function App() {
  const auth    = useAuth();
  const { cartCount } = useCart();

  const [view,           setView]           = useState('storefront');
  const [products,       setProducts]       = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [showLogin,      setShowLogin]      = useState(false);
  const [apiError,       setApiError]       = useState(null);
  const [selectedProduct,setSelectedProduct]= useState(null);
  const [cartOpen,       setCartOpen]       = useState(false);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API}/products`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setProducts(await res.json());
      setApiError(null);
    } catch (err) { setApiError(err.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleAuth = (userData, tokenData) => {
    auth.login(userData, tokenData);
    setShowLogin(false);
  };

  const handleLogout = () => {
    auth.logout();
    setView('storefront');
  };

  const safeSetView = (v) => {
    const adminOnly = ['financial', 'crm', 'kanban', 'admin'];
    if (adminOnly.includes(v) && !auth.isAdmin) return;
    if (v === 'my-orders' && auth.isGuest) { setShowLogin(true); return; }
    setView(v);
  };

  const navItems = buildNav(auth.isAdmin, auth.isCustomer);

  if (auth.loading) return <div className="state-msg">CARGANDO...</div>;

  return (
    <div className="app">
      {/* ── NAVBAR ── */}
      <nav className="navbar">
        <a className="navbar-logo" href="#" onClick={() => safeSetView('storefront')}>
          URBAN GLORY
        </a>

        <div className="navbar-tabs">
          {navItems.map(n => (
            <button key={n.id}
              className={`nav-tab ${view === n.id ? 'active' : ''}`}
              onClick={() => safeSetView(n.id)}>
              <span className="nav-icon">{n.icon}</span> {n.label}
            </button>
          ))}
        </div>

        <div className="navbar-auth">
          {/* Carrito */}
          <button id="cart-btn" className="cart-nav-btn" onClick={() => setCartOpen(true)}>
            🛒
            {cartCount > 0 && (
              <motion.span className="cart-nav-badge"
                key={cartCount}
                initial={{ scale: 1.4 }} animate={{ scale: 1 }}>
                {cartCount}
              </motion.span>
            )}
          </button>

          {auth.isGuest ? (
            <button className="btn-auth" onClick={() => setShowLogin(true)}>
              INICIAR SESIÓN
            </button>
          ) : (
            <div className="user-pill">
              <span className={`user-role-badge ${auth.user.role}`}>
                {auth.user.role === 'admin' ? '⚡ ADMIN' : '👤'}
              </span>
              <span className="user-name">{auth.user.name.split(' ')[0]}</span>
              <button className="btn-logout" onClick={handleLogout}>Salir</button>
            </div>
          )}
        </div>
      </nav>

      {/* ── BANNER ROL ── */}
      {!auth.isGuest && (
        <motion.div className={`role-banner ${auth.user.role}`}
          initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
          transition={{ duration: 0.4 }}>
          {auth.isAdmin
            ? `⚡ Modo Administrador activo — Bienvenido, ${auth.user.name}`
            : `👋 Bienvenido de vuelta, ${auth.user.name.split(' ')[0]} — Revisa tus pedidos en "MIS PEDIDOS"`
          }
        </motion.div>
      )}

      {apiError && (
        <div className="api-error">
          ⚠️ API no accesible: {apiError} — Ejecuta <code>node server.js</code> en backend/.
        </div>
      )}

      {/* ── VISTAS ── */}
      <AnimatePresence mode="wait">
        <motion.main key={view}
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.28 }}>

          {view === 'storefront' && (
            <StorefrontView
              products={products}
              loading={loading}
              onProductClick={setSelectedProduct}
            />
          )}
          {view === 'my-orders'  && <MyOrders authHeaders={auth.authHeaders} />}
          {view === 'financial'  && auth.isAdmin && <FinancialDashboard authHeaders={auth.authHeaders} />}
          {view === 'crm'        && auth.isAdmin && <CRMView authHeaders={auth.authHeaders} />}
          {view === 'kanban'     && auth.isAdmin && <KanbanView authHeaders={auth.authHeaders} />}
          {view === 'admin'      && auth.isAdmin && (
            <AdminAddProduct products={products} onProductAdded={fetchProducts} authHeaders={auth.authHeaders} />
          )}

          {['financial', 'crm', 'kanban', 'admin'].includes(view) && !auth.isAdmin && (
            <div className="access-denied">
              <h2>🔒 ACCESO RESTRINGIDO</h2>
              <p>Esta sección es exclusiva para administradores.</p>
              <button className="btn-auth" onClick={() => setShowLogin(true)}>Iniciar Sesión como Admin</button>
            </div>
          )}
        </motion.main>
      </AnimatePresence>

      {/* ── MODALES Y OVERLAYS ── */}
      {selectedProduct && (
        <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}

      <CartSidebar
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onRequestLogin={() => { setCartOpen(false); setShowLogin(true); }}
        authHeaders={auth.authHeaders}
        user={auth.user}
      />

      {showLogin && <LoginModal onAuth={handleAuth} onClose={() => setShowLogin(false)} />}
    </div>
  );
}
