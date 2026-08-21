/* =========================================================
   URBAN GLORY — Analytics Module
   ========================================================= */

let _analyticsRange = 'month';

function renderAnalytics() {
  const d = DB.analytics;

  // Calculate top products
  const productSales = {};
  DB.orders.forEach(order => {
    order.lines.forEach(line => {
      const v = DB.getVariant(line.variantId);
      const p = DB.getVariantProduct(line.variantId);
      if (!p) return;
      if (!productSales[p.id]) productSales[p.id] = { product: p, qty: 0, revenue: 0 };
      productSales[p.id].qty     += line.qty;
      productSales[p.id].revenue += line.price * line.qty;
    });
  });

  const topProducts = Object.values(productSales)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 8);

  const totalRevenue = d.locationPerf.revenue.reduce((a, b) => a + b, 0);
  const avgMonthly   = Math.round(d.monthlySales.revenue.reduce((a, b) => a + b, 0) / d.monthlySales.revenue.length);

  return `
  <div class="page-header">
    <div>
      <h1 class="page-title">Analítica y Reportes</h1>
      <p class="page-desc">Rendimiento de ventas · Agosto 2025</p>
    </div>
    <div class="page-actions">
      <div class="tabs">
        <button class="tab-btn ${_analyticsRange==='week'?'active':''}"  onclick="setAnalyticsRange('week')">Semana</button>
        <button class="tab-btn ${_analyticsRange==='month'?'active':''}" onclick="setAnalyticsRange('month')">Mes</button>
        <button class="tab-btn ${_analyticsRange==='year'?'active':''}"  onclick="setAnalyticsRange('year')">Año</button>
      </div>
      <button class="btn btn-secondary btn-sm">
        <i data-lucide="download"></i> Exportar PDF
      </button>
    </div>
  </div>

  <!-- KPI strip -->
  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:24px;">
    <div class="kpi-card gold" style="padding:16px;">
      <div class="kpi-icon gold" style="width:32px;height:32px;border-radius:6px;margin-bottom:10px;"><i data-lucide="trending-up"></i></div>
      <div class="kpi-label">Ingresos Totales</div>
      <div class="kpi-value" style="font-size:1.5rem;">${DB.formatCurrency(totalRevenue)}</div>
      <div class="kpi-trend trend-up"><i data-lucide="trending-up"></i><strong>+14.2%</strong></div>
    </div>
    <div class="kpi-card blue" style="padding:16px;">
      <div class="kpi-icon blue" style="width:32px;height:32px;border-radius:6px;margin-bottom:10px;"><i data-lucide="shopping-bag"></i></div>
      <div class="kpi-label">Total Pedidos</div>
      <div class="kpi-value" style="font-size:1.5rem;">${DB.orders.length}</div>
      <div class="kpi-trend trend-up"><i data-lucide="trending-up"></i><strong>+9.4%</strong></div>
    </div>
    <div class="kpi-card green" style="padding:16px;">
      <div class="kpi-icon green" style="width:32px;height:32px;border-radius:6px;margin-bottom:10px;"><i data-lucide="receipt"></i></div>
      <div class="kpi-label">Ticket Promedio</div>
      <div class="kpi-value" style="font-size:1.5rem;">${DB.formatCurrency(Math.round(totalRevenue / DB.orders.length))}</div>
      <div class="kpi-trend trend-up"><i data-lucide="trending-up"></i><strong>+4.3%</strong></div>
    </div>
    <div class="kpi-card purple" style="padding:16px;">
      <div class="kpi-icon purple" style="width:32px;height:32px;border-radius:6px;margin-bottom:10px;"><i data-lucide="bar-chart-2"></i></div>
      <div class="kpi-label">Promedio Mensual</div>
      <div class="kpi-value" style="font-size:1.5rem;">${DB.formatCurrency(avgMonthly)}</div>
      <div class="kpi-trend trend-up"><i data-lucide="trending-up"></i><strong>+11.8%</strong></div>
    </div>
  </div>

  <!-- Charts row 1 -->
  <div class="analytics-grid" style="margin-bottom:16px;">
    <div class="chart-card">
      <div class="chart-header">
        <div class="chart-title">Ventas por Marca</div>
        <span class="badge badge-gold">Acumulado</span>
      </div>
      <div class="chart-canvas-wrap" style="height:260px;">
        <canvas id="chartAnalyticsBrands"></canvas>
      </div>
    </div>
    <div class="chart-card">
      <div class="chart-header">
        <div class="chart-title">Tendencia de Pedidos</div>
      </div>
      <div class="chart-canvas-wrap" style="height:260px;">
        <canvas id="chartMonthlyTrend"></canvas>
      </div>
    </div>
  </div>

  <!-- Charts row 2 -->
  <div class="analytics-grid" style="margin-bottom:24px;">
    <div class="chart-card">
      <div class="chart-header">
        <div class="chart-title">Ingresos Mensuales</div>
      </div>
      <div class="chart-canvas-wrap" style="height:220px;">
        <canvas id="chartMonthlyRevAna"></canvas>
      </div>
    </div>
    <div class="chart-card">
      <div class="chart-header">
        <div class="chart-title">Rendimiento por Ubicación</div>
      </div>
      <div class="chart-canvas-wrap" style="height:220px;">
        <canvas id="chartLocPerfAna"></canvas>
      </div>
    </div>
  </div>

  <!-- Top products table -->
  <div class="card">
    <div class="card-header">
      <div class="card-title">Top Productos por Ingresos</div>
      <span class="badge badge-gray">${topProducts.length} productos</span>
    </div>
    <div class="table-wrap" style="border:none;border-radius:0;background:transparent;">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Producto</th>
            <th>Marca</th>
            <th>Categoría</th>
            <th>Unidades Vendidas</th>
            <th>Ingresos</th>
            <th>% del Total</th>
          </tr>
        </thead>
        <tbody>
          ${topProducts.map((item, i) => {
            const brand = DB.getBrand(item.product.brandId);
            const cat   = DB.getCategory(item.product.categoryId);
            const pct   = ((item.revenue / totalRevenue) * 100).toFixed(1);
            return `
            <tr>
              <td style="color:var(--text-3);font-weight:600;">${i + 1}</td>
              <td class="td-main">${item.product.name}</td>
              <td><span class="brand-tag ${brand?.class||''}">${brand?.name||''}</span></td>
              <td><span class="badge badge-gray">${cat?.name||''}</span></td>
              <td style="text-align:center;font-weight:600;">${item.qty}</td>
              <td style="color:var(--gold-light);font-weight:700;">${DB.formatCurrency(item.revenue)}</td>
              <td>
                <div class="stock-bar-wrap">
                  <div class="stock-bar" style="flex:1;">
                    <div class="stock-bar-fill high" style="width:${pct}%;"></div>
                  </div>
                  <span style="font-size:0.75rem;color:var(--text-3);min-width:36px;">${pct}%</span>
                </div>
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  </div>

  <!-- Location breakdown -->
  <div style="margin-top:16px;">
    <div style="font-size:0.9rem;font-weight:600;margin-bottom:12px;">Desglose por Ubicación</div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;">
      ${DB.locations.map((loc, i) => {
        const rev    = d.locationPerf.revenue[i];
        const orders = d.locationPerf.orders[i];
        const pct    = Math.round(rev / totalRevenue * 100);
        const colors = ['#3B82F6', '#22C55E', '#A855F7'];
        return `
        <div class="card" style="padding:16px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <div style="width:8px;height:8px;border-radius:50%;background:${colors[i]};"></div>
              <span style="font-weight:600;">${loc.name}</span>
            </div>
            <span class="badge badge-gray">${pct}%</span>
          </div>
          <div style="font-family:'Outfit',sans-serif;font-size:1.3rem;font-weight:700;color:var(--text-1);margin-bottom:4px;">${DB.formatCurrency(rev)}</div>
          <div style="font-size:0.775rem;color:var(--text-3);">${orders} pedidos · ${DB.formatCurrency(Math.round(rev/orders))} ticket promedio</div>
          <div style="margin-top:10px;background:var(--bg-surface);height:4px;border-radius:999px;overflow:hidden;">
            <div style="height:100%;width:${pct}%;background:${colors[i]};border-radius:999px;transition:width 0.6s ease;"></div>
          </div>
        </div>`;
      }).join('')}
    </div>
  </div>

  <!-- Brand performance -->
  <div style="margin-top:16px;">
    <div class="card">
      <div class="card-header">
        <div class="card-title">Rendimiento por Marca</div>
        <button class="btn btn-ghost btn-sm">Ver detalles →</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${d.brandSales.labels.map((brand, i) => {
          const revenue = d.brandSales.values[i];
          const maxRev  = Math.max(...d.brandSales.values);
          const pct     = Math.round(revenue / maxRev * 100);
          const colors  = ['#C9A84C','#A855F7','#3B82F6','#22C55E','#F59E0B','#EF4444','#FB923C'];
          return `
          <div style="display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--border);">
            <div style="width:80px;font-size:0.8rem;font-weight:600;color:var(--text-2);">${brand}</div>
            <div style="flex:1;background:var(--bg-surface);height:8px;border-radius:999px;overflow:hidden;">
              <div style="height:100%;width:${pct}%;background:${colors[i]};border-radius:999px;transition:width 0.6s ease;"></div>
            </div>
            <div style="width:100px;text-align:right;font-size:0.825rem;font-weight:600;color:var(--text-1);">${DB.formatCurrency(revenue)}</div>
          </div>`;
        }).join('')}
      </div>
    </div>
  </div>
  `;
}

function initAnalytics() {
  const d = DB.analytics;
  requestAnimationFrame(() => {
    Charts.analyticsBrands('chartAnalyticsBrands', d.brandSales);
    Charts.monthlyTrend   ('chartMonthlyTrend',   d.monthlySales);
    Charts.monthlyRevenue ('chartMonthlyRevAna',  d.monthlySales);
    Charts.locationPerf   ('chartLocPerfAna',     d.locationPerf);
  });
}

window.setAnalyticsRange = function(range) {
  _analyticsRange = range;
  const pc = document.getElementById('pageContent');
  if (!pc) return;
  Charts.destroyAll();
  pc.innerHTML = renderAnalytics();
  lucide.createIcons();
  initAnalytics();
};

window.renderAnalytics = renderAnalytics;
window.initAnalytics   = initAnalytics;
