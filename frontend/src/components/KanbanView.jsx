import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const API = import.meta.env.VITE_API_URL || '/api';

const COLUMNS = [
  { key: 'pendiente', label: 'PENDIENTE',            color: '#fb923c' },
  { key: 'empaque',   label: 'EMPAQUE (CUBREPOLVOS)', color: '#60a5fa' },
  { key: 'enviado',   label: 'ENVIADO',               color: '#4ade80' },
];

function KanbanCard({ order, onMove, onTogglePacking }) {
  return (
    <motion.div className="kanban-card glass"
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3 }}>

      <div className="kc-header">
        <img src={order.imageUrl} alt={order.productName} className="kc-thumb" />
        <div>
          <strong className="kc-title">{order.productName}</strong>
          <span className="kc-customer">{order.customerName || 'Cliente'}</span>
          <span className="kc-id">#{order.id}</span>
        </div>
      </div>

      <div className="kc-total">${Number(order.total).toLocaleString('es-MX')} MXN</div>

      <label className="kc-packing" onClick={e => e.stopPropagation()}>
        <input
          type="checkbox"
          checked={order.premium_packaging_ready === 1}
          onChange={() => onTogglePacking(order)}
        />
        <span>Cubrepolvos listo</span>
      </label>

      <div className="kc-actions">
        {order.status !== 'pendiente' && (
          <button className="kc-btn" onClick={() => onMove(order, COLUMNS[COLUMNS.findIndex(c => c.key === order.status) - 1].key)}>
            ← Atrás
          </button>
        )}
        {order.status !== 'enviado' && (
          <button className="kc-btn primary" onClick={() => onMove(order, COLUMNS[COLUMNS.findIndex(c => c.key === order.status) + 1].key)}>
            Avanzar →
          </button>
        )}
      </div>
    </motion.div>
  );
}

export default function KanbanView({ authHeaders }) {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const fetchOrders = () => {
    fetch(`${API}/orders`, { headers: authHeaders })
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(d => { setOrders(d); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  };

  useEffect(() => { fetchOrders(); }, []);

  const moveOrder = async (order, newStatus) => {
    await fetch(`${API}/orders/${order.id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status: newStatus }),
    });
    setOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: newStatus } : o));
  };

  const togglePacking = async (order) => {
    const next = order.premium_packaging_ready === 1 ? 0 : 1;
    await fetch(`${API}/orders/${order.id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ premium_packaging_ready: next }),
    });
    setOrders(prev => prev.map(o => o.id === order.id ? { ...o, premium_packaging_ready: next } : o));
  };

  if (loading) return <div className="state-msg">CARGANDO PEDIDOS...</div>;
  if (error)   return (
    <div className="kanban-view">
      <h2 className="section-title">LOGÍSTICA — KANBAN</h2>
      <div className="api-error">⚠️ {error}</div>
    </div>
  );

  return (
    <div className="kanban-view">
      <h2 className="section-title">LOGÍSTICA — KANBAN</h2>

      <div className="kanban-board">
        {COLUMNS.map(col => (
          <div key={col.key} className="kanban-column">
            <div className="kanban-col-header" style={{ borderColor: col.color }}>
              <span style={{ color: col.color }}>{col.label}</span>
              <span className="kanban-count">
                {orders.filter(o => o.status === col.key).length}
              </span>
            </div>
            <div className="kanban-cards">
              <AnimatePresence>
                {orders
                  .filter(o => o.status === col.key)
                  .map(o => (
                    <KanbanCard
                      key={o.id}
                      order={o}
                      onMove={moveOrder}
                      onTogglePacking={togglePacking}
                    />
                  ))}
              </AnimatePresence>
              {orders.filter(o => o.status === col.key).length === 0 && (
                <div className="kanban-empty">VACÍO</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
