/* =========================================================
   URBAN GLORY — Storefront: Product Detail Page
   ========================================================= */

let _pdSelectedColor  = null;
let _pdSelectedSize   = null;
let _pdSelectedVariant = null;
let _pdCurrentProduct = null;

function renderProductDetail(productId) {
  const products = Store.getProducts();
  const p = products.find(pr => pr.id === productId);
  if (!p) {
    return `<div style="text-align:center;padding:120px 24px;color:var(--sf-text-3);">
      <div style="font-size:3rem;margin-bottom:16px;">🔍</div>
      <div style="font-size:1rem;color:var(--sf-text-2);">Producto no encontrado.</div>
      <button class="sf-btn-secondary" onclick="SFApp.navigate('catalog')" style="margin-top:20px;">Volver al catálogo</button>
    </div>`;
  }

  _pdCurrentProduct = p;

  const brand      = DB.getBrand ? DB.getBrand(p.brandId) : null;
  const inventory  = Store.getInventory();
  const totalStock = inventory.filter(i => p.variants.some(v => v.id === i.variantId)).reduce((s,i) => s+i.qty, 0);

  // Get unique colors and sizes
  const uniqueColors = [...new Map(p.variants.map(v => [v.color, { color: v.color, hex: v.colorHex || v.colorHex || '#555' }])).values()];
  const uniqueSizes  = [...new Set(p.variants.map(v => v.size))];

  // Default selections
  if (!_pdSelectedColor || !p.variants.some(v => v.color === _pdSelectedColor)) {
    _pdSelectedColor = uniqueColors[0]?.color || null;
  }
  if (!_pdSelectedSize || !p.variants.some(v => v.size === _pdSelectedSize)) {
    _pdSelectedSize = uniqueSizes[0] || null;
  }

  // Find selected variant
  _pdSelectedVariant = p.variants.find(v => v.color === _pdSelectedColor && v.size === _pdSelectedSize) || null;

  const variantStock = _pdSelectedVariant
    ? inventory.filter(i => i.variantId === _pdSelectedVariant.id).reduce((s,i) => s+i.qty, 0)
    : 0;

  const catIcon = p.categoryId === 'gorra' ? 'hard-hat' : 'shirt';
  const price   = _pdSelectedVariant?.price || Math.min(...p.variants.map(v => v.price));

  // Related products
  const related = Store.getProducts()
    .filter(rp => rp.id !== p.id && (rp.brandId === p.brandId || rp.categoryId === p.categoryId))
    .slice(0, 4);

  const colorMap = {
    'Negro':'#0d0d0d','Blanco':'#F5F5F7','Navy':'#1B3A6B','Gris':'#6B7280',
    'Oliva':'#556B2F','Turquesa':'#0D9488','Rojo':'#DC2626','Camello':'#C2956C','Khaki':'#B5A07A',
  };

  return `
  <!-- Breadcrumb -->
  <div style="max-width:var(--sf-max-w);margin:0 auto;padding:20px 24px 0;">
    <div style="display:flex;align-items:center;gap:6px;font-size:0.75rem;color:var(--sf-text-3);">
      <button class="sf-btn-ghost" onclick="SFApp.navigate('home')" style="padding:2px 6px;font-size:0.75rem;">Inicio</button>
      <span>/</span>
      <button class="sf-btn-ghost" onclick="SFApp.navigate('catalog','${p.categoryId}')" style="padding:2px 6px;font-size:0.75rem;">
        ${p.categoryId === 'gorra' ? 'Gorras' : 'Playeras'}
      </button>
      <span>/</span>
      <span style="color:var(--sf-text-2);">${p.name}</span>
    </div>
  </div>

  <div class="sf-product-detail">
    <div class="sf-detail-layout" id="productDetailLayout">

      <!-- LEFT: Images -->
      <div>
        <div class="sf-detail-img-main" style="background:${p.imageGradient || 'linear-gradient(145deg,#1a1a2e,#0f3460)'};">
          ${p.imageUrl ? `<img src="${p.imageUrl}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0;border-radius:inherit;">` : ''}
          <div class="sf-detail-img-icon"><i data-lucide="${catIcon}"></i></div>
        </div>

        <!-- Thumbnail strip (same image, different states) -->
        <div style="display:flex;gap:8px;margin-top:12px;">
          ${uniqueColors.slice(0,4).map((c,i) => `
            <div onclick="selectColor('${c.color}')"
              style="width:72px;aspect-ratio:1;border-radius:10px;cursor:pointer;overflow:hidden;
                background:${p.imageGradient||'linear-gradient(145deg,#1a1a2e,#0f3460)'};
                border:2px solid ${_pdSelectedColor===c.color?'var(--sf-gold)':'var(--sf-border)'};
                display:flex;align-items:center;justify-content:center;transition:border-color 0.2s;opacity:${i===0?1:0.6};">
              <i data-lucide="${catIcon}" style="width:24px;height:24px;color:rgba(255,255,255,0.15);"></i>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- RIGHT: Product info -->
      <div id="productInfoPanel">
        <div class="sf-detail-brand">${brand?.name || p.brandId}</div>
        <h1 class="sf-detail-title">${p.name}</h1>

        <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
          <div class="sf-detail-price">${DB.formatCurrency ? DB.formatCurrency(price) : `$${price.toLocaleString('es-MX')}`}</div>
          ${totalStock > 0
            ? `<span style="font-size:0.775rem;color:var(--sf-text-3);">${totalStock} disponibles</span>`
            : `<span class="sf-badge sf-badge-sold-out">Agotado</span>`
          }
        </div>

        ${p.dustCover ? `
          <div style="display:inline-flex;align-items:center;gap:8px;padding:8px 14px;background:var(--sf-gold-sub);border:1px solid var(--sf-border-gold);border-radius:var(--sf-r-sm);margin-bottom:20px;">
            <i data-lucide="package" style="width:14px;height:14px;color:var(--sf-gold);"></i>
            <span style="font-size:0.78rem;font-weight:600;color:var(--sf-gold-light);">Cubrepolvos premium incluido</span>
          </div>
        ` : ''}

        <div class="sf-detail-divider"></div>

        <!-- Color Selector -->
        ${uniqueColors.length > 0 ? `
          <div style="margin-bottom:20px;">
            <div class="sf-detail-label">
              Color — <span style="font-weight:400;text-transform:none;letter-spacing:0;color:var(--sf-text-2);">${_pdSelectedColor || 'Selecciona'}</span>
            </div>
            <div class="sf-color-selector">
              ${uniqueColors.map(c => {
                const hexColor = colorMap[c.color] || c.hex || '#555';
                return `
                <div class="sf-color-opt ${_pdSelectedColor===c.color?'selected':''}"
                  style="background:${hexColor};${c.color==='Blanco'?'border:2px solid rgba(255,255,255,0.3);':''}"
                  title="${c.color}"
                  onclick="selectColor('${c.color}')">
                </div>`;
              }).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Size Selector -->
        ${uniqueSizes.length > 0 ? `
          <div style="margin-bottom:24px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
              <div class="sf-detail-label">Talla</div>
              <button class="sf-btn-ghost" style="font-size:0.72rem;padding:2px 8px;">Guía de tallas</button>
            </div>
            <div class="sf-size-selector" id="sizeSelector">
              ${uniqueSizes.map(size => {
                const variant = p.variants.find(v => v.color === _pdSelectedColor && v.size === size);
                const stock   = variant ? inventory.filter(i => i.variantId === variant.id).reduce((s,i) => s+i.qty, 0) : 0;
                const isOut   = stock === 0;
                return `
                <div class="sf-size-opt ${_pdSelectedSize===size?'selected':''} ${isOut?'out-of-stock':''}"
                  onclick="${isOut ? '' : `selectSize('${size}')`}"
                  title="${isOut ? 'Sin stock en este color' : `${stock} disponibles`}">
                  ${size}
                </div>`;
              }).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Stock indicator -->
        <div style="margin-bottom:20px;">
          ${variantStock === 0 && _pdSelectedVariant
            ? `<div style="display:flex;align-items:center;gap:6px;font-size:0.8rem;color:var(--sf-text-3);">
                <div style="width:8px;height:8px;border-radius:50%;background:#EF4444;"></div>
                Sin stock en esta combinación
              </div>`
            : variantStock <= 3 && variantStock > 0
            ? `<div style="display:flex;align-items:center;gap:6px;font-size:0.8rem;color:#F59E0B;">
                <div style="width:8px;height:8px;border-radius:50%;background:#F59E0B;animation:pulse 1.5s infinite;"></div>
                ¡Solo quedan ${variantStock} unidades!
              </div>`
            : variantStock > 3
            ? `<div style="display:flex;align-items:center;gap:6px;font-size:0.8rem;color:#22C55E;">
                <div style="width:8px;height:8px;border-radius:50%;background:#22C55E;"></div>
                En stock — ${variantStock} disponibles
              </div>`
            : ''
          }
        </div>

        <!-- Add to Cart -->
        <button class="sf-btn-add-cart"
          id="addToCartBtn"
          onclick="addProductToCart('${p.id}')"
          ${variantStock === 0 && _pdSelectedSize ? 'disabled style="opacity:0.5;cursor:not-allowed;transform:none;"' : ''}>
          <i data-lucide="shopping-bag"></i>
          ${variantStock === 0 && _pdSelectedSize ? 'Agotado' : !_pdSelectedSize ? 'Selecciona una talla' : 'Agregar al Carrito'}
        </button>

        <div style="margin-top:12px;display:flex;gap:8px;">
          <button class="sf-btn-secondary" style="flex:1;justify-content:center;"
            onclick="window.open('https://wa.me/527382800000?text=Hola, quiero este producto: ${p.name} (${_pdSelectedSize||''}/${_pdSelectedColor||''})','_blank')">
            <i data-lucide="message-circle" style="width:14px;height:14px;"></i>
            Preguntar por WhatsApp
          </button>
        </div>

        <div class="sf-detail-divider"></div>

        <!-- Perks -->
        <div class="sf-perks" style="margin-bottom:24px;">
          <div class="sf-perk">
            <i data-lucide="package"></i>
            ${p.dustCover ? 'Cubrepolvos premium de regalo incluido' : 'Empaque cuidadoso garantizado'}
          </div>
          <div class="sf-perk">
            <i data-lucide="truck"></i>
            Envío a toda la República Mexicana
          </div>
          <div class="sf-perk">
            <i data-lucide="shield-check"></i>
            Autenticidad 100% garantizada
          </div>
          <div class="sf-perk">
            <i data-lucide="refresh-cw"></i>
            ${p.collection ? `Colección: ${p.collection}` : 'Disponible para recolección en tienda'}
          </div>
        </div>

        <!-- Accordion -->
        <div class="sf-accordion">
          ${[
            {
              title: 'Descripción del Producto',
              content: p.description || `${p.name} — producto premium de ${brand?.name || p.brandId}. Alta calidad y estilo exclusivo.`
            },
            {
              title: 'Composición y Materiales',
              content: p.fabric || 'Consulta la etiqueta del producto para la composición específica. Urban Glory garantiza materiales de primera calidad.'
            },
            {
              title: 'Guía de Tallas',
              content: p.categoryId === 'gorra'
                ? 'Gorras ajustables: una talla en muchos modelos. Gorras fitted: medidas en pulgadas (ej. 7 1/4 = 57.5cm). Si tienes dudas, escríbenos por Instagram DM @urbanglory_'
                : 'M: Pecho 96-101cm | L: Pecho 102-107cm | XL: Pecho 108-113cm | XXL: Pecho 114-119cm. Corte unisex, si dudas sube una talla.'
            },
            {
              title: 'Envío y Entrega',
              content: 'Envíos en 2-5 días hábiles a toda la República. FedEx, DHL y Correos de México. También disponible para recolección en Carmen, Campeche y Mérida. Guía de rastreo vía Instagram DM o WhatsApp.'
            },
          ].map((item, i) => `
            <div class="sf-accordion-item" id="acc-${i}">
              <button class="sf-accordion-btn" onclick="toggleAccordion(${i})">
                ${item.title}
                <i data-lucide="chevron-down"></i>
              </button>
              <div class="sf-accordion-body">${item.content}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- Related Products -->
    ${related.length > 0 ? `
      <div style="margin-top:80px;">
        <div class="sf-section-head">
          <div>
            <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;color:var(--sf-gold);margin-bottom:8px;">También te puede gustar</div>
            <h2 class="sf-section-title" style="font-size:1.8rem;">Productos Relacionados</h2>
          </div>
        </div>
        <div class="sf-product-grid cols-4">
          ${related.map((rp, i) => {
            const minP = Math.min(...rp.variants.map(v => v.price));
            const rBrand = DB.getBrand ? DB.getBrand(rp.brandId) : null;
            const catI = rp.categoryId === 'gorra' ? 'hard-hat' : 'shirt';
            return `
            <div class="sf-product-card" style="animation-delay:${i*50}ms;" onclick="SFApp.navigate('product','${rp.id}')">
              <div class="sf-product-img">
                <div class="sf-product-img-bg" style="background:${rp.imageGradient||'linear-gradient(145deg,#1a1a2e,#0f3460)'};">
                  <div class="sf-product-img-icon"><i data-lucide="${catI}"></i></div>
                </div>
                ${rp.dustCover ? '<div class="sf-product-badges-overlay"><span class="sf-badge sf-badge-gold">✦ Cubrepolvos</span></div>' : ''}
              </div>
              <div class="sf-product-info">
                <div class="sf-product-brand">${rBrand?.name||rp.brandId}</div>
                <div class="sf-product-name">${rp.name}</div>
                <div class="sf-product-footer">
                  <div class="sf-product-price">${DB.formatCurrency ? DB.formatCurrency(minP) : `$${minP.toLocaleString('es-MX')}`}</div>
                </div>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>
    ` : ''}
  </div>
  ${renderSFFooter()}
  `;
}

// === VARIANT SELECTION ===
window.selectColor = function(color) {
  _pdSelectedColor = color;
  if (_pdCurrentProduct) {
    const main = document.getElementById('sfMain');
    if (main) {
      main.innerHTML = renderProductDetail(_pdCurrentProduct.id);
      lucide.createIcons();
    }
  }
};

window.selectSize = function(size) {
  _pdSelectedSize = size;
  // Just re-render the info panel, not the whole page
  if (_pdCurrentProduct) {
    const p = _pdCurrentProduct;
    const inventory = Store.getInventory();
    const variant = p.variants.find(v => v.color === _pdSelectedColor && v.size === size);
    _pdSelectedVariant = variant || null;
    _pdSelectedSize = size;

    const variantStock = variant ? inventory.filter(i => i.variantId === variant.id).reduce((s,i) => s+i.qty, 0) : 0;

    // Update size buttons
    document.querySelectorAll('.sf-size-opt').forEach(btn => {
      btn.classList.remove('selected');
      if (btn.textContent.trim() === size) btn.classList.add('selected');
    });

    // Update add to cart button
    const btn = document.getElementById('addToCartBtn');
    if (btn) {
      if (variantStock === 0) {
        btn.textContent = 'Agotado';
        btn.disabled = true;
        btn.style.opacity = '0.5';
        btn.style.cursor = 'not-allowed';
      } else {
        btn.innerHTML = '<i data-lucide="shopping-bag" style="width:16px;height:16px;"></i> Agregar al Carrito';
        btn.disabled = false;
        btn.style.opacity = '1';
        btn.style.cursor = 'pointer';
        lucide.createIcons();
      }
    }
  }
};

window.addProductToCart = function(productId) {
  const p = Store.getProducts().find(pr => pr.id === productId);
  if (!p || !_pdSelectedSize) {
    SFApp.showToast('Selecciona una talla primero', 'info');
    return;
  }

  const variant = p.variants.find(v => v.color === _pdSelectedColor && v.size === _pdSelectedSize);
  if (!variant) { SFApp.showToast('Variante no disponible', 'info'); return; }

  const stock = Store.getInventory()
    .filter(i => i.variantId === variant.id)
    .reduce((s, i) => s + i.qty, 0);

  if (stock === 0) { SFApp.showToast('Producto agotado', 'info'); return; }

  const brand = DB.getBrand ? DB.getBrand(p.brandId) : null;

  Store.addToCart({
    variantId:    variant.id,
    qty:          1,
    productId:    p.id,
    productName:  p.name,
    variantLabel: `${_pdSelectedSize} / ${_pdSelectedColor}`,
    price:        variant.price,
    imageGradient: p.imageGradient,
    brandId:      p.brandId,
    brandName:    brand?.name || p.brandId,
    dustCover:    p.dustCover,
    catIcon:      p.categoryId === 'gorra' ? 'hard-hat' : 'shirt',
  });

  SFApp.updateCartBadge();
  SFApp.showToast(`${p.name} agregada al carrito 🛍️`, 'success');
  SFApp.openCart();
};

// === ACCORDION ===
window.toggleAccordion = function(idx) {
  const item = document.getElementById(`acc-${idx}`);
  if (!item) return;
  const isOpen = item.classList.contains('open');
  document.querySelectorAll('.sf-accordion-item').forEach(el => el.classList.remove('open'));
  if (!isOpen) item.classList.add('open');
};

window.renderProductDetail = renderProductDetail;
