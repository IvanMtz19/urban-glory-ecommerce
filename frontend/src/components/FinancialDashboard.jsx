import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const API = import.meta.env.VITE_API_URL || '/api';

// ── Stat Card ───────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, color = '#ffffff' }) {
  return (
    <motion.div className="stat-card glass"
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}>
      <p className="stat-label">{label}</p>
      <p className="stat-value" style={{ color }}>{value}</p>
      {sub && <p className="stat-sub">{sub}</p>}
    </motion.div>
  );
}

// ── Bar Chart (pure CSS) ─────────────────────────────────────────────────────
function BarChart({ data }) {
  const max = Math.max(...data.map(d => d.revenue), 1);
  return (
    <div className="bar-chart">
      {data.map((d, i) => (
        <div key={i} className="bar-item">
          <motion.div className="bar-fill"
            initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
            transition={{ delay: i * 0.08, duration: 0.5, ease: 'easeOut' }}
            style={{ height: `${(d.revenue / max) * 100}%` }}
          />
          <span className="bar-label">{d.month?.slice(5) || d.name?.slice(0, 8)}</span>
        </div>
      ))}
    </div>
  );
}

// ── Dashboard Financiero ─────────────────────────────────────────────────────
export default function FinancialDashboard({ authHeaders }) {
  const [data, setData]   = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API}/analytics`, { headers: authHeaders })
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(setData)
      .catch(err => setError(err.message));
  }, []);

  if (error) return (
    <div className="dashboard-view">
      <h2 className="section-title">FINANCIAL DASHBOARD</h2>
      <div className="api-error">⚠️ Error al cargar analíticas: {error}</div>
    </div>
  );
  if (!data) return <div className="state-msg">CARGANDO ANALÍTICAS...</div>;

  const fmt = n => `$${Number(n).toLocaleString('es-MX')} MXN`;

  return (
    <div className="dashboard-view">
      <h2 className="section-title">FINANCIAL DASHBOARD</h2>

      <div className="stats-grid">
        <StatCard label="INGRESOS TOTALES"    value={fmt(data.totalRevenue)}      color="#a3e635" />
        <StatCard label="PEDIDOS TOTALES"     value={data.totalOrders}             color="#60a5fa" />
        <StatCard label="TICKET PROMEDIO"     value={fmt(data.avgTicket)}          color="#e2e8f0" />
        <StatCard label="TASA DE CONVERSIÓN"  value={`${data.conversionRate}%`}   color="#fb923c" />
      </div>

      <div className="charts-row">
        <div className="glass chart-panel">
          <h3 className="panel-title">INGRESOS MENSUALES</h3>
          {data.monthly.length > 0
            ? <BarChart data={data.monthly} />
            : <p className="state-msg" style={{ fontSize: '0.85rem' }}>Sin datos suficientes aún</p>
          }
        </div>

        <div className="glass chart-panel">
          <h3 className="panel-title">TOP 3 PRODUCTOS</h3>
          <div className="top-products">
            {data.topProducts.map((p, i) => (
              <motion.div key={i} className="top-product-row"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}>
                <span className="top-rank">#{i + 1}</span>
                <img src={p.imageUrl} alt={p.name} className="top-thumb" />
                <div className="top-info">
                  <strong>{p.name}</strong>
                  <span>{p.sales} ventas · {fmt(p.revenue)}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
