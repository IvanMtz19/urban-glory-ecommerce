import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import FinancialDashboard from './FinancialDashboard';
import CRMView            from './CRMView';
import KanbanView         from './KanbanView';

const API = import.meta.env.VITE_API_URL || '/api';

// ── My Orders (customer view) ─────────────────────────────────────────────────
function MyOrders({ authHeaders }) {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/my-orders`, { headers: authHeaders })
      .then(r => r.json()).then(d => { setOrders(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const STATUS_COLOR = { pendiente: '#fb923c', empaque: '#60a5fa', enviado: '#4ade80' };

  if (loading) return <div className="state-msg">CARGANDO PEDIDOS...</div>;

  return (
    <section className="my-orders-view">
      <h2 className="section-title">MIS PEDIDOS</h2>
      {orders.length === 0 ? (
        <p className="state-msg">SIN PEDIDOS AÚN.</p>
      ) : (
        <div className="orders-list">
          {orders.map((o, i) => (
            <motion.div key={o.id} className="order-card glass"
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}>
              <img src={o.imageUrl} alt={o.productName} className="order-thumb" />
              <div className="order-info">
                <strong>{o.productName}</strong>
                <span className="order-id">#{o.id}</span>
                <span className="order-date">{o.createdAt}</span>
              </div>
              <div className="order-right">
                <span className="order-total">${Number(o.total).toLocaleString('es-MX')} MXN</span>
                <span className="order-status" style={{ color: STATUS_COLOR[o.status] || '#fff' }}>
                  {o.status?.toUpperCase()}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}

// ── Admin Form (Añadir producto) ──────────────────────────────────────────────
function AdminAddProduct({ products, onProductAdded, authHeaders }) {
  const [form, setForm]     = useState({ name:'', brandId:'', price:'', imageUrl:'', categoryId:'gorra' });
  const [status, setStatus] = useState({ type:'', msg:'' });
  const [busy, setBusy]     = useState(false);

  const handleSubmit = async e => {
    e.preventDefault(); setBusy(true);
    try {
      const res  = await fetch(`${API}/products`, { method:'POST', headers: authHeaders, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStatus({ type:'ok', msg:'✅ Producto publicado exitosamente.' });
      setForm({ name:'', brandId:'', price:'', imageUrl:'', categoryId:'gorra' });
      onProductAdded();
    } catch (err) { setStatus({ type:'error', msg:`❌ ${err.message}`}); }
    finally { setBusy(false); }
  };

  return (
    <div className="admin-view">
      <h2 className="section-title">SYSTEM_ADMIN</h2>
      <div className="admin-layout">
        <div className="glass admin-panel">
          <h3 className="panel-title">CREATE NEW ITEM</h3>
          <form className="admin-form" onSubmit={handleSubmit}>
            <label className="field-label">Nombre</label>
            <input required placeholder="Ej. Off-White Arrow Tee" value={form.name} onChange={e => setForm({...form, name:e.target.value})} />
            <label className="field-label">Marca</label>
            <input required placeholder="Ej. OFF-WHITE" value={form.brandId} onChange={e => setForm({...form, brandId:e.target.value})} />
            <label className="field-label">Categoría</label>
            <select value={form.categoryId} onChange={e => setForm({...form, categoryId:e.target.value})}>
              <option value="gorra">Gorra</option>
              <option value="playera">Playera</option>
              <option value="sudadera">Sudadera</option>
              <option value="accesorio">Accesorio</option>
            </select>
            <label className="field-label">Precio (MXN)</label>
            <input required type="number" min="0" placeholder="1800" value={form.price} onChange={e => setForm({...form, price:e.target.value})} />
            <label className="field-label">URL de Imagen</label>
            <input required type="url" placeholder="https://..." value={form.imageUrl} onChange={e => setForm({...form, imageUrl:e.target.value})} />
            {form.imageUrl && <div className="img-preview-wrap"><img src={form.imageUrl} alt="preview" className="img-preview" /></div>}
            {status.msg && <div className={`status-msg ${status.type}`}>{status.msg}</div>}
            <button className="btn-submit" type="submit" disabled={busy}>
              {busy ? 'PUBLICANDO...' : '+ PUBLISH TO STORE'}
            </button>
          </form>
        </div>

        <div className="glass admin-panel">
          <h3 className="panel-title">INVENTORY <span className="badge">{products.length}</span></h3>
          <div className="inventory-table">
            <div className="inv-header"><span>PRODUCTO</span><span>MARCA</span><span>PRECIO</span></div>
            {products.map(p => {
              const price = p.variants?.find(v => v.price > 0)?.price;
              return (
                <div key={p.id} className="inv-row">
                  <div className="inv-product">
                    <img src={p.imageUrl} alt={p.name} className="inv-thumb" />
                    <div><strong>{p.name}</strong><span className="inv-cat">{p.categoryId}</span></div>
                  </div>
                  <span className="inv-brand">{p.brandId}</span>
                  <span className="inv-price">{price ? `$${price.toLocaleString('es-MX')}` : '—'}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export { MyOrders, AdminAddProduct };
