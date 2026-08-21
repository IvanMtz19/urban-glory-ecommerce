/* =========================================================
   URBAN GLORY — Customers (CRM) Module
   ========================================================= */

let _custFilter = { search: '', source: 'all', location: 'all' };

function renderCustomers() {
  const f = _custFilter;
  
  // USE STORE STATE
  const customers = Store ? Store.getCustomers() : DB.customers;

  let filtered = customers.filter(c => {
    const matchSearch   = !f.search || c.name.toLowerCase().includes(f.search.toLowerCase()) || c.email.toLowerCase().includes(f.search.toLowerCase());
    const matchSource   = f.source === 'all' || c.source === f.source;
    const matchLocation = f.location === 'all' || c.locationId === f.location;
    return matchSearch && matchSource && matchLocation;
  });

  const totalCustomers   = customers.length;
  const instagramClients = customers.filter(c => c.source === 'instagram').length;
  const avgPoints        = totalCustomers > 0 ? Math.round(customers.reduce((s, c) => s + c.points, 0) / totalCustomers) : 0;

  function sourceIcon(src) {
    const map = { instagram: 'instagram', ecommerce: 'shopping-cart', pos: 'store' };
    return map[src] || 'user';
  }
  function sourceBadge(src) {
    const map = { instagram: 'badge-purple', ecommerce: 'badge-blue', pos: 'badge-green' };
    return map[src] || 'badge-gray';
  }

  return `
  <div class="page-header">
    <div>
      <h1 class="page-title">Gestión de Clientes</h1>
      <p class="page-desc">${totalCustomers} clientes · ${instagramClients} via Instagram · ${avgPoints} pts. promedio</p>
    </div>
    <div class="page-actions">
      <button class="btn btn-secondary btn-sm">
        <i data-lucide="download"></i> Exportar
      </button>
      <button class="btn btn-primary" onclick="openNewCustomerModal()">
        <i data-lucide="user-plus"></i> Nuevo Cliente
      </button>
    </div>
  </div>

  <!-- Stats -->
  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:24px;">
    <div class="kpi-card gold" style="padding:14px;">
      <div style="display:flex;align-items:center;gap:10px;">
        <div class="kpi-icon gold" style="width:30px;height:30px;border-radius:6px;"><i data-lucide="users"></i></div>
        <div>
          <div style="font-family:'Outfit',sans-serif;font-size:1.3rem;font-weight:700;">${totalCustomers}</div>
          <div class="kpi-label" style="margin-bottom:0;">Total Clientes</div>
        </div>
      </div>
    </div>
    <div class="kpi-card purple" style="padding:14px;">
      <div style="display:flex;align-items:center;gap:10px;">
        <div class="kpi-icon purple" style="width:30px;height:30px;border-radius:6px;"><i data-lucide="instagram"></i></div>
        <div>
          <div style="font-family:'Outfit',sans-serif;font-size:1.3rem;font-weight:700;">${instagramClients}</div>
          <div class="kpi-label" style="margin-bottom:0;">Via Instagram</div>
        </div>
      </div>
    </div>
    <div class="kpi-card green" style="padding:14px;">
      <div style="display:flex;align-items:center;gap:10px;">
        <div class="kpi-icon green" style="width:30px;height:30px;border-radius:6px;"><i data-lucide="star"></i></div>
        <div>
          <div style="font-family:'Outfit',sans-serif;font-size:1.3rem;font-weight:700;">${avgPoints}</div>
          <div class="kpi-label" style="margin-bottom:0;">Puntos Promedio</div>
        </div>
      </div>
    </div>
    <div class="kpi-card blue" style="padding:14px;">
      <div style="display:flex;align-items:center;gap:10px;">
        <div class="kpi-icon blue" style="width:30px;height:30px;border-radius:6px;"><i data-lucide="repeat"></i></div>
        <div>
          <div style="font-family:'Outfit',sans-serif;font-size:1.3rem;font-weight:700;">68%</div>
          <div class="kpi-label" style="margin-bottom:0;">Clientes Recurrentes</div>
        </div>
      </div>
    </div>
  </div>

  <div class="filter-bar">
    <div class="filter-search-wrap">
      <i data-lucide="search" class="filter-search-icon"></i>
      <input id="custSearch" class="filter-search" placeholder="Buscar por nombre o email..." value="${f.search}">
    </div>
    <select id="custSourceFilter" class="filter-select">
      <option value="all" ${f.source==='all'?'selected':''}>Todos los canales</option>
      <option value="instagram" ${f.source==='instagram'?'selected':''}>Instagram</option>
      <option value="ecommerce" ${f.source==='ecommerce'?'selected':''}>E-commerce</option>
      <option value="pos" ${f.source==='pos'?'selected':''}>Presencial</option>
    </select>
    <select id="custLocFilter" class="filter-select">
      <option value="all" ${f.location==='all'?'selected':''}>Todas las ubicaciones</option>
      ${DB.locations.map(l => `<option value="${l.id}" ${f.location===l.id?'selected':''}>${l.name}</option>`).join('')}
    </select>
  </div>

  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Cliente</th>
          <th>Contacto</th>
          <th>Ubicación</th>
          <th>Canal</th>
          <th>Pedidos</th>
          <th>Total Gastado</th>
          <th>Puntos 🌟</th>
          <th>Miembro Desde</th>
        </tr>
      </thead>
      <tbody>
        ${filtered.length === 0 ? `
          <tr><td colspan="8" style="text-align:center;padding:32px;color:var(--text-3);">No hay clientes que coincidan.</td></tr>
        ` : filtered.map(c => {
          const orders = DB.getCustomerOrders(c.id);
          const total  = DB.getCustomerTotal(c.id);
          const loc    = DB.getLocation(c.locationId);
          return `
          <tr onclick="openCustomerModal('${c.id}')">
            <td>
              <div style="display:flex;align-items:center;gap:10px;">
                <div style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,var(--gold-dark),var(--gold));display:flex;align-items:center;justify-content:center;font-size:0.75rem;font-weight:700;color:#09090B;flex-shrink:0;">
                  ${c.name.split(' ').map(n=>n[0]).slice(0,2).join('')}
                </div>
                <div>
                  <div class="td-main">${c.name}</div>
                </div>
              </div>
            </td>
            <td>
              <div style="font-size:0.8rem;">${c.email}</div>
              <div style="font-size:0.75rem;color:var(--text-3);">${c.phone}</div>
            </td>
            <td><span class="badge badge-gray">${loc?.name||''}</span></td>
            <td>
              <span class="badge ${sourceBadge(c.source)}">
                <i data-lucide="${sourceIcon(c.source)}" style="width:10px;height:10px;"></i>
                ${DB.getSourceLabel(c.source)}
              </span>
            </td>
            <td style="text-align:center;font-weight:600;">${orders.length}</td>
            <td style="color:var(--gold-light);font-weight:600;">${DB.formatCurrency(total)}</td>
            <td>
              <div style="display:flex;align-items:center;gap:6px;">
                <span style="font-weight:700;">${c.points}</span>
                ${c.points >= 1000 ? '<span class="badge badge-gold" style="font-size:0.6rem;">VIP</span>' :
                  c.points >= 500  ? '<span class="badge badge-blue" style="font-size:0.6rem;">Gold</span>' :
                  c.points >= 200  ? '<span class="badge badge-gray" style="font-size:0.6rem;">Silver</span>' :
                  '<span style="font-size:0.68rem;color:var(--text-3);">Bronze</span>'}
              </div>
            </td>
            <td style="font-size:0.8rem;color:var(--text-3);">${new Date(c.joined).toLocaleDateString('es-MX',{day:'2-digit',month:'short',year:'numeric'})}</td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
  </div>
  `;
}

function initCustomers() {
  document.getElementById('custSearch')?.addEventListener('input', e => {
    _custFilter.search = e.target.value;
    refreshCustomers();
  });
  document.getElementById('custSourceFilter')?.addEventListener('change', e => {
    _custFilter.source = e.target.value;
    refreshCustomers();
  });
  document.getElementById('custLocFilter')?.addEventListener('change', e => {
    _custFilter.location = e.target.value;
    refreshCustomers();
  });
}

function refreshCustomers() {
  const pc = document.getElementById('pageContent');
  if (!pc) return;
  pc.innerHTML = renderCustomers();
  lucide.createIcons();
  initCustomers();
}

function openCustomerModal(customerId) {
  const c = DB.getCustomer(customerId);
  if (!c) return;
  const orders = DB.getCustomerOrders(customerId);
  const total  = DB.getCustomerTotal(customerId);
  const loc    = DB.getLocation(c.locationId);

  const tier = c.points >= 1000 ? { label:'VIP', cls:'badge-gold' } :
               c.points >= 500  ? { label:'Gold', cls:'badge-blue' } :
               c.points >= 200  ? { label:'Silver', cls:'badge-gray' } :
               { label:'Bronze', cls:'badge-gray' };

  const interactions = [
    { text: 'Consultó disponibilidad de Boss Cap vía Instagram DM', time: 'Hace 2 días' },
    { text: 'Preguntó por nuevas llegadas de Off-White', time: 'Hace 5 días' },
    { text: `Realizó pedido #${orders[0]?.id || 'N/A'}`, time: DB.formatDate(orders[0]?.date || new Date().toISOString()) },
  ];

  const body = `
    <div class="profile-header">
      <div class="profile-avatar">
        ${c.name.split(' ').map(n=>n[0]).slice(0,2).join('')}
      </div>
      <div style="flex:1;">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
          <div class="profile-name">${c.name}</div>
          <span class="badge ${tier.cls}">${tier.label}</span>
        </div>
        <div style="font-size:0.8rem;color:var(--text-3);">${c.email} · ${c.phone}</div>
        <div style="font-size:0.75rem;color:var(--text-3);margin-top:2px;">${c.address}</div>
      </div>
    </div>

    <div class="profile-stat-grid">
      <div class="profile-stat">
        <div class="profile-stat-val">${orders.length}</div>
        <div class="profile-stat-lbl">Pedidos</div>
      </div>
      <div class="profile-stat">
        <div class="profile-stat-val" style="color:var(--gold-light);">${DB.formatCurrency(total)}</div>
        <div class="profile-stat-lbl">Total Gastado</div>
      </div>
      <div class="profile-stat">
        <div class="profile-stat-val" style="color:var(--success);">${c.points}</div>
        <div class="profile-stat-lbl">Puntos 🌟</div>
      </div>
    </div>

    <div style="margin-bottom:16px;">
      <div style="font-size:0.8rem;font-weight:600;color:var(--text-2);margin-bottom:8px;">Historial de Pedidos</div>
      ${orders.length === 0 ? `<div style="color:var(--text-3);font-size:0.8rem;">Sin pedidos registrados.</div>` :
        orders.slice(0, 4).map(o => {
          const st = o.status;
          const stDef = { pending:'badge-yellow', paid:'badge-blue', preparing:'badge-purple', shipped:'badge-orange', delivered:'badge-green' };
          return `
          <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border);">
            <div style="flex:1;">
              <div style="font-size:0.8rem;font-weight:600;">${o.id}</div>
              <div style="font-size:0.72rem;color:var(--text-3);">${DB.formatDate(o.date)}</div>
            </div>
            <span class="badge ${stDef[st]||'badge-gray'}">${DB.getStatusLabel(st)}</span>
            <span style="font-size:0.875rem;font-weight:700;color:var(--gold-light);">${DB.formatCurrency(DB.getOrderTotal(o))}</span>
          </div>`;
        }).join('')
      }
    </div>

    <div style="margin-bottom:16px;">
      <div style="font-size:0.8rem;font-weight:600;color:var(--text-2);margin-bottom:8px;">Últimas Interacciones (Instagram)</div>
      ${interactions.map(i => `
        <div style="display:flex;gap:10px;padding:8px 0;border-bottom:1px solid var(--border);">
          <i data-lucide="message-circle" style="width:14px;height:14px;color:var(--purple);flex-shrink:0;margin-top:2px;"></i>
          <div>
            <div style="font-size:0.8rem;">${i.text}</div>
            <div style="font-size:0.7rem;color:var(--text-3);">${i.time}</div>
          </div>
        </div>
      `).join('')}
    </div>

    <div>
      <div style="font-size:0.8rem;font-weight:600;color:var(--text-2);margin-bottom:8px;">Puntos de Fidelización</div>
      <div style="background:var(--bg-elevated);border-radius:var(--r-sm);padding:14px;">
        <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
          <span style="font-size:0.8rem;color:var(--text-3);">Puntos acumulados</span>
          <span style="font-weight:700;color:var(--success);">${c.points} pts</span>
        </div>
        <div style="background:var(--bg-surface);height:6px;border-radius:999px;overflow:hidden;margin-bottom:8px;">
          <div style="height:100%;width:${Math.min(100,Math.round(c.points/1000*100))}%;background:linear-gradient(90deg,var(--gold-dark),var(--gold));border-radius:999px;"></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:0.7rem;color:var(--text-3);">
          <span>0</span>
          <span>Bronze: 0</span>
          <span>Silver: 200</span>
          <span>Gold: 500</span>
          <span>VIP: 1000</span>
        </div>
      </div>
    </div>
  `;

  App.openModal(c.name, body, `
    <button class="btn btn-ghost" onclick="App.closeModal()">Cerrar</button>
    <button class="btn btn-secondary" onclick="App.showToast('Abriendo chat de Instagram...','info')">
      <i data-lucide="instagram"></i> Contactar
    </button>
    <button class="btn btn-primary" onclick="App.closeModal();App.navigate('orders');setTimeout(openNewOrderModal,400);">
      <i data-lucide="plus"></i> Nuevo Pedido
    </button>
  `);
}

function openNewCustomerModal() {
  const locationOptions = DB.locations.map(l =>
    `<option value="${l.id}">${l.name}</option>`
  ).join('');

  const body = `
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Nombre completo *</label>
        <input id="nc-name" class="form-control" placeholder="Ej. María García">
      </div>
      <div class="form-group">
        <label class="form-label">Teléfono *</label>
        <input id="nc-phone" class="form-control" placeholder="+52 999 000 0000">
      </div>
      <div class="form-group form-full">
        <label class="form-label">Email</label>
        <input id="nc-email" class="form-control" type="email" placeholder="correo@ejemplo.com">
      </div>
      <div class="form-group form-full">
        <label class="form-label">Usuario de Instagram (Opcional)</label>
        <input id="nc-instagram" class="form-control" placeholder="Ej. @cliente">
      </div>
      <div class="form-group">
        <label class="form-label">Ubicación</label>
        <select id="nc-location" class="form-control">${locationOptions}</select>
      </div>
      <div class="form-group">
        <label class="form-label">Canal de origen</label>
        <select id="nc-source" class="form-control">
          <option value="instagram">Instagram</option>
          <option value="ecommerce">E-commerce</option>
          <option value="pos">Presencial</option>
        </select>
      </div>
      <div class="form-group form-full">
        <label class="form-label">Dirección de envío</label>
        <input id="nc-address" class="form-control" placeholder="Calle, Colonia, Ciudad, Estado">
      </div>
    </div>
  `;

  App.openModal('Nuevo Cliente', body, `
    <button class="btn btn-ghost" onclick="App.closeModal()">Cancelar</button>
    <button class="btn btn-primary" onclick="saveNewCustomer()">
      <i data-lucide="user-plus"></i> Guardar Cliente
    </button>
  `);
}

window.saveNewCustomer = function() {
  const name = document.getElementById('nc-name')?.value.trim();
  if (!name) { App.showToast('El nombre es requerido', 'warning'); return; }

  const newCustomer = {
    name,
    email:           document.getElementById('nc-email')?.value || '',
    phone:           document.getElementById('nc-phone')?.value || '',
    instagramHandle: document.getElementById('nc-instagram')?.value || '',
    locationId:      document.getElementById('nc-location')?.value || 'carmen',
    source:          document.getElementById('nc-source')?.value || 'instagram',
    address:         document.getElementById('nc-address')?.value || '',
  };

  if (Store) {
    Store.addCustomer(newCustomer);
  } else {
    DB.customers.push({
      ...newCustomer,
      id: `c${Date.now()}`,
      points: 0,
      joined: new Date().toISOString(),
    });
  }

  App.showToast(`Cliente "${name}" registrado exitosamente`, 'success');
  App.closeModal();
  refreshCustomers();
};

window.renderCustomers     = renderCustomers;
window.initCustomers       = initCustomers;
window.openCustomerModal   = openCustomerModal;
window.openNewCustomerModal = openNewCustomerModal;
