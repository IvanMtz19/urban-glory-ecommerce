/* =========================================================
   URBAN GLORY — Orders (OMS) Module
   ========================================================= */

const ORDER_STATUSES = [
  { id:'pending',   label:'Pendiente',      cls:'badge-yellow', col:'#F59E0B', icon:'clock' },
  { id:'paid',      label:'Pagado',         cls:'badge-blue',   col:'#3B82F6', icon:'credit-card' },
  { id:'preparing', label:'En Preparación', cls:'badge-purple', col:'#A855F7', icon:'package' },
  { id:'shipped',   label:'Enviado',        cls:'badge-orange', col:'#FB923C', icon:'truck' },
  { id:'delivered', label:'Entregado',      cls:'badge-green',  col:'#22C55E', icon:'check-circle' },
];

function renderOrders() {
  function makeCard(order) {
    const customer = DB.getCustomer(order.customerId);
    const loc      = DB.getLocation(order.locationId);
    const total    = DB.getOrderTotal(order);
    const items    = order.lines.reduce((s, l) => s + l.qty, 0);
    const src      = DB.getSourceLabel(order.source);

    const srcIcon = { instagram:'instagram', ecommerce:'shopping-cart', pos:'store' }[order.source] || 'shopping-bag';
    const srcColor = { instagram:'#E1306C', ecommerce:'var(--info)', pos:'var(--success)' }[order.source];

    return `
    <div class="kanban-card" onclick="openOrderModal('${order.id}')">
      <div class="kc-id">${order.id}</div>
      <div class="kc-name">${customer?.name || 'Cliente desconocido'}</div>
      <div class="kc-items">${items} art. · ${loc?.name || ''}</div>
      <div class="kc-footer">
        <span class="kc-price">${DB.formatCurrency(total)}</span>
        <span class="kc-source" style="display:flex;align-items:center;gap:4px;color:${srcColor};">
          <i data-lucide="${srcIcon}" style="width:11px;height:11px;"></i>${src}
        </span>
      </div>
    </div>
    `;
  }

  const columns = ORDER_STATUSES.map(s => {
    const orders = DB.orders.filter(o => o.status === s.id);
    return `
    <div class="kanban-col">
      <div class="kanban-col-header">
        <div class="kanban-col-title">
          <i data-lucide="${s.icon}" style="width:13px;height:13px;color:${s.col};"></i>
          ${s.label}
        </div>
        <span class="kanban-col-count">${orders.length}</span>
      </div>
      <div class="kanban-cards">
        ${orders.length === 0
          ? `<div style="text-align:center;padding:20px;color:var(--text-4);font-size:0.75rem;">Sin pedidos</div>`
          : orders.map(makeCard).join('')
        }
      </div>
    </div>
    `;
  });

  const totalRevenue = DB.orders
    .filter(o => o.status !== 'pending')
    .reduce((s, o) => s + DB.getOrderTotal(o), 0);

  return `
  <div class="page-header">
    <div>
      <h1 class="page-title">Gestión de Pedidos</h1>
      <p class="page-desc">${DB.orders.length} pedidos · ${DB.formatCurrency(totalRevenue)} cobrado</p>
    </div>
    <div class="page-actions">
      <button class="btn btn-secondary btn-sm">
        <i data-lucide="filter"></i> Filtrar
      </button>
      <button class="btn btn-primary" onclick="openNewOrderModal()">
        <i data-lucide="plus"></i> Nuevo Pedido
      </button>
    </div>
  </div>

  <div class="kanban-wrapper">
    <div class="kanban" id="kanbanBoard">
      ${columns.join('')}
    </div>
  </div>
  `;
}

function initOrders() {
  // Nothing to init for static kanban
}

function openOrderModal(orderId) {
  const order    = DB.orders.find(o => o.id === orderId);
  if (!order) return;
  const customer = DB.getCustomer(order.customerId);
  const loc      = DB.getLocation(order.locationId);
  const total    = DB.getOrderTotal(order);
  const status   = ORDER_STATUSES.find(s => s.id === order.status);

  const lineItems = order.lines.map(line => {
    const v = DB.getVariant(line.variantId);
    const p = DB.getVariantProduct(line.variantId);
    return { v, p, line };
  });

  const body = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;padding-bottom:16px;border-bottom:1px solid var(--border);">
      <div>
        <div style="font-size:0.7rem;color:var(--text-3);margin-bottom:4px;">ID Pedido</div>
        <div style="font-family:monospace;font-size:0.95rem;font-weight:700;color:var(--gold-light);">${order.id}</div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <span class="badge ${status?.cls||'badge-gray'}">${status?.label||order.status}</span>
        <span class="badge badge-gray">${DB.getSourceLabel(order.source)}</span>
      </div>
    </div>

    <!-- Customer & location info -->
    <div class="form-grid" style="margin-bottom:16px;">
      <div style="background:var(--bg-elevated);padding:12px;border-radius:var(--r-sm);">
        <div style="font-size:0.7rem;color:var(--text-3);margin-bottom:4px;">Cliente</div>
        <div style="font-size:0.875rem;font-weight:600;">${customer?.name || 'Desconocido'}</div>
        <div style="font-size:0.75rem;color:var(--text-3);">${customer?.phone||''}</div>
      </div>
      <div style="background:var(--bg-elevated);padding:12px;border-radius:var(--r-sm);">
        <div style="font-size:0.7rem;color:var(--text-3);margin-bottom:4px;">Ubicación · Fecha</div>
        <div style="font-size:0.875rem;font-weight:600;">${loc?.name || ''}</div>
        <div style="font-size:0.75rem;color:var(--text-3);">${DB.formatDateTime(order.date)}</div>
      </div>
    </div>

    <!-- Products -->
    <div style="margin-bottom:16px;">
      <div style="font-size:0.8rem;font-weight:600;color:var(--text-2);margin-bottom:8px;">Artículos</div>
      ${lineItems.map(({v, p, line}) => `
        <div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border);">
          <div style="width:36px;height:36px;background:var(--bg-elevated);border-radius:var(--r-sm);display:flex;align-items:center;justify-content:center;color:var(--text-3);">
            <i data-lucide="${p?.categoryId==='gorra'?'hard-hat':'shirt'}" style="width:16px;height:16px;"></i>
          </div>
          <div style="flex:1;">
            <div style="font-size:0.85rem;font-weight:600;">${p?.name || 'Producto'}</div>
            <div style="font-size:0.75rem;color:var(--text-3);">${v?.size || ''} / ${v?.color || ''}</div>
            <div style="font-size:0.68rem;color:var(--text-4);font-family:monospace;">${v?.sku || ''}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:0.8rem;color:var(--text-3);">×${line.qty}</div>
            <div style="font-size:0.875rem;font-weight:600;color:var(--gold-light);">${DB.formatCurrency(line.price * line.qty)}</div>
          </div>
        </div>
      `).join('')}
      <div style="display:flex;justify-content:flex-end;padding-top:8px;">
        <div style="font-family:'Outfit',sans-serif;font-size:1.1rem;font-weight:700;color:var(--gold-light);">
          Total: ${DB.formatCurrency(total)}
        </div>
      </div>
    </div>

    ${order.notes ? `
      <div style="background:var(--info-sub);border:1px solid rgba(59,130,246,0.2);border-radius:var(--r-sm);padding:10px 12px;margin-bottom:16px;font-size:0.8rem;color:var(--text-2);">
        <strong>Notas:</strong> ${order.notes}
      </div>
    ` : ''}

    ${order.status === 'preparing' || order.status === 'paid' ? `
      <div style="margin-bottom:16px;">
        <div style="font-size:0.8rem;font-weight:600;color:var(--text-2);margin-bottom:8px;">
          ✅ Checklist de Embalaje Premium
        </div>
        <div class="checklist">
          <div class="check-item ${order.dustCoverCheck?'checked':''}" id="checkDustCover" onclick="toggleCheck('${order.id}','dustCoverCheck')">
            <div class="check-box">
              ${order.dustCoverCheck ? '<i data-lucide="check" style="width:10px;height:10px;"></i>' : ''}
            </div>
            <span class="check-text">Cubrepolvos premium incluido</span>
          </div>
          <div class="check-item ${order.packagingCheck?'checked':''}" id="checkPackaging" onclick="toggleCheck('${order.id}','packagingCheck')">
            <div class="check-box">
              ${order.packagingCheck ? '<i data-lucide="check" style="width:10px;height:10px;"></i>' : ''}
            </div>
            <span class="check-text">Empaque premium (caja/bolsa Urban Glory)</span>
          </div>
        </div>
      </div>
    ` : ''}

    ${order.trackingNum ? `
      <div style="background:var(--success-sub);border:1px solid rgba(34,197,94,0.2);border-radius:var(--r-sm);padding:12px;display:flex;align-items:center;gap:10px;">
        <i data-lucide="truck" style="width:16px;height:16px;color:var(--success);"></i>
        <div>
          <div style="font-size:0.8rem;font-weight:600;">Número de guía: <span style="font-family:monospace;">${order.trackingNum}</span></div>
          <div style="font-size:0.75rem;color:var(--text-3);">Transportista: ${order.carrier}</div>
        </div>
      </div>
    ` : ''}

    <!-- Status advancement -->
    ${order.status !== 'delivered' ? `
      <div class="divider"></div>
      <div style="font-size:0.8rem;font-weight:600;color:var(--text-2);margin-bottom:8px;">Avanzar Estado</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${ORDER_STATUSES.filter(s => s.id !== order.status).map(s => `
          <button class="btn btn-secondary btn-sm" onclick="advanceOrder('${order.id}','${s.id}')">
            <i data-lucide="${s.icon}" style="width:12px;height:12px;"></i> → ${s.label}
          </button>
        `).join('')}
      </div>
    ` : ''}
  `;

  App.openModal(`Pedido ${order.id}`, body, `
    <button class="btn btn-ghost" onclick="App.closeModal()">Cerrar</button>
    ${order.status === 'paid' || order.status === 'pending' ? `
      <button class="btn btn-primary" onclick="openPaymentModal('${order.id}')">
        <i data-lucide="credit-card"></i> Pago vía MercadoPago
      </button>
    ` : ''}
  `);
}

window.toggleCheck = function(orderId, field) {
  const order = DB.orders.find(o => o.id === orderId);
  if (!order) return;
  order[field] = !order[field];

  const el = document.getElementById(field === 'dustCoverCheck' ? 'checkDustCover' : 'checkPackaging');
  if (el) {
    el.classList.toggle('checked', order[field]);
    const box = el.querySelector('.check-box');
    if (box) {
      box.innerHTML = order[field] ? '<i data-lucide="check" style="width:10px;height:10px;"></i>' : '';
    }
    lucide.createIcons();
  }

  App.showToast(order[field] ? 'Elemento marcado ✓' : 'Elemento desmarcado', 'info');
};

window.advanceOrder = function(orderId, newStatus) {
  const order = DB.orders.find(o => o.id === orderId);
  if (!order) return;
  order.status = newStatus;
  const st = ORDER_STATUSES.find(s => s.id === newStatus);
  App.showToast(`Pedido ${orderId} → ${st?.label || newStatus}`, 'success');
  App.closeModal();
  App.navigate('orders');
};

function openNewOrderModal() {
  const customerOptions = DB.customers.map(c =>
    `<option value="${c.id}">${c.name} (${DB.getSourceLabel(c.source)})</option>`
  ).join('');

  const locationOptions = DB.locations.map(l =>
    `<option value="${l.id}">${l.name}</option>`
  ).join('');

  const variantOptions = DB.products.flatMap(p =>
    p.variants.map(v => `<option value="${v.id}" data-price="${v.price}">${p.name} — ${v.size}/${v.color} — ${DB.formatCurrency(v.price)}</option>`)
  ).join('');

  const body = `
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Cliente *</label>
        <select id="no-customer" class="form-control">
          <option value="">Seleccionar cliente...</option>
          ${customerOptions}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Canal de venta</label>
        <select id="no-source" class="form-control">
          <option value="instagram">Instagram DM</option>
          <option value="ecommerce">E-commerce</option>
          <option value="pos">Presencial</option>
        </select>
      </div>
      <div class="form-group form-full">
        <label class="form-label">Ubicación</label>
        <select id="no-location" class="form-control">
          ${locationOptions}
        </select>
      </div>
    </div>

    <div class="divider"></div>

    <div style="font-size:0.8rem;font-weight:600;color:var(--text-2);margin-bottom:8px;">Artículos del Pedido</div>
    <div style="display:grid;grid-template-columns:1fr auto auto;gap:8px;align-items:end;margin-bottom:8px;">
      <div class="form-group" style="margin:0">
        <label class="form-label">Variante</label>
        <select id="no-variant" class="form-control">
          <option value="">Seleccionar...</option>
          ${variantOptions}
        </select>
      </div>
      <div class="form-group" style="margin:0;width:70px;">
        <label class="form-label">Cant.</label>
        <input id="no-qty" class="form-control" type="number" value="1" min="1">
      </div>
      <button class="btn btn-primary" onclick="addOrderLine()">
        <i data-lucide="plus"></i>
      </button>
    </div>

    <div id="orderLinesList" style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px;max-height:150px;overflow-y:auto;"></div>

    <div style="background:var(--bg-elevated);border-radius:var(--r-sm);padding:12px;">
      <div style="display:flex;justify-content:space-between;font-size:0.825rem;">
        <span style="color:var(--text-3);">Total del Pedido</span>
        <span id="orderTotal" style="font-weight:700;color:var(--gold-light);">$ 0</span>
      </div>
    </div>

    <div class="form-group mt-3">
      <label class="form-label">Notas / DM de Instagram</label>
      <textarea id="no-notes" class="form-control" rows="2" placeholder="Pega el mensaje del DM o agrega instrucciones..."></textarea>
    </div>
  `;

  App.openModal('Nuevo Pedido', body, `
    <button class="btn btn-ghost" onclick="App.closeModal()">Cancelar</button>
    <button class="btn btn-primary" onclick="saveNewOrder()">
      <i data-lucide="shopping-bag"></i> Crear Pedido
    </button>
  `);

  window._orderLines = [];
}

let _orderLines = [];

window.addOrderLine = function() {
  const variantEl = document.getElementById('no-variant');
  const qtyEl     = document.getElementById('no-qty');
  if (!variantEl?.value) { App.showToast('Selecciona una variante', 'warning'); return; }

  const qty     = parseInt(qtyEl?.value || 1);
  const varId   = variantEl.value;
  const price   = parseFloat(variantEl.selectedOptions[0]?.dataset.price || 0);
  const text    = variantEl.selectedOptions[0]?.text || '';

  _orderLines.push({ variantId: varId, qty, price });

  const list = document.getElementById('orderLinesList');
  if (list) {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--bg-surface);border-radius:var(--r-xs);font-size:0.8rem;';
    row.innerHTML = `
      <span style="flex:1;">${text}</span>
      <span>×${qty}</span>
      <span style="color:var(--gold-light);font-weight:600;">${DB.formatCurrency(price*qty)}</span>
      <button onclick="this.parentElement.remove();_orderLines.pop();updateOrderTotal();" style="color:var(--danger);cursor:pointer;background:none;border:none;font-size:1rem;">×</button>
    `;
    list.appendChild(row);
  }

  updateOrderTotal();
  variantEl.value = '';
};

window.updateOrderTotal = function() {
  const total = _orderLines.reduce((s, l) => s + l.price * l.qty, 0);
  const el = document.getElementById('orderTotal');
  if (el) el.textContent = DB.formatCurrency(total);
};

window.saveNewOrder = function() {
  const customerId = document.getElementById('no-customer')?.value;
  const source     = document.getElementById('no-source')?.value || 'instagram';
  const locationId = document.getElementById('no-location')?.value || 'carmen';
  const notes      = document.getElementById('no-notes')?.value || '';

  if (!customerId) { App.showToast('Selecciona un cliente', 'warning'); return; }
  if (_orderLines.length === 0) { App.showToast('Agrega al menos un artículo', 'warning'); return; }

  const newOrder = DB.addOrder({ customerId, source, locationId, status: 'pending', lines: [..._orderLines], notes });
  App.showToast(`Pedido ${newOrder.id} creado exitosamente`, 'success');
  App.closeModal();
  _orderLines = [];
  App.navigate('orders');
};

function openPaymentModal(orderId) {
  const order = DB.orders.find(o => o.id === orderId);
  if (!order) return;
  const total = DB.getOrderTotal(order);

  App.closeModal();
  setTimeout(() => {
    const body = `
      <div class="mp-modal">
        <div class="mp-logo">mercado<strong>pago</strong> 💙</div>
        <div style="font-size:0.8rem;color:var(--text-3);margin-bottom:8px;">Monto a cobrar</div>
        <div class="mp-amount">${DB.formatCurrency(total)}</div>
        <div style="font-size:0.75rem;color:var(--text-3);margin-bottom:24px;">Pedido: ${orderId}</div>

        <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:24px;">
          <button class="btn btn-primary w-full" style="background:#009EE3;border-color:#009EE3;justify-content:center;" onclick="simulatePayment('${orderId}')">
            <i data-lucide="credit-card"></i> Tarjeta de débito / crédito
          </button>
          <button class="btn btn-secondary w-full" style="justify-content:center;" onclick="simulatePayment('${orderId}')">
            <i data-lucide="smartphone"></i> Transferencia / OXXO
          </button>
          <button class="btn btn-ghost w-full" style="justify-content:center;" onclick="simulatePayment('${orderId}')">
            <i data-lucide="link"></i> Copiar enlace de pago
          </button>
        </div>

        <div style="background:var(--warning-sub);border-radius:var(--r-sm);padding:8px 12px;font-size:0.72rem;color:var(--warning);text-align:center;">
          ⚠️ Modo demostración — integración simulada
        </div>
      </div>
    `;

    App.openModal('Cobro MercadoPago', body, `
      <button class="btn btn-ghost" onclick="App.closeModal()">Cancelar</button>
    `);
  }, 250);
}

window.simulatePayment = function(orderId) {
  const order = DB.orders.find(o => o.id === orderId);
  if (order) order.status = 'paid';
  App.showToast('Pago recibido exitosamente ✅', 'success');
  App.closeModal();
  App.navigate('orders');
};

window.renderOrders     = renderOrders;
window.initOrders       = initOrders;
window.openOrderModal   = openOrderModal;
window.openNewOrderModal = openNewOrderModal;
window.openPaymentModal = openPaymentModal;
