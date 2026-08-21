/* =========================================================
   URBAN GLORY — Dashboard Module
   ========================================================= */

function renderDashboard() {
  const d  = DB.analytics;
  const pending   = DB.orders.filter(o => o.status === 'pending').length;
  const preparing = DB.orders.filter(o => o.status === 'preparing').length;
  const shipped   = DB.orders.filter(o => o.status === 'shipped').length;
  const monthRevenue = d.locationPerf.revenue.reduce((a,b) => a+b, 0);
  const totalOrders  = DB.orders.length;
  const avgTicket    = Math.round(monthRevenue / totalOrders);

  const lowStock = DB.inventory.filter(i => i.qty <= i.threshold);

  function actIcon(type) {
    const icons = {
      order:  'shopping-bag',
      stock:  'package',
      alert:  'alert-triangle',
      ship:   'truck',
    };
    return `<i data-lucide="${icons[type] || 'activity'}"></i>`;
  }

  return `
  <div class="page-header">
    <div>
      <h1 class="page-title">Dashboard</h1>
      <p class="page-desc">Resumen general de operaciones — Agosto 2025</p>
    </div>
    <div class="page-actions">
      <button class="btn btn-secondary btn-sm" onclick="App.showToast('Exportando reporte...', 'info')">
        <i data-lucide="download"></i> Exportar
      </button>
      <button class="btn btn-primary btn-sm" onclick="App.navigate('orders')">
        <i data-lucide="plus"></i> Nuevo Pedido
      </button>
    </div>
  </div>

  <!-- KPIs -->
  <div class="kpi-grid">
    <div class="kpi-card gold">
      <div class="kpi-icon gold"><i data-lucide="dollar-sign"></i></div>
      <div class="kpi-label">Ingresos del Mes</div>
      <div class="kpi-value">${DB.formatCurrency(monthRevenue)}</div>
      <div class="kpi-trend trend-up">
        <i data-lucide="trending-up"></i>
        <strong>+14.2%</strong><span>vs. mes anterior</span>
      </div>
    </div>
    <div class="kpi-card blue">
      <div class="kpi-icon blue"><i data-lucide="shopping-bag"></i></div>
      <div class="kpi-label">Pedidos Activos</div>
      <div class="kpi-value">${pending + preparing + shipped}</div>
      <div class="kpi-trend trend-up">
        <i data-lucide="trending-up"></i>
        <strong>${pending}</strong><span>pendientes de pago</span>
      </div>
    </div>
    <div class="kpi-card green">
      <div class="kpi-icon green"><i data-lucide="receipt"></i></div>
      <div class="kpi-label">Ticket Promedio</div>
      <div class="kpi-value">${DB.formatCurrency(avgTicket)}</div>
      <div class="kpi-trend trend-up">
        <i data-lucide="trending-up"></i>
        <strong>+8.6%</strong><span>vs. mes anterior</span>
      </div>
    </div>
    <div class="kpi-card purple">
      <div class="kpi-icon purple"><i data-lucide="users"></i></div>
      <div class="kpi-label">Clientes Nuevos</div>
      <div class="kpi-value">47</div>
      <div class="kpi-trend trend-down">
        <i data-lucide="trending-down"></i>
        <strong>-3.1%</strong><span>vs. mes anterior</span>
      </div>
    </div>
  </div>

  <!-- Charts row 1 -->
  <div class="charts-grid" style="margin-bottom:16px;">
    <div class="chart-card">
      <div class="chart-header">
        <div>
          <div class="chart-title">Ingresos por Ubicación</div>
          <div class="card-subtitle">Esta semana</div>
        </div>
        <span class="badge badge-gold">Esta semana</span>
      </div>
      <div class="chart-canvas-wrap" style="height:240px;">
        <canvas id="chartWeeklyRevenue"></canvas>
      </div>
    </div>
    <div class="chart-card">
      <div class="chart-header">
        <div>
          <div class="chart-title">Ventas por Marca</div>
          <div class="card-subtitle">Acumulado del mes</div>
        </div>
      </div>
      <div class="chart-canvas-wrap" style="height:240px;">
        <canvas id="chartBrandSales"></canvas>
      </div>
    </div>
  </div>

  <!-- Charts row 2 + Activity -->
  <div class="two-col-grid">
    <div class="chart-card">
      <div class="chart-header">
        <div class="chart-title">Rendimiento por Ubicación</div>
      </div>
      <div class="chart-canvas-wrap" style="height:200px;">
        <canvas id="chartLocPerf"></canvas>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div class="card-title">Actividad Reciente</div>
        <span class="text-xs text-muted">Hoy</span>
      </div>
      <div class="activity-feed">
        ${DB.activity.map(a => `
          <div class="activity-item">
            <div class="act-dot ${a.type}">${actIcon(a.type)}</div>
            <div class="act-body">
              <div class="act-text">${a.text}</div>
              <div class="act-time">${a.time}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  </div>

  <!-- Pipeline summary + Low stock -->
  <div class="two-col-grid mt-4">
    <div class="card">
      <div class="card-header">
        <div class="card-title">Pipeline de Pedidos</div>
        <button class="btn btn-ghost btn-sm" onclick="App.navigate('orders')">Ver todos →</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;">
        ${[
          { label:'Pendiente',      status:'pending',   count: pending,   cls:'badge-yellow', icon:'clock' },
          { label:'Pagado',         status:'paid',      count: DB.orders.filter(o=>o.status==='paid').length, cls:'badge-blue', icon:'credit-card' },
          { label:'En Preparación', status:'preparing', count: preparing, cls:'badge-purple', icon:'package' },
          { label:'Enviado',        status:'shipped',   count: shipped,   cls:'badge-orange', icon:'truck' },
          { label:'Entregado',      status:'delivered', count: DB.orders.filter(o=>o.status==='delivered').length, cls:'badge-green', icon:'check-circle' },
        ].map(s => `
          <div style="display:flex;align-items:center;gap:10px;padding:10px 14px;background:var(--bg-elevated);border-radius:var(--r-sm);border:1px solid var(--border);">
            <span class="badge ${s.cls}" style="width:110px;justify-content:center;">
              <i data-lucide="${s.icon}" style="width:11px;height:11px;"></i> ${s.label}
            </span>
            <div style="flex:1;height:6px;background:var(--bg-surface);border-radius:999px;overflow:hidden;">
              <div style="height:100%;width:${Math.round(s.count/DB.orders.length*100)}%;background:currentColor;border-radius:999px;" class="${s.cls.replace('badge-','text-').replace('yellow','').replace('blue','').replace('purple','').replace('orange','').replace('green','')}"></div>
            </div>
            <span style="font-size:0.875rem;font-weight:700;color:var(--text-1);min-width:20px;text-align:right;">${s.count}</span>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div class="card-title">⚠️ Alertas de Stock Bajo</div>
        <button class="btn btn-ghost btn-sm" onclick="App.navigate('inventory')">Ver inventario →</button>
      </div>
      ${lowStock.slice(0,5).map(i => {
        const v = DB.getVariant(i.variantId);
        const p = DB.getVariantProduct(i.variantId);
        const loc = DB.getLocation(i.locationId);
        if (!v || !p) return '';
        return `
          <div class="alert-card">
            <i data-lucide="${i.qty === 0 ? 'alert-octagon' : 'alert-triangle'}"></i>
            <div>
              <div class="alert-card-text">${p.name} — ${v.size} / ${v.color}</div>
              <div class="alert-card-sub">
                <strong style="color:${i.qty === 0 ? 'var(--danger)' : 'var(--warning)'};">${i.qty === 0 ? 'Sin stock' : i.qty + ' unidades'}</strong>
                en ${loc?.name || ''} (mínimo: ${i.threshold})
              </div>
            </div>
          </div>
        `;
      }).join('')}
      ${lowStock.length > 5 ? `<p style="font-size:0.775rem;color:var(--text-3);text-align:center;padding-top:8px;">+${lowStock.length - 5} más en inventario</p>` : ''}
    </div>
  </div>
  `;
}

function initDashboard() {
  const d = DB.analytics;
  // Slight delay to ensure canvas is in DOM
  requestAnimationFrame(() => {
    Charts.weeklyRevenue('chartWeeklyRevenue', d.weeklyRevenue);
    Charts.brandSales   ('chartBrandSales',   d.brandSales);
    Charts.locationPerf ('chartLocPerf',      d.locationPerf);
  });
}

window.renderDashboard = renderDashboard;
window.initDashboard   = initDashboard;
