/* =========================================================
   URBAN GLORY — Catalog Module
   ========================================================= */

let _catalogFilter = { brand: 'all', category: 'all', search: '' };

function renderCatalog() {
  const f = _catalogFilter;
  // USE STORE STATE
  const products = Store ? Store.getProducts() : DB.products;
  let filtered = products.filter(p => {
    const matchBrand    = f.brand    === 'all' || p.brandId    === f.brand;
    const matchCategory = f.category === 'all' || p.categoryId === f.category;
    const matchSearch   = !f.search  || p.name.toLowerCase().includes(f.search.toLowerCase());
    return matchBrand && matchCategory && matchSearch;
  });

  const colorMap = {
    'Negro':'#111111','Blanco':'#FFFFFF','Navy':'#1B3A6B','Gris':'#6B7280',
    'Oliva':'#556B2F','Turquesa':'#0D9488','Rojo':'#DC2626','Camello':'#C2956C',
    'Khaki':'#B5A07A',
  };

  function productCard(p) {
    const brand = DB.getBrand(p.brandId);
    const cat   = DB.getCategory(p.categoryId);
    const minPrice = Math.min(...p.variants.map(v => v.price));
    
    // USE STORE INVENTORY
    const inventory = Store ? Store.getInventory() : DB.inventory;
    const totalStock = inventory
      .filter(i => p.variants.some(v => v.id === i.variantId))
      .reduce((sum, i) => sum + i.qty, 0);
      
    const uniqueColors = [...new Set(p.variants.map(v => v.color))];

    return `
    <div class="product-card" onclick="openProductModal('${p.id}')">
      <div class="product-img">
        <div class="product-img-placeholder" style="background:${p.imageGradient || ''};">
          ${p.imageUrl ? `<img src="${p.imageUrl}" style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0;">` : ''}
          <i data-lucide="${cat?.id === 'gorra' ? 'hard-hat' : 'shirt'}" style="position:relative;z-index:2;${p.imageUrl?'opacity:0;':''}"></i>
          <span style="position:relative;z-index:2;${p.imageUrl?'opacity:0;':''}">${cat?.name || ''}</span>
        </div>
        <div class="product-badges">
          <span class="brand-tag ${brand?.class || ''}">${brand?.name || ''}</span>
          ${p.dustCover ? '<span class="badge badge-gold" style="font-size:0.6rem;padding:2px 6px;">Cubrepolvos ✓</span>' : ''}
        </div>
      </div>
      <div class="product-info">
        <div class="product-name" title="${p.name}">${p.name}</div>
        <div class="product-meta">
          <span class="product-price">${DB.formatCurrency(minPrice)}</span>
          <span class="product-stock">${totalStock > 0 ? totalStock + ' en stock' : '<span style="color:var(--danger)">Sin stock</span>'}</span>
        </div>
        <div class="product-variants">
          ${uniqueColors.map(c => `<div class="variant-dot" title="${c}" style="background:${colorMap[c]||'#888'};${c==='Blanco'?'border:1.5px solid var(--border-md);':''}"></div>`).join('')}
          ${p.variants.length > uniqueColors.length ? `<span style="font-size:0.68rem;color:var(--text-3);margin-left:4px;">+${p.variants.length} variantes</span>` : ''}
        </div>
      </div>
    </div>
    `;
  }

  return `
  <div class="page-header">
    <div>
      <h1 class="page-title">Catálogo de Productos</h1>
      <p class="page-desc">${products.length} productos · ${products.flatMap(p=>p.variants).length} variantes</p>
    </div>
    <div class="page-actions">
      <button class="btn btn-secondary btn-sm">
        <i data-lucide="download"></i> Exportar
      </button>
      <button class="btn btn-primary" id="btnNewProduct" onclick="openNewProductModal()">
        <i data-lucide="plus"></i> Nuevo Producto
      </button>
    </div>
  </div>

  <div class="filter-bar">
    <div class="filter-search-wrap">
      <i data-lucide="search" class="filter-search-icon"></i>
      <input id="catalogSearch" class="filter-search" placeholder="Buscar por nombre..." value="${f.search}">
    </div>
    <select id="catalogBrandFilter" class="filter-select">
      <option value="all">Todas las marcas</option>
      ${DB.brands.map(b => `<option value="${b.id}" ${f.brand===b.id?'selected':''}>${b.name}</option>`).join('')}
    </select>
    <select id="catalogCatFilter" class="filter-select">
      <option value="all">Todas las categorías</option>
      ${DB.categories.map(c => `<option value="${c.id}" ${f.category===c.id?'selected':''}>${c.name}</option>`).join('')}
    </select>
    <div class="tabs">
      <button class="tab-btn active" id="tabGrid" onclick="switchCatalogView('grid')"><i data-lucide="grid-3x3" style="width:14px;height:14px;"></i></button>
      <button class="tab-btn" id="tabList" onclick="switchCatalogView('list')"><i data-lucide="list" style="width:14px;height:14px;"></i></button>
    </div>
  </div>

  ${filtered.length === 0 ? `
    <div class="empty-state">
      <i data-lucide="shirt"></i>
      <h3>Sin productos</h3>
      <p>No hay productos que coincidan con los filtros.</p>
    </div>
  ` : `
    <div class="product-grid" id="productGrid">
      ${filtered.map(productCard).join('')}
    </div>
  `}
  `;
}

function initCatalog() {
  const searchEl = document.getElementById('catalogSearch');
  const brandEl  = document.getElementById('catalogBrandFilter');
  const catEl    = document.getElementById('catalogCatFilter');

  if (searchEl) searchEl.addEventListener('input', e => {
    _catalogFilter.search = e.target.value;
    refreshCatalogGrid();
  });

  if (brandEl) brandEl.addEventListener('change', e => {
    _catalogFilter.brand = e.target.value;
    refreshCatalogGrid();
  });

  if (catEl) catEl.addEventListener('change', e => {
    _catalogFilter.category = e.target.value;
    refreshCatalogGrid();
  });
}

function refreshCatalogGrid() {
  const pc = document.getElementById('pageContent');
  if (!pc) return;
  pc.innerHTML = renderCatalog();
  lucide.createIcons();
  initCatalog();
}

function switchCatalogView(view) {
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  if (view === 'list') {
    grid.style.gridTemplateColumns = '1fr';
  } else {
    grid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(220px, 1fr))';
  }
  document.getElementById('tabGrid')?.classList.toggle('active', view === 'grid');
  document.getElementById('tabList')?.classList.toggle('active', view === 'list');
}

function openProductModal(productId) {
  const p = Store ? Store.getProducts().find(pr => pr.id === productId) : DB.getProduct(productId);
  if (!p) return;
  const brand = DB.getBrand(p.brandId);
  const cat   = DB.getCategory(p.categoryId);

  const inv = DB.locations.map(loc => {
    const inventory = Store ? Store.getInventory() : DB.inventory;
    const locStock = inventory
      .filter(i => p.variants.some(v => v.id === i.variantId) && i.locationId === loc.id)
      .reduce((sum, i) => sum + i.qty, 0);
    return { loc, stock: locStock };
  });

  const body = `
    <div style="display:flex;gap:16px;align-items:flex-start;margin-bottom:20px;">
      <div style="width:80px;height:80px;border-radius:var(--r-md);background:var(--bg-elevated);display:flex;align-items:center;justify-content:center;color:var(--text-3);flex-shrink:0;">
        <i data-lucide="${cat?.id==='gorra'?'hard-hat':'shirt'}" style="width:32px;height:32px;"></i>
      </div>
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
          <span class="brand-tag ${brand?.class||''}">${brand?.name||''}</span>
          <span class="badge badge-gray">${cat?.name||''}</span>
          ${p.dustCover ? '<span class="badge badge-gold">Cubrepolvos incluido</span>' : ''}
        </div>
        <h3 style="font-size:1.05rem;font-weight:700;margin-bottom:4px;">${p.name}</h3>
        <p style="font-size:0.8rem;color:var(--text-3);">${p.description}</p>
      </div>
    </div>

    <div class="form-grid" style="margin-bottom:16px;">
      <div style="background:var(--bg-elevated);padding:12px;border-radius:var(--r-sm);">
        <div style="font-size:0.7rem;color:var(--text-3);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px;">Colección</div>
        <div style="font-size:0.875rem;font-weight:500;">${p.collection}</div>
      </div>
      <div style="background:var(--bg-elevated);padding:12px;border-radius:var(--r-sm);">
        <div style="font-size:0.7rem;color:var(--text-3);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px;">Composición</div>
        <div style="font-size:0.875rem;font-weight:500;">${p.fabric}</div>
      </div>
    </div>

    <div style="margin-bottom:16px;">
      <div style="font-size:0.8rem;font-weight:600;color:var(--text-2);margin-bottom:8px;">Stock por Ubicación</div>
      <div style="display:flex;gap:8px;">
        ${inv.map(({loc, stock}) => `
          <div style="flex:1;background:var(--bg-elevated);border:1px solid var(--border);border-radius:var(--r-sm);padding:10px;text-align:center;">
            <div style="font-family:'Outfit',sans-serif;font-size:1.2rem;font-weight:700;color:${stock===0?'var(--danger)':stock<5?'var(--warning)':'var(--success)'};">${stock}</div>
            <div style="font-size:0.72rem;color:var(--text-3);margin-top:2px;">${loc.name}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <div>
      <div style="font-size:0.8rem;font-weight:600;color:var(--text-2);margin-bottom:8px;">Variantes (${p.variants.length})</div>
      <div class="table-wrap" style="border-radius:var(--r-sm);">
        <table class="variants-table">
          <thead><tr><th>SKU</th><th>Talla</th><th>Color</th><th>Precio</th></tr></thead>
          <tbody>
            ${p.variants.map(v => `
              <tr>
                <td><span class="sku-tag">${v.sku}</span></td>
                <td>${v.size}</td>
                <td>
                  <div style="display:flex;align-items:center;gap:6px;">
                    <div style="width:12px;height:12px;border-radius:50%;background:${v.colorHex};border:1px solid var(--border-md);"></div>
                    ${v.color}
                  </div>
                </td>
                <td style="color:var(--gold-light);font-weight:600;">${DB.formatCurrency(v.price)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  App.openModal(p.name, body, `
    <button class="btn btn-ghost" onclick="App.closeModal()">Cerrar</button>
    <button class="btn btn-secondary" onclick="App.showToast('Función de edición próximamente','info');App.closeModal()">
      <i data-lucide="edit-2"></i> Editar
    </button>
    <button class="btn btn-danger btn-sm" onclick="App.showToast('Producto eliminado','success');App.closeModal()">
      <i data-lucide="trash-2"></i>
    </button>
  `);
}

function openNewProductModal() {
  const brandOptions = DB.brands.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
  const catOptions   = DB.categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

  const body = `
    <div class="form-grid">
      <div class="form-group form-full">
        <label class="form-label">Nombre del Producto *</label>
        <input id="np-name" class="form-control" placeholder="Ej. Boss Cap Structured">
      </div>
      <div class="form-group">
        <label class="form-label">Marca *</label>
        <select id="np-brand" class="form-control" onchange="updateSKUPreview();updateFormVisuals();">
          <option value="">Seleccionar...</option>${brandOptions}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Categoría *</label>
        <select id="np-category" class="form-control" onchange="updateSKUPreview()">
          <option value="">Seleccionar...</option>${catOptions}
        </select>
      </div>

      <!-- COST & MARGIN CALCULATOR -->
      <div class="form-group">
        <label class="form-label">Costo (MXN) *</label>
        <input id="np-cost" class="form-control" type="number" placeholder="Ej. 800" oninput="calculateMargin()">
      </div>
      <div class="form-group">
        <label class="form-label">Precio base (MXN) *</label>
        <input id="np-price" class="form-control" type="number" placeholder="Ej. 1800" oninput="calculateMargin()">
      </div>
      <div class="form-group form-full">
        <div class="cost-margin-display">
          <div>Margen de ganancia bruto estimado:</div>
          <div id="np-margin" class="margin-badge margin-ok">-- %</div>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Colección</label>
        <input id="np-collection" class="form-control" placeholder="Ej. Boss SS25">
      </div>
      <div class="form-group">
        <label class="form-label">Composición de tela</label>
        <input id="np-fabric" class="form-control" placeholder="Ej. 100% Algodón twill">
      </div>
      
      <!-- IMAGE URL -->
      <div class="form-group form-full">
        <label class="form-label">URL de Imagen (Opcional)</label>
        <input id="np-image" class="form-control" placeholder="https://ejemplo.com/imagen.jpg" oninput="updateFormVisuals()">
        <div style="display:flex;gap:12px;margin-top:12px;">
          <div style="flex:1;">
            <div style="font-size:0.7rem;color:var(--text-3);margin-bottom:6px;">Vista Previa Storefront:</div>
            <div id="np-img-preview" class="img-url-preview">
              <i data-lucide="image" id="np-img-icon"></i>
            </div>
          </div>
          <div style="flex:1;">
            <div style="font-size:0.7rem;color:var(--text-3);margin-bottom:6px;">Brand Gradient:</div>
            <div id="np-gradient-preview" class="brand-gradient-preview" style="background:var(--bg-elevated);"></div>
          </div>
        </div>
      </div>

      <div class="form-group form-full">
        <label class="form-label">Descripción</label>
        <textarea id="np-desc" class="form-control" rows="2" placeholder="Descripción del producto..."></textarea>
      </div>
    </div>

    <div class="toggle-wrap mb-4">
      <div>
        <div class="toggle-label">Cubrepolvos incluido</div>
        <div class="toggle-sub">El producto se envía con cubrepolvos premium</div>
      </div>
      <label class="toggle">
        <input type="checkbox" id="np-dustcover" checked>
        <span class="toggle-slider"></span>
      </label>
    </div>

    <div class="divider"></div>

    <div style="margin-bottom:8px;font-size:0.875rem;font-weight:600;color:var(--text-2);">Variantes</div>
    <div style="display:grid;grid-template-columns:1fr 1fr auto;gap:8px;align-items:end;margin-bottom:8px;">
      <div class="form-group" style="margin:0">
        <label class="form-label">Talla</label>
        <input id="v-size" class="form-control" placeholder="Ej. M, 7 1/4, Ajustable" oninput="updateSKUPreview()">
      </div>
      <div class="form-group" style="margin:0">
        <label class="form-label">Color</label>
        <input id="v-color" class="form-control" placeholder="Ej. Negro" oninput="updateSKUPreview()">
      </div>
      <button class="btn btn-primary" onclick="addVariantRow()">
        <i data-lucide="plus"></i>
      </button>
    </div>
    <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:var(--r-sm);padding:10px;margin-bottom:12px;">
      <div style="font-size:0.7rem;color:var(--text-3);margin-bottom:4px;">SKU Auto-generado:</div>
      <div id="skuPreview" style="font-family:monospace;font-size:0.85rem;color:var(--gold);">UG-___-__-___-___-000</div>
    </div>
    <div id="variantsList" style="display:flex;flex-direction:column;gap:6px;max-height:160px;overflow-y:auto;">
      <!-- variants added here -->
    </div>
  `;

  App.openModal('Nuevo Producto', body, `
    <button class="btn btn-ghost" onclick="App.closeModal()">Cancelar</button>
    <button class="btn btn-primary" onclick="saveNewProduct()">
      <i data-lucide="save"></i> Guardar Producto
    </button>
  `);

  window._newVariants = [];
}

window.calculateMargin = function() {
  const cost = parseFloat(document.getElementById('np-cost')?.value || 0);
  const price = parseFloat(document.getElementById('np-price')?.value || 0);
  const badge = document.getElementById('np-margin');
  if (!badge) return;
  
  if (cost > 0 && price > 0) {
    const margin = ((price - cost) / price) * 100;
    badge.textContent = margin.toFixed(1) + ' %';
    badge.className = 'margin-badge';
    if (margin >= 50) badge.classList.add('margin-good');
    else if (margin >= 30) badge.classList.add('margin-ok');
    else badge.classList.add('margin-bad');
  } else {
    badge.textContent = '-- %';
    badge.className = 'margin-badge margin-ok';
  }
};

window.updateFormVisuals = function() {
  const imgUrl = document.getElementById('np-image')?.value.trim();
  const brandId = document.getElementById('np-brand')?.value;
  
  const preview = document.getElementById('np-img-preview');
  const icon = document.getElementById('np-img-icon');
  if (preview && imgUrl) {
    if (!preview.querySelector('img')) {
      preview.innerHTML = `<img src="${imgUrl}" onerror="this.style.display='none';document.getElementById('np-img-icon').style.display='block'">`;
    } else {
      preview.querySelector('img').src = imgUrl;
      preview.querySelector('img').style.display = 'block';
    }
    if (icon) icon.style.display = 'none';
  } else if (preview) {
    preview.innerHTML = '<i data-lucide="image" id="np-img-icon"></i>';
    lucide.createIcons();
  }

  const gradient = document.getElementById('np-gradient-preview');
  if (gradient && brandId && Store) {
    gradient.style.background = Store.getBrandGradient(brandId);
  }
};

window.updateSKUPreview = function() {
  const brandId = document.getElementById('np-brand')?.value;
  const catId   = document.getElementById('np-category')?.value;
  const size    = document.getElementById('v-size')?.value || '___';
  const color   = document.getElementById('v-color')?.value || '___';
  const el      = document.getElementById('skuPreview');
  if (el && brandId && catId) {
    el.textContent = DB.generateSKU(brandId, catId, size, color);
  }
};

window.addVariantRow = function() {
  const size  = document.getElementById('v-size')?.value.trim();
  const color = document.getElementById('v-color')?.value.trim();
  const brandId = document.getElementById('np-brand')?.value;
  const catId   = document.getElementById('np-category')?.value;
  if (!size || !color) { App.showToast('Ingresa talla y color', 'warning'); return; }

  const sku = DB.generateSKU(brandId || 'UNK', catId || 'gorra', size, color);
  if (!window._newVariants) window._newVariants = [];
  
  // Guardar datos completos
  window._newVariants.push({ 
    id: `v${Date.now()}`,
    sku, 
    size, 
    color, 
    colorHex: '#555',
  });

  const list = document.getElementById('variantsList');
  if (list) {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--bg-surface);border-radius:var(--r-xs);border:1px solid var(--border);font-size:0.8rem;';
    row.innerHTML = `
      <span style="flex:1;">${size} / ${color}</span>
      <span class="sku-tag">${sku}</span>
      <button onclick="this.parentElement.remove()" style="color:var(--danger);cursor:pointer;background:none;border:none;font-size:1rem;">×</button>
    `;
    list.appendChild(row);
  }

  document.getElementById('v-size').value  = '';
  document.getElementById('v-color').value = '';
};

window.saveNewProduct = function() {
  const name = document.getElementById('np-name')?.value.trim();
  const brandId = document.getElementById('np-brand')?.value;
  const categoryId = document.getElementById('np-category')?.value;
  const price = parseFloat(document.getElementById('np-price')?.value || 0);
  const cost = parseFloat(document.getElementById('np-cost')?.value || 0);
  const dustCover = document.getElementById('np-dustcover')?.checked;
  const imageUrl = document.getElementById('np-image')?.value.trim();

  if (!name || !brandId || !categoryId || !price) {
    App.showToast('Completa los campos obligatorios', 'warning');
    return;
  }

  const variants = (window._newVariants || []).map(v => ({
    ...v,
    price: price // Asignar precio base a las variantes
  }));

  if (variants.length === 0) {
    // Si no agregaron, crear una por defecto
    variants.push({
      id: `v${Date.now()}`,
      sku: DB.generateSKU(brandId, categoryId, 'UNI', 'Gral'),
      size: 'UNI',
      color: 'Gral',
      colorHex: '#555',
      price: price
    });
  }

  const newProduct = {
    name,
    brandId,
    categoryId,
    description: document.getElementById('np-desc')?.value.trim(),
    collection: document.getElementById('np-collection')?.value.trim(),
    fabric: document.getElementById('np-fabric')?.value.trim(),
    dustCover,
    cost,
    imageUrl,
    variants
  };

  if (Store) {
    Store.addProduct(newProduct);
  } else {
    DB.products.push({ ...newProduct, id: `p${Date.now()}` });
  }

  App.showToast(`Producto "${name}" guardado exitosamente`, 'success');
  App.closeModal();
  setTimeout(() => App.navigate('catalog'), 300);
};

window.renderCatalog = renderCatalog;
window.initCatalog   = initCatalog;
window.openProductModal   = openProductModal;
window.openNewProductModal = openNewProductModal;
