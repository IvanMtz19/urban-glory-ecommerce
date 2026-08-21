/* =========================================================
   URBAN GLORY — Inventory Module
   ========================================================= */

let _invFilter = { location: 'all', search: '', status: 'all' };

function renderInventory() {
  const f = _invFilter;

  // Build flat inventory rows
  let rows = [];
  DB.products.forEach(p => {
    const brand = DB.getBrand(p.brandId);
    const cat   = DB.getCategory(p.categoryId);
    p.variants.forEach(v => {
      DB.locations.forEach(loc => {
        const inv = DB.inventory.find(i => i.variantId === v.id && i.locationId === loc.id);
        if (!inv && f.location !== 'all') return; // skip if no record for that location
        if (f.location !== 'all' && loc.id !== f.location) return;

        const qty       = inv ? inv.qty : 0;
        const threshold = inv ? inv.threshold : 3;
        const stockPct  = Math.min(100, Math.round((qty / Math.max(threshold * 4, 1)) * 100));

        let stockStatus = 'ok';
        if (qty === 0)           stockStatus = 'out';
        else if (qty <= threshold) stockStatus = 'low';

        // Apply status filter
        if (f.status === 'low'  && stockStatus !== 'low')  return;
        if (f.status === 'out'  && stockStatus !== 'out')  return;

        // Apply search filter
        const searchTerm = f.search.toLowerCase();
        if (searchTerm && !p.name.toLowerCase().includes(searchTerm) && !v.sku.toLowerCase().includes(searchTerm) && !v.color.toLowerCase().includes(searchTerm)) return;

        rows.push({ p, brand, cat, v, loc, qty, threshold, stockPct, stockStatus, inv });
      });
    });
  });

  // Summary stats
  const totalUnits  = DB.inventory.reduce((s, i) => s + i.qty, 0);
  const lowItems    = DB.inventory.filter(i => i.qty > 0 && i.qty <= i.threshold).length;
  const outItems    = DB.inventory.filter(i => i.qty === 0).length;

  return `
  <div class="page-header">
    <div>
      <h1 class="page-title">Gestión de Inventario</h1>
      <p class="page-desc">${totalUnits.toLocaleString()} unidades en total · ${outItems} sin stock · ${lowItems} con stock bajo</p>
    </div>
    <div class="page-actions">
      <button class="btn btn-secondary btn-sm">
        <i data-lucide="download"></i> Exportar
      </button>
      <button class="btn btn-primary" onclick="openStockEntryModal()">
        <i data-lucide="package-plus"></i> Ingresar Stock
      </button>
    </div>
  </div>

  <!-- Summary cards -->
  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:24px;">
    ${[
      { label:'Total Unidades', val: totalUnits.toLocaleString(), icon:'layers', cls:'gold' },
      { label:'Ubicaciones',    val: DB.locations.length, icon:'map-pin', cls:'blue' },
      { label:'Stock Bajo',     val: lowItems, icon:'alert-triangle', cls:'warning' },
      { label:'Sin Stock',      val: outItems, icon:'alert-octagon', cls:'red' },
    ].map(s => `
      <div class="kpi-card ${s.cls}" style="padding:14px;">
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="kpi-icon ${s.cls}" style="width:30px;height:30px;border-radius:6px;">
            <i data-lucide="${s.icon}"></i>
          </div>
          <div>
            <div style="font-family:'Outfit',sans-serif;font-size:1.3rem;font-weight:700;">${s.val}</div>
            <div class="kpi-label" style="margin-bottom:0;">${s.label}</div>
          </div>
        </div>
      </div>
    `).join('')}
  </div>

  <div class="filter-bar">
    <div class="filter-search-wrap">
      <i data-lucide="search" class="filter-search-icon"></i>
      <input id="invSearch" class="filter-search" placeholder="Buscar por producto, SKU, color..." value="${f.search}">
    </div>
    <div class="tabs">
      <button class="tab-btn ${f.location==='all'?'active':''}" onclick="setInvLocation('all')">Todas</button>
      ${DB.locations.map(l => `
        <button class="tab-btn ${f.location===l.id?'active':''}" onclick="setInvLocation('${l.id}')">${l.name}</button>
      `).join('')}
    </div>
    <select id="invStatusFilter" class="filter-select">
      <option value="all"  ${f.status==='all'?'selected':''}>Todo el stock</option>
      <option value="low"  ${f.status==='low'?'selected':''}>⚠️ Stock bajo</option>
      <option value="out"  ${f.status==='out'?'selected':''}>🚨 Sin stock</option>
    </select>
  </div>

  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Producto</th>
          <th>Marca</th>
          <th>SKU</th>
          <th>Talla</th>
          <th>Color</th>
          ${f.location === 'all' ? `
            <th>Carmen</th>
            <th>Campeche</th>
            <th>Mérida</th>
            <th>Total</th>
          ` : `<th>Stock</th><th>Estado</th>`}
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody id="invTableBody">
        ${rows.length === 0 ? `
          <tr><td colspan="10" style="text-align:center;padding:32px;color:var(--text-3);">
            No hay resultados para los filtros seleccionados.
          </td></tr>
        ` : ''}
        ${rows.map((r, idx) => {
          if (f.location !== 'all') {
            const cls = r.stockStatus === 'out' ? 'badge-red' : r.stockStatus === 'low' ? 'badge-yellow' : 'badge-green';
            const label = r.stockStatus === 'out' ? 'Sin stock' : r.stockStatus === 'low' ? 'Stock bajo' : 'OK';
            return `
            <tr>
              <td class="td-main">${r.p.name}</td>
              <td><span class="brand-tag ${r.brand?.class||''}">${r.brand?.name||''}</span></td>
              <td class="td-mono">${r.v.sku}</td>
              <td>${r.v.size}</td>
              <td>
                <div style="display:flex;align-items:center;gap:6px;">
                  <div style="width:10px;height:10px;border-radius:50%;background:${r.v.colorHex};border:1px solid var(--border-md);flex-shrink:0;"></div>
                  ${r.v.color}
                </div>
              </td>
              <td>
                <div class="stock-bar-wrap">
                  <div class="stock-bar">
                    <div class="stock-bar-fill ${r.stockStatus==='out'?'low':r.stockStatus==='low'?'mid':'high'}" style="width:${r.stockPct}%;"></div>
                  </div>
                  <span class="stock-num" style="color:${r.qty===0?'var(--danger)':r.qty<=r.threshold?'var(--warning)':'var(--text-1)'}">${r.qty}</span>
                </div>
              </td>
              <td><span class="badge ${cls}">${label}</span></td>
              <td>
                <button class="btn btn-ghost btn-sm" onclick="openStockEntryModal('${r.v.id}','${r.loc.id}')">
                  <i data-lucide="plus-circle"></i> Agregar
                </button>
              </td>
            </tr>`;
          }

          // All locations view — group by variant (show once)
          if (idx > 0 && rows[idx-1].v.id === r.v.id && rows[idx-1].p.id === r.p.id) return '';

          const carmenQty   = DB.inventory.find(i => i.variantId===r.v.id && i.locationId==='carmen')?.qty ?? 0;
          const campecheQty = DB.inventory.find(i => i.variantId===r.v.id && i.locationId==='campeche')?.qty ?? 0;
          const meridaQty   = DB.inventory.find(i => i.variantId===r.v.id && i.locationId==='merida')?.qty ?? 0;
          const total       = carmenQty + campecheQty + meridaQty;

          return `
          <tr>
            <td class="td-main">${r.p.name}</td>
            <td><span class="brand-tag ${r.brand?.class||''}">${r.brand?.name||''}</span></td>
            <td class="td-mono">${r.v.sku}</td>
            <td>${r.v.size}</td>
            <td>
              <div style="display:flex;align-items:center;gap:6px;">
                <div style="width:10px;height:10px;border-radius:50%;background:${r.v.colorHex};border:1px solid var(--border-md);flex-shrink:0;"></div>
                ${r.v.color}
              </div>
            </td>
            <td><span style="color:${carmenQty===0?'var(--danger)':carmenQty<=3?'var(--warning)':'var(--text-1)'};font-weight:${carmenQty<=3?'600':'400'};">${carmenQty}</span></td>
            <td><span style="color:${campecheQty===0?'var(--danger)':campecheQty<=3?'var(--warning)':'var(--text-1)'};font-weight:${campecheQty<=3?'600':'400'};">${campecheQty}</span></td>
            <td><span style="color:${meridaQty===0?'var(--danger)':meridaQty<=3?'var(--warning)':'var(--text-1)'};font-weight:${meridaQty<=3?'600':'400'};">${meridaQty}</span></td>
            <td><strong style="color:var(--text-1);">${total}</strong></td>
            <td>
              <button class="btn btn-ghost btn-sm" onclick="openStockEntryModal('${r.v.id}','')">
                <i data-lucide="plus-circle"></i>
              </button>
            </td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
  </div>
  `;
}

function initInventory() {
  const searchEl  = document.getElementById('invSearch');
  const statusEl  = document.getElementById('invStatusFilter');

  if (searchEl) searchEl.addEventListener('input', e => {
    _invFilter.search = e.target.value;
    refreshInventory();
  });

  if (statusEl) statusEl.addEventListener('change', e => {
    _invFilter.status = e.target.value;
    refreshInventory();
  });
}

function refreshInventory() {
  const pc = document.getElementById('pageContent');
  if (!pc) return;
  pc.innerHTML = renderInventory();
  lucide.createIcons();
  initInventory();
}

window.setInvLocation = function(locId) {
  _invFilter.location = locId;
  refreshInventory();
};

function openStockEntryModal(variantId, locationId) {
  const productOptions = DB.products.flatMap(p =>
    p.variants.map(v => `<option value="${v.id}" ${v.id===variantId?'selected':''}>${p.name} — ${v.size} / ${v.color} (${v.sku})</option>`)
  ).join('');

  const locationOptions = DB.locations.map(l =>
    `<option value="${l.id}" ${l.id===locationId?'selected':''}>${l.name}, ${l.state}</option>`
  ).join('');

  const body = `
    <div class="form-group">
      <label class="form-label">Producto / Variante *</label>
      <select id="se-variant" class="form-control">
        <option value="">Seleccionar variante...</option>
        ${productOptions}
      </select>
    </div>
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Ubicación *</label>
        <select id="se-location" class="form-control">
          <option value="">Seleccionar...</option>
          ${locationOptions}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Cantidad a ingresar *</label>
        <input id="se-qty" class="form-control" type="number" min="1" placeholder="0">
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Proveedor / Referencia</label>
      <input id="se-ref" class="form-control" placeholder="Ej. Orden de compra #OC-2025-012">
    </div>
    <div class="form-group">
      <label class="form-label">Notas</label>
      <textarea id="se-notes" class="form-control" rows="2" placeholder="Observaciones adicionales..."></textarea>
    </div>

    <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:var(--r-sm);padding:12px;margin-top:8px;">
      <div style="font-size:0.75rem;color:var(--text-3);margin-bottom:6px;">Vista previa del movimiento</div>
      <div style="display:flex;gap:16px;font-size:0.8rem;">
        <span>Tipo: <strong style="color:var(--success);">Entrada</strong></span>
        <span>Fecha: <strong>${new Date().toLocaleDateString('es-MX')}</strong></span>
        <span>Usuario: <strong>Admin General</strong></span>
      </div>
    </div>
  `;

  App.openModal('Ingresar Stock', body, `
    <button class="btn btn-ghost" onclick="App.closeModal()">Cancelar</button>
    <button class="btn btn-primary" onclick="saveStockEntry()">
      <i data-lucide="package-plus"></i> Registrar Entrada
    </button>
  `);
}

window.saveStockEntry = function() {
  const variantId  = document.getElementById('se-variant')?.value;
  const locationId = document.getElementById('se-location')?.value;
  const qty        = parseInt(document.getElementById('se-qty')?.value || 0);

  if (!variantId || !locationId || qty < 1) {
    App.showToast('Completa todos los campos requeridos', 'warning');
    return;
  }

  // Update inventory in memory
  let inv = DB.inventory.find(i => i.variantId === variantId && i.locationId === locationId);
  const variant = DB.getVariant(variantId);
  const product = DB.getVariantProduct(variantId);
  const loc     = DB.getLocation(locationId);

  if (inv) {
    inv.qty += qty;
  } else {
    DB.inventory.push({
      id: `i${Date.now()}`, variantId, locationId, qty, threshold: 3
    });
  }

  App.showToast(
    `${qty} unidades de ${product?.name || 'producto'} ingresadas en ${loc?.name || locationId}`,
    'success'
  );
  App.closeModal();
  refreshInventory();
};

window.renderInventory     = renderInventory;
window.initInventory       = initInventory;
window.openStockEntryModal = openStockEntryModal;
