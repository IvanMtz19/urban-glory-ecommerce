import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const API = import.meta.env.VITE_API_URL || '/api';

// ── Avatar por iniciales ─────────────────────────────────────────────────────
function Avatar({ name }) {
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const hue = name.charCodeAt(0) * 37 % 360;
  return (
    <div className="avatar" style={{ background: `hsl(${hue},50%,35%)` }}>
      {initials}
    </div>
  );
}

export default function CRMView({ authHeaders }) {
  const [customers, setCustomers] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);

  useEffect(() => {
    fetch(`${API}/customers`, { headers: authHeaders })
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(d => { setCustomers(d); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, []);

  const fmt = n => `$${Number(n).toLocaleString('es-MX')}`;

  if (loading) return <div className="state-msg">CARGANDO CRM...</div>;
  if (error)   return (
    <div className="crm-view">
      <h2 className="section-title">CRM — CLIENTES</h2>
      <div className="api-error">⚠️ {error}</div>
    </div>
  );

  return (
    <div className="crm-view">
      <h2 className="section-title">CRM — CLIENTES</h2>

      <div className="crm-table">
        <div className="crm-header">
          <span>CLIENTE</span>
          <span>CONTACTO</span>
          <span>ORIGEN</span>
          <span>PEDIDOS</span>
          <span>LTV</span>
          <span>NIVEL</span>
        </div>

        {customers.map((c, i) => (
          <motion.div key={c.id} className="crm-row"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}>
            <div className="crm-name-cell">
              <Avatar name={c.name} />
              <div>
                <strong>{c.name}</strong>
                <span>{c.instagramHandle}</span>
              </div>
            </div>
            <div className="crm-contact">
              <span>{c.email}</span>
              <span>{c.phone}</span>
            </div>
            <span className="crm-source">{c.source || '—'}</span>
            <span className="crm-orders">{c.totalOrders}</span>
            <span className="crm-ltv">{fmt(c.ltv)}</span>
            <span className={`crm-badge ${c.isVip ? 'vip' : 'regular'}`}>
              {c.isVip ? '⭐ VIP' : 'REGULAR'}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
