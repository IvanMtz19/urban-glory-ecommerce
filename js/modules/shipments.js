/* =========================================================
   URBAN GLORY — Shipments (Logistics) Module
   ========================================================= */

let _shipFilter = 'all';

function renderShipments() {
  const filtered = DB.shipments.filter(s =>
    _shipFilter === 'all' || s.status === _shipFilter
  );

  const inTransit  = DB.shipments.filter(s => s.status === 'transit').length;
  const delivered  = DB.shipments.filter(s => s.status === 'delivered').length;

  function carrierBadge(carrier) {
    if (carrier.includes('FedEx'))   return 'badge-purple';
    if (carrier.includes('DHL'))     return 'badge-yellow';
    if (carrier.includes('Correos')) return 'badge-blue';
    return 'badge-gray';
  }

  function statusBadge(status) {
    return status === 'delivered' ? 'badge-green' : 'badge-orange';
  }

  function statusLabel(status) {
    return status === 'delivered' ? 'Entregado' : 'En Tránsito';
  }

  return `
  <div class="page-header">
    <div>
      <h1 class="page-title">Logística y Envíos</h1>
      <p class="page-desc">${DB.shipments.length} envíos · ${inTransit} en tránsito · ${delivered} entregados</p>
    </div>
    <div class="page-actions">
      <button class="btn btn-secondary btn-sm" onclick="App.showToast('Generando guías...','info')">
        <i data-lucide="file-text"></i> Generar Guía
      </button>
      <button class="btn btn-primary" onclick="openNewShipmentModal()">
        <i data-lucide="truck"></i> Nuevo Envío
      </button>
    </div>
  </div>

  <!-- Stats -->
  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:24px;">
    <div class="kpi-card gold" style="padding:14px;">
      <div style="display:flex;align-items:center;gap:10px;">
        <div class="kpi-icon gold" style="width:30px;height:30px;border-radius:6px;"><i data-lucide="package"></i></div>
        <div>
          <div style="font-family:'Outfit',sans-serif;font-size:1.3rem;font-weight:700;">${DB.shipments.length}</div>
          <div class="kpi-label" style="margin-bottom:0;">Total Envíos</div>
        </div>
      </div>
    </div>
    <div class="kpi-card" style="padding:14px;" class="kpi-card">
      <div style="display:flex;align-items:center;gap:10px;padding:14px;">
        <div class="kpi-icon" style="background:rgba(251,146,60,0.12);color:#FB923C;width:30px;height:30px;border-radius:6px;"><i data-lucide="truck"></i></div>
        <div>
          <div style="font-family:'Outfit',sans-serif;font-size:1.3rem;font-weight:700;">${inTransit}</div>
          <div class="kpi-label" style="margin-bottom:0;">En Tránsito</div>
        </div>
      </div>
    </div>
    <div class="kpi-card green" style="padding:14px;">
      <div style="display:flex;align-items:center;gap:10px;">
        <div class="kpi-icon green" style="width:30px;height:30px;border-radius:6px;"><i data-lucide="check-circle"></i></div>
        <div>
          <div style="font-family:'Outfit',sans-serif;font-size:1.3rem;font-weight:700;">${delivered}</div>
          <div class="kpi-label" style="margin-bottom:0;">Entregados</div>
        </div>
      </div>
    </div>
    <div class="kpi-card blue" style="padding:14px;">
      <div style="display:flex;align-items:center;gap:10px;">
        <div class="kpi-icon blue" style="width:30px;height:30px;border-radius:6px;"><i data-lucide="clock"></i></div>
        <div>
          <div style="font-family:'Outfit',sans-serif;font-size:1.3rem;font-weight:700;">1.8 días</div>
          <div class="kpi-label" style="margin-bottom:0;">Tiempo Promedio</div>
        </div>
      </div>
    </div>
  </div>

  <div class="filter-bar">
    <div class="tabs">
      <button class="tab-btn ${_shipFilter==='all'?'active':''}"      onclick="setShipFilter('all')">Todos</button>
      <button class="tab-btn ${_shipFilter==='transit'?'active':''}"  onclick="setShipFilter('transit')">En Tránsito</button>
      <button class="tab-btn ${_shipFilter==='delivered'?'active':''}" onclick="setShipFilter('delivered')">Entregados</button>
    </div>
  </div>

  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>ID Envío</th>
          <th>Pedido</th>
          <th>Cliente</th>
          <th>Transportista</th>
          <th>Guía</th>
          <th>Origen → Destino</th>
          <th>Estado</th>
          <th>Progreso</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        ${filtered.length === 0 ? `
          <tr><td colspan="9" style="text-align:center;padding:32px;color:var(--text-3);">No hay envíos para los filtros seleccionados.</td></tr>
        ` : filtered.map(s => {
          const customer = DB.getCustomer(s.customerId);
          const doneSteps = s.steps.filter(st => st.done).length;
          const totalSteps = s.steps.length;
          const pct = Math.round(doneSteps / totalSteps * 100);

          return `
          <tr onclick="openShipmentModal('${s.id}')">
            <td class="td-mono">${s.id}</td>
            <td class="td-mono">${s.orderId}</td>
            <td class="td-main">${customer?.name || '–'}</td>
            <td><span class="badge ${carrierBadge(s.carrier)}">${s.carrier}</span></td>
            <td class="td-mono" style="font-size:0.75rem;">${s.trackingNum}</td>
            <td style="font-size:0.8rem;">
              <span style="color:var(--text-3);">${s.origin}</span>
              <span style="color:var(--text-4);margin:0 4px;">→</span>
              <span>${s.destination}</span>
            </td>
            <td><span class="badge ${statusBadge(s.status)}">${statusLabel(s.status)}</span></td>
            <td>
              <div class="stock-bar-wrap">
                <div class="stock-bar">
                  <div class="stock-bar-fill high" style="width:${pct}%;background:${s.status==='delivered'?'var(--success)':'var(--info)'}"></div>
                </div>
                <span style="font-size:0.75rem;color:var(--text-3);min-width:28px;">${pct}%</span>
              </div>
            </td>
            <td>
              <button class="btn btn-ghost btn-sm">
                <i data-lucide="external-link"></i>
              </button>
            </td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
  </div>

  <!-- Carrier info cards -->
  <div style="margin-top:20px;display:grid;grid-template-columns:repeat(3,1fr);gap:12px;">
    ${[
      { carrier:'FedEx', count: DB.shipments.filter(s=>s.carrier.includes('FedEx')).length, color:'var(--purple)', icon:'package' },
      { carrier:'DHL',   count: DB.shipments.filter(s=>s.carrier.includes('DHL')).length,   color:'var(--warning)', icon:'truck' },
      { carrier:'Correos de México', count: DB.shipments.filter(s=>s.carrier.includes('Correos')).length, color:'var(--info)', icon:'mail' },
    ].map(c => `
      <div class="card" style="padding:14px;">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:10px;">
            <i data-lucide="${c.icon}" style="width:18px;height:18px;color:${c.color};"></i>
            <div>
              <div style="font-weight:600;font-size:0.875rem;">${c.carrier}</div>
              <div style="font-size:0.72rem;color:var(--text-3);">${c.count} envíos</div>
            </div>
          </div>
          <button class="btn btn-ghost btn-sm" onclick="App.showToast('Conectando con ${c.carrier}...','info')">
            Rastrear
          </button>
        </div>
      </div>
    `).join('')}
  </div>
  `;
}

function initShipments() {}

window.setShipFilter = function(status) {
  _shipFilter = status;
  const pc = document.getElementById('pageContent');
  if (!pc) return;
  pc.innerHTML = renderShipments();
  lucide.createIcons();
};

function openShipmentModal(shipId) {
  const s = DB.shipments.find(sh => sh.id === shipId);
  if (!s) return;
  const customer = DB.getCustomer(s.customerId);

  function stepIcon(step) {
    if (step.done || step.active) return 'check';
    return 'circle';
  }

  const body = `
    <!-- Header -->
    <div style="background:var(--bg-elevated);border-radius:var(--r-md);padding:16px;margin-bottom:20px;">
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;text-align:center;">
        <div>
          <div style="font-size:0.7rem;color:var(--text-3);margin-bottom:4px;">Transportista</div>
          <div style="font-weight:600;">${s.carrier}</div>
        </div>
        <div>
          <div style="font-size:0.7rem;color:var(--text-3);margin-bottom:4px;">Guía</div>
          <div style="font-family:monospace;font-size:0.85rem;font-weight:600;color:var(--gold-light);">${s.trackingNum}</div>
        </div>
        <div>
          <div style="font-size:0.7rem;color:var(--text-3);margin-bottom:4px;">Cliente</div>
          <div style="font-weight:600;">${customer?.name || '–'}</div>
        </div>
      </div>
      <div style="margin-top:12px;text-align:center;font-size:0.875rem;color:var(--text-2);">
        <span style="color:var(--text-3);">${s.origin}</span>
        <span style="margin:0 8px;color:var(--gold);">→</span>
        <span style="font-weight:600;">${s.destination}</span>
      </div>
    </div>

    <!-- Tracking timeline -->
    <div style="font-size:0.8rem;font-weight:600;color:var(--text-2);margin-bottom:12px;">Seguimiento del Paquete</div>
    <div class="tracking-timeline">
      ${s.steps.map((step, i) => `
        <div class="track-step ${step.done?'done':''} ${step.active?'active':''}">
          <div class="track-dot">
            <i data-lucide="${step.done ? 'check' : step.active ? 'radio' : 'circle'}" style="width:13px;height:13px;"></i>
          </div>
          <div class="track-body">
            <div class="track-title">${step.label}</div>
            <div class="track-desc">${step.desc}</div>
            ${step.time ? `<div class="track-time">${step.time}</div>` : '<div class="track-time" style="color:var(--text-4);font-style:italic;">Pendiente</div>'}
          </div>
        </div>
      `).join('')}
    </div>

    ${s.status !== 'delivered' ? `
      <div class="divider"></div>
      <div style="background:var(--info-sub);border:1px solid rgba(59,130,246,0.2);border-radius:var(--r-sm);padding:12px;font-size:0.825rem;">
        <strong>🔔 Notificación al cliente:</strong> Se enviará un email automático cuando el paquete sea entregado.
        <div style="margin-top:4px;font-size:0.75rem;color:var(--text-3);">Correo: ${customer?.email || 'sin email'}</div>
      </div>
    ` : `
      <div class="divider"></div>
      <div style="background:var(--success-sub);border:1px solid rgba(34,197,94,0.2);border-radius:var(--r-sm);padding:12px;font-size:0.825rem;display:flex;align-items:center;gap:10px;">
        <i data-lucide="check-circle" style="width:18px;height:18px;color:var(--success);"></i>
        <div><strong>Paquete entregado exitosamente.</strong> Cliente notificado por email.</div>
      </div>
    `}
  `;

  App.openModal(`Seguimiento — ${s.id}`, body, `
    <button class="btn btn-ghost" onclick="App.closeModal()">Cerrar</button>
    ${s.status !== 'delivered' ? `
      <button class="btn btn-secondary" onclick="App.showToast('Abriendo sitio de ${s.carrier}...','info')">
        <i data-lucide="external-link"></i> Rastrear en ${s.carrier}
      </button>
    ` : ''}
  `);
}

function openNewShipmentModal() {
  const paidOrders = DB.orders.filter(o => o.status === 'preparing' || o.status === 'paid');
  const orderOptions = paidOrders.map(o => {
    const c = DB.getCustomer(o.customerId);
    return `<option value="${o.id}">${o.id} — ${c?.name || 'Cliente'}</option>`;
  }).join('');

  const body = `
    <div class="form-group">
      <label class="form-label">Pedido *</label>
      <select id="ns-order" class="form-control">
        <option value="">Seleccionar pedido listo para enviar...</option>
        ${orderOptions || '<option disabled>No hay pedidos listos para enviar</option>'}
      </select>
    </div>
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Transportista *</label>
        <select id="ns-carrier" class="form-control">
          <option value="FedEx">FedEx</option>
          <option value="DHL">DHL</option>
          <option value="Correos de México">Correos de México</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Número de guía</label>
        <div style="display:flex;gap:8px;">
          <input id="ns-tracking" class="form-control" placeholder="Auto-generar o ingresar">
          <button class="btn btn-secondary" style="flex-shrink:0;" onclick="document.getElementById('ns-tracking').value='800'+Math.floor(Math.random()*9000000+1000000)">
            <i data-lucide="refresh-cw"></i>
          </button>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Origen</label>
        <select id="ns-origin" class="form-control">
          ${DB.locations.map(l=>`<option value="${l.name}">${l.name}, ${l.state}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Destino</label>
        <input id="ns-dest" class="form-control" placeholder="Ciudad, Estado">
      </div>
    </div>

    <div style="background:var(--warning-sub);border:1px solid rgba(245,158,11,0.2);border-radius:var(--r-sm);padding:10px 12px;font-size:0.8rem;color:var(--warning);">
      ⚠️ Recuerda verificar el checklist de embalaje antes de generar la guía.
    </div>
  `;

  App.openModal('Nuevo Envío', body, `
    <button class="btn btn-ghost" onclick="App.closeModal()">Cancelar</button>
    <button class="btn btn-primary" onclick="saveNewShipment()">
      <i data-lucide="truck"></i> Generar Guía
    </button>
  `);
}

window.saveNewShipment = function() {
  const orderId  = document.getElementById('ns-order')?.value;
  const carrier  = document.getElementById('ns-carrier')?.value;
  const tracking = document.getElementById('ns-tracking')?.value || `800${Math.floor(Math.random()*9000000+1000000)}`;
  const origin   = document.getElementById('ns-origin')?.value;
  const dest     = document.getElementById('ns-dest')?.value;

  if (!orderId) { App.showToast('Selecciona un pedido', 'warning'); return; }

  // Mark the order as shipped
  const order = DB.orders.find(o => o.id === orderId);
  if (order) {
    order.status = 'shipped';
    order.trackingNum = tracking;
    order.carrier = carrier;
  }

  DB.shipments.unshift({
    id: `SH-${String(DB.shipments.length + 5).padStart(3,'0')}`,
    orderId,
    customerId: order?.customerId || '',
    carrier,
    trackingNum: tracking,
    origin: origin || 'Carmen',
    destination: dest || 'México',
    status: 'transit',
    steps: [
      { label: 'Guía generada',  desc: 'Paquete registrado en sistema', time: new Date().toLocaleString('es-MX', {day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}), done: true, active: false },
      { label: 'Recolección',    desc: `${carrier} recolectará el paquete`, time: null, done: false, active: true },
      { label: 'En tránsito',    desc: `En camino a ${dest || 'destino'}`, time: null, done: false, active: false },
      { label: 'Entregado',      desc: 'Paquete entregado al cliente',   time: null, done: false, active: false },
    ]
  });

  App.showToast(`Guía ${tracking} generada con ${carrier}`, 'success');
  App.closeModal();

  const pc = document.getElementById('pageContent');
  if (pc) { pc.innerHTML = renderShipments(); lucide.createIcons(); }
};

window.renderShipments     = renderShipments;
window.initShipments       = initShipments;
window.openShipmentModal   = openShipmentModal;
window.openNewShipmentModal = openNewShipmentModal;
