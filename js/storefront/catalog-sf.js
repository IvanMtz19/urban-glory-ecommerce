/* =========================================================
   URBAN GLORY — Storefront: Catalog Page
   ========================================================= */

let _sfCatFilter = { brands: new Set(), category: '', priceMin: 0, priceMax: 99999, sort: 'new', search: '' };

function renderCatalogSF(categoryFilter) {
  if (categoryFilter) _sfCatFilter.category = categoryFilter;

  const products = Store.getProducts().filter(p => p.visible !== false);
  const brands   = [...new Set(products.map(p => p.brandId))];

  const colorMap = {
    'Negro':'#0d0d0d','Blanco':'#F5F5F7','Navy':'#1B3A6B','Gris':'#6B7280',
    'Oliva':'#556B2F','Turquesa':'#0D9488','Rojo':'#DC2626','Camello':'#C2956C','Khaki':'#B5A07A',
  };

  // Apply filters
  let filtered = products.filter(p => {
    const minPrice = Math.min(...p.variants.map(v => v.price));
    const matchBrand   = _sfCatFilter.brands.size === 0 || _sfCatFilter.brands.has(p.brandId);
    const matchCat     = !_sfCatFilter.category || p.categoryId === _sfCatFilter.category;
    const matchPrice   = minPrice >= _sfCatFilter.priceMin && minPrice <= _sfCatFilter.priceMax;
    const matchSearch  = !_sfCatFilter.search || p.name.toLowerCase().includes(_sfCatFilter.search.toLowerCase());
    return matchBrand && matchCat && matchPrice && matchSearch;
  });

  // Sort
  switch (_sfCatFilter.sort) {
    case 'price-asc':  filtered.sort((a,b) => Math.min(...a.variants.map(v=>v.price)) - Math.min(...b.variants.map(v=>v.price))); break;
    case 'price-desc': filtered.sort((a,b) => Math.min(...b.variants.map(v=>v.price)) - Math.min(...a.variants.map(v=>v.price))); break;
    case 'name':       filtered.sort((a,b) => a.name.localeCompare(b.name)); break;
    default: break; // 'new' = insertion order
  }

  const pageTitle = _sfCatFilter.category === 'gorra' ? 'Gorras Premium'
    : _sfCatFilter.category === 'playera' ? 'Playeras' : 'Catálogo Completo';

  function productCard(p, i) {
    const minPrice   = Math.min(...p.variants.map(v => v.price));
    const uniqueColors = [...new Set(p.variants.map(v => v.color))];
    const totalStock = Store.getInventory()
      .filter(inv => p.variants.some(v => v.id === inv.variantId))
      .reduce((s, i) => s + i.qty, 0);
    const brand = DB.getBrand ? DB.getBrand(p.brandId) : null;
    const catIcon = p.categoryId === 'gorra' ? 'hard-hat' : 'shirt';

    return `
    <div class="sf-product-card" style="animation-delay:${i*40}ms;" onclick="SFApp.navigate('product','${p.id}')">
      <div class="sf-product-img">
        <div class="sf-product-img-bg" style="background:${p.imageGradient || 'linear-gradient(145deg,#1a1a2e,#0f3460)'};">
          ${p.imageUrl ? `<img src="${p.imageUrl}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0;">` : ''}
          <div class="sf-product-img-icon"><i data-lucide="${catIcon}"></i></div>
        </div>
        <div class="sf-product-badges-overlay">
          ${p.dustCover ? '<span class="sf-badge sf-badge-gold">✦ Cubrepolvos</span>' : ''}
          ${totalStock === 0 ? '<span class="sf-badge sf-badge-sold-out">Agotado</span>' : ''}
        </div>
        <div class="sf-quick-add">
          <button class="sf-btn-add-cart" onclick="event.stopPropagation();SFApp.navigate('product','${p.id}')">
            <i data-lucide="shopping-bag"></i> Ver Tallas
          </button>
        </div>
      </div>
      <div class="sf-product-info">
        <div class="sf-product-brand">${brand?.name || p.brandId}</div>
        <div class="sf-product-name">${p.name}</div>
        <div class="sf-product-footer">
          <div class="sf-product-price">${DB.formatCurrency ? DB.formatCurrency(minPrice) : `$${minPrice.toLocaleString('es-MX')}`}</div>
          <div class="sf-product-colors">
            ${uniqueColors.slice(0,4).map(c => `<div class="sf-color-dot" style="background:${colorMap[c]||'#555'};${c==='Blanco'?'border-color:rgba(255,255,255,0.3);':''}" title="${c}"></div>`).join('')}
          </div>
        </div>
      </div>
    </div>`;
  }

  const brandLabels = {
    'boss':'Boss','off-white':'Off-White','allsaints':'AllSaints','barbashats':'Barbashats',
    'dandy':'Dandy','new-era':'New Era','59fifty':'59FIFTY',
  };

  return `
  <!-- Catalog Header -->
  <div style="background:var(--sf-bg-2);border-bottom:1px solid var(--sf-border);padding:40px 0 0;">
    <div style="max-width:var(--sf-max-w);margin:0 auto;padding:0 24px;">
      <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;color:var(--sf-gold);margin-bottom:8px;">
        Urban Glory
      </div>
      <h1 style="font-family:'Outfit',sans-serif;font-size:2.5rem;font-weight:900;margin-bottom:8px;letter-spacing:-0.02em;">
        ${pageTitle}
      </h1>
      <p style="font-size:0.875rem;color:var(--sf-text-2);padding-bottom:24px;">
        ${filtered.length} productos disponibles
        ${_sfCatFilter.category ? `· <button class="sf-btn-ghost" onclick="clearCategoryFilter()" style="padding:2px 8px;font-size:0.75rem;">Limpiar filtros ×</button>` : ''}
      </p>

      <!-- Category tabs -->
      <div style="display:flex;gap:0;border-bottom:none;">
        ${[
          { id:'', label:'Todo' },
          { id:'gorra', label:'🧢 Gorras' },
          { id:'playera', label:'👕 Playeras' },
        ].map(tab => `
          <button
            class="sf-catalog-tab ${_sfCatFilter.category === tab.id ? 'active' : ''}"
            onclick="setCatalogCategory('${tab.id}')"
            style="padding:10px 20px;font-size:0.825rem;font-weight:600;border:none;background:none;cursor:pointer;
              color:${_sfCatFilter.category===tab.id?'var(--sf-text-1)':'var(--sf-text-3)'};
              border-bottom:2px solid ${_sfCatFilter.category===tab.id?'var(--sf-gold)':'transparent'};
              transition:all 0.2s ease;"
          >${tab.label}</button>
        `).join('')}
      </div>
    </div>
  </div>

  <!-- Catalog Body -->
  <div class="sf-section">
    <div class="sf-catalog-layout">

      <!-- Sidebar Filters -->
      <div class="sf-filter-sidebar">
        <div style="font-size:0.875rem;font-weight:700;margin-bottom:20px;">Filtros</div>

        <div class="sf-filter-group">
          <div class="sf-filter-title">Marca</div>
          ${brands.map(brandId => `
            <label class="sf-filter-check ${_sfCatFilter.brands.has(brandId)?'active':''}" onclick="toggleBrandFilter('${brandId}')">
              <div class="sf-check-box">
                ${_sfCatFilter.brands.has(brandId) ? '<i data-lucide="check"></i>' : ''}
              </div>
              ${brandLabels[brandId] || brandId}
            </label>
          `).join('')}
        </div>

        <div class="sf-filter-divider"></div>

        <div class="sf-filter-group">
          <div class="sf-filter-title">Precio (MXN)</div>
          <div class="sf-price-range">
            <input class="sf-price-input" id="priceMin" type="number" placeholder="Min"
              value="${_sfCatFilter.priceMin || ''}"
              onchange="setPriceFilter(this.value, document.getElementById('priceMax').value)">
            <span style="color:var(--sf-text-3);font-size:0.75rem;">—</span>
            <input class="sf-price-input" id="priceMax" type="number" placeholder="Max"
              value="${_sfCatFilter.priceMax >= 99999 ? '' : _sfCatFilter.priceMax}"
              onchange="setPriceFilter(document.getElementById('priceMin').value, this.value)">
          </div>
        </div>

        <div class="sf-filter-divider"></div>

        <div class="sf-filter-group">
          <div class="sf-filter-title">Extras</div>
          <label class="sf-filter-check" onclick="toggleDustCoverFilter()">
            <div class="sf-check-box" id="dustCoverCheck">
              ${window._sfDustCoverFilter ? '<i data-lucide="check"></i>' : ''}
            </div>
            ✦ Cubrepolvos incluido
          </label>
        </div>

        <div class="sf-filter-divider"></div>

        <button class="sf-btn-ghost" onclick="resetCatalogFilters()" style="width:100%;justify-content:center;border:1px solid var(--sf-border);padding:8px;">
          Limpiar todos los filtros
        </button>
      </div>

      <!-- Products Area -->
      <div>
        <!-- Toolbar -->
        <div class="sf-catalog-toolbar">
          <span style="font-size:0.8rem;color:var(--sf-text-3);">
            <strong style="color:var(--sf-text-1);">${filtered.length}</strong> resultados
          </span>
          <div style="display:flex;align-items:center;gap:8px;">
            <select class="sf-sort-select" onchange="setSortOrder(this.value)">
              <option value="new"       ${_sfCatFilter.sort==='new'?'selected':''}>Más nuevos</option>
              <option value="price-asc" ${_sfCatFilter.sort==='price-asc'?'selected':''}>Precio: menor a mayor</option>
              <option value="price-desc"${_sfCatFilter.sort==='price-desc'?'selected':''}>Precio: mayor a menor</option>
              <option value="name"      ${_sfCatFilter.sort==='name'?'selected':''}>Nombre A-Z</option>
            </select>
          </div>
        </div>

        <!-- Active filter chips -->
        ${(_sfCatFilter.brands.size > 0 || _sfCatFilter.category) ? `
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px;">
            ${[..._sfCatFilter.brands].map(b => `
              <span style="display:inline-flex;align-items:center;gap:4px;padding:3px 10px;background:var(--sf-gold-sub);border:1px solid var(--sf-border-gold);border-radius:999px;font-size:0.72rem;font-weight:600;color:var(--sf-gold);">
                ${brandLabels[b]||b}
                <button onclick="toggleBrandFilter('${b}')" style="color:inherit;line-height:1;">×</button>
              </span>
            `).join('')}
            ${_sfCatFilter.category ? `
              <span style="display:inline-flex;align-items:center;gap:4px;padding:3px 10px;background:rgba(59,130,246,0.1);border:1px solid rgba(59,130,246,0.2);border-radius:999px;font-size:0.72rem;font-weight:600;color:#93C5FD;">
                ${_sfCatFilter.category === 'gorra' ? '🧢 Gorras' : '👕 Playeras'}
                <button onclick="setCatalogCategory('')" style="color:inherit;line-height:1;">×</button>
              </span>
            ` : ''}
          </div>
        ` : ''}

        <!-- Grid -->
        ${filtered.length === 0 ? `
          <div style="text-align:center;padding:80px 24px;color:var(--sf-text-3);">
            <div style="font-size:3rem;margin-bottom:16px;">🔍</div>
            <div style="font-size:1rem;font-weight:600;color:var(--sf-text-2);margin-bottom:8px;">Sin resultados</div>
            <p style="font-size:0.825rem;">Ajusta los filtros para encontrar lo que buscas.</p>
            <button class="sf-btn-secondary" onclick="resetCatalogFilters()" style="margin-top:20px;">Limpiar filtros</button>
          </div>
        ` : `
          <div class="sf-product-grid cols-3" id="catalogGrid">
            ${filtered.map((p, i) => productCard(p, i)).join('')}
          </div>
        `}
      </div>
    </div>
  </div>
  ${renderSFFooter()}
  `;
}

// === FILTER ACTIONS ===
window._sfDustCoverFilter = false;

window.setCatalogCategory = function(cat) {
  _sfCatFilter.category = cat;
  refreshCatalogSF();
};

window.clearCategoryFilter = function() {
  _sfCatFilter.category = '';
  refreshCatalogSF();
};

window.toggleBrandFilter = function(brandId) {
  if (_sfCatFilter.brands.has(brandId)) {
    _sfCatFilter.brands.delete(brandId);
  } else {
    _sfCatFilter.brands.add(brandId);
  }
  refreshCatalogSF();
};

window.setPriceFilter = function(min, max) {
  _sfCatFilter.priceMin = parseFloat(min) || 0;
  _sfCatFilter.priceMax = parseFloat(max) || 99999;
  refreshCatalogSF();
};

window.setSortOrder = function(sort) {
  _sfCatFilter.sort = sort;
  refreshCatalogSF();
};

window.toggleDustCoverFilter = function() {
  window._sfDustCoverFilter = !window._sfDustCoverFilter;
  refreshCatalogSF();
};

window.resetCatalogFilters = function() {
  _sfCatFilter = { brands: new Set(), category: '', priceMin: 0, priceMax: 99999, sort: 'new', search: '' };
  window._sfDustCoverFilter = false;
  refreshCatalogSF();
};

function refreshCatalogSF() {
  const main = document.getElementById('sfMain');
  if (!main) return;
  main.innerHTML = renderCatalogSF();
  lucide.createIcons();
}

window.renderCatalogSF  = renderCatalogSF;
window.refreshCatalogSF = refreshCatalogSF;
