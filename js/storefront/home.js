/* =========================================================
   URBAN GLORY — Storefront: Home Page
   ========================================================= */

function renderHome() {
  const products  = Store.getProducts().filter(p => p.visible !== false);
  const newArrivals = products.slice(0, 8);
  const gorras    = products.filter(p => p.categoryId === 'gorra').slice(0, 4);
  const playeras  = products.filter(p => p.categoryId === 'playera').slice(0, 4);

  const brands = [
    'Barbashats','Boss','Off-White','AllSaints','Dandy','New Era','59FIFTY','Supreme','Mitchell & Ness','Stüssy'
  ];
  // Duplicar para efecto continuo
  const brandItems = [...brands, ...brands].map(b =>
    `<span class="sf-brand-item">${b}<span class="sf-brand-sep"></span></span>`
  ).join('');

  function productCard(p, delay = 0) {
    const minPrice   = Math.min(...p.variants.map(v => v.price));
    const uniqueColors = [...new Set(p.variants.map(v => v.color))];
    const totalStock = Store.getInventory()
      .filter(i => p.variants.some(v => v.id === i.variantId))
      .reduce((s, i) => s + i.qty, 0);

    const catIcon = p.categoryId === 'gorra' ? 'hard-hat' : 'shirt';
    const brand = DB.getBrand ? DB.getBrand(p.brandId) : null;

    const colorMap = {
      'Negro':'#0d0d0d','Blanco':'#F5F5F7','Navy':'#1B3A6B','Gris':'#6B7280',
      'Oliva':'#556B2F','Turquesa':'#0D9488','Rojo':'#DC2626','Camello':'#C2956C','Khaki':'#B5A07A',
    };

    return `
    <div class="sf-product-card" style="animation-delay:${delay}ms;" onclick="SFApp.navigate('product','${p.id}')">
      <div class="sf-product-img">
        <div class="sf-product-img-bg" style="background:${p.imageGradient || 'linear-gradient(145deg,#1a1a2e,#0f3460)'};">
          ${p.imageUrl ? `<img src="${p.imageUrl}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0;">` : ''}
          <div class="sf-product-img-icon"><i data-lucide="${catIcon}"></i></div>
        </div>
        <div class="sf-product-badges-overlay">
          ${p.dustCover ? '<span class="sf-badge sf-badge-gold">Cubrepolvos ✦</span>' : ''}
          ${totalStock === 0 ? '<span class="sf-badge sf-badge-sold-out">Agotado</span>' : ''}
          ${delay === 0 ? '<span class="sf-badge sf-badge-new">Nuevo</span>' : ''}
        </div>
        <div class="sf-quick-add">
          <button class="sf-btn-add-cart" onclick="event.stopPropagation();SFApp.navigate('product','${p.id}')">
            <i data-lucide="shopping-bag"></i> Ver Producto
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
            ${uniqueColors.length > 4 ? `<span style="font-size:0.65rem;color:var(--sf-text-3);margin-left:2px;">+${uniqueColors.length-4}</span>` : ''}
          </div>
        </div>
      </div>
    </div>`;
  }

  return `
  <!-- HERO -->
  <section class="sf-hero">
    <div class="sf-hero-bg"></div>
    <div class="sf-hero-grid"></div>
    <div class="sf-hero-content">
      <div class="sf-hero-eyebrow"><span>🔥</span> Nueva Temporada 2025</div>
      <h1 class="sf-hero-title">
        Piezas que<br>
        <em>Elevan<br>el Juego</em>
      </h1>
      <p class="sf-hero-sub">
        Gorras y playeras de marcas premium — Boss, Off-White, AllSaints y más.
        Calidad sin concesiones, estilo sin límites.
      </p>
      <div class="sf-hero-actions">
        <button class="sf-btn-primary" onclick="SFApp.navigate('catalog')">
          <i data-lucide="shopping-bag" style="width:16px;height:16px;"></i>
          Explorar Catálogo
        </button>
        <button class="sf-btn-secondary" onclick="SFApp.navigate('catalog','gorra')">
          Gorras Premium
        </button>
      </div>
    </div>

    <!-- Hero stats -->
    <div style="position:absolute;bottom:40px;left:50%;transform:translateX(-50%);display:flex;gap:48px;animation:fadeUp 0.6s 0.4s ease both;">
      ${[
        { val:'65+', label:'Modelos exclusivos' },
        { val:'7',   label:'Marcas premium' },
        { val:'3',   label:'Puntos de entrega' },
      ].map(s => `
        <div style="text-align:center;">
          <div style="font-family:'Outfit',sans-serif;font-size:1.6rem;font-weight:800;color:var(--sf-text-1);">${s.val}</div>
          <div style="font-size:0.725rem;color:var(--sf-text-3);letter-spacing:0.5px;">${s.label}</div>
        </div>
      `).join('')}
    </div>

    <!-- Scroll indicator -->
    <div style="position:absolute;bottom:24px;right:40px;display:flex;flex-direction:column;align-items:center;gap:6px;opacity:0.3;animation:fadeIn 1s 1s ease both;">
      <i data-lucide="mouse" style="width:16px;height:16px;"></i>
      <span style="font-size:0.65rem;letter-spacing:1.5px;text-transform:uppercase;">Scroll</span>
    </div>
  </section>

  <!-- BRAND STRIP -->
  <div class="sf-brands-strip">
    <div class="sf-brands-scroll">
      ${brandItems}
    </div>
  </div>

  <!-- NEW ARRIVALS -->
  <section class="sf-section">
    <div class="sf-section-head">
      <div>
        <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;color:var(--sf-gold);margin-bottom:8px;">Recién Llegados</div>
        <h2 class="sf-section-title">Nuevos Lanzamientos</h2>
        <p class="sf-section-sub">Los últimos drops de la temporada</p>
      </div>
      <button class="sf-btn-ghost" onclick="SFApp.navigate('catalog')">
        Ver todo <i data-lucide="arrow-right" style="width:14px;height:14px;"></i>
      </button>
    </div>
    <div class="sf-product-grid cols-4">
      ${newArrivals.map((p, i) => productCard(p, i * 60)).join('')}
    </div>
  </section>

  <!-- FEATURE BANNER — Gorras -->
  <section style="max-width:var(--sf-max-w);margin:0 auto;padding:0 24px 80px;">
    <div class="sf-feature-banner">
      <div>
        <div class="sf-feature-eyebrow">Colección Premium</div>
        <h2 class="sf-feature-title">Gorras de<br>alta gama 🧢</h2>
        <p class="sf-feature-desc">
          Desde 59FIFTY snapbacks hasta bucket hats de AllSaints. Cada gorra viene con
          su cubrepolvos premium y sellada para garantizar su calidad al momento de recibirla.
        </p>
        <div style="display:flex;gap:12px;">
          <button class="sf-btn-primary" onclick="SFApp.navigate('catalog','gorra')">
            <i data-lucide="arrow-right" style="width:15px;height:15px;"></i>
            Ver Gorras
          </button>
          <button class="sf-btn-secondary" onclick="SFApp.navigate('catalog','playera')">
            Ver Playeras
          </button>
        </div>
      </div>
      <div class="sf-feature-visual" style="background:linear-gradient(145deg,#042f2e 0%,#065f46 50%,#0d9488 100%);">
        <div style="width:120px;height:120px;color:rgba(255,255,255,0.12);">
          <i data-lucide="hard-hat" style="width:120px;height:120px;"></i>
        </div>
        <div class="sf-product-img-bg" style="position:absolute;inset:0;border-radius:inherit;"></div>
      </div>
    </div>
  </section>

  <!-- GORRAS GRID -->
  ${gorras.length > 0 ? `
  <section class="sf-section" style="padding-top:0;">
    <div class="sf-section-head">
      <div>
        <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;color:var(--sf-gold);margin-bottom:8px;">Categoría</div>
        <h2 class="sf-section-title">Gorras Premium</h2>
      </div>
      <button class="sf-btn-ghost" onclick="SFApp.navigate('catalog','gorra')">
        Ver todas <i data-lucide="arrow-right" style="width:14px;height:14px;"></i>
      </button>
    </div>
    <div class="sf-product-grid cols-4">
      ${gorras.map((p, i) => productCard(p, i * 60)).join('')}
    </div>
  </section>
  ` : ''}

  <!-- PLAYERAS GRID -->
  ${playeras.length > 0 ? `
  <section class="sf-section" style="padding-top:0;">
    <div class="sf-section-head">
      <div>
        <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;color:var(--sf-gold);margin-bottom:8px;">Categoría</div>
        <h2 class="sf-section-title">Playeras</h2>
      </div>
      <button class="sf-btn-ghost" onclick="SFApp.navigate('catalog','playera')">
        Ver todas <i data-lucide="arrow-right" style="width:14px;height:14px;"></i>
      </button>
    </div>
    <div class="sf-product-grid cols-4">
      ${playeras.map((p, i) => productCard(p, i * 60)).join('')}
    </div>
  </section>
  ` : ''}

  <!-- PERKS STRIP -->
  <section style="background:var(--sf-bg-2);border-top:1px solid var(--sf-border);border-bottom:1px solid var(--sf-border);padding:48px 0;margin-bottom:80px;">
    <div style="max-width:var(--sf-max-w);margin:0 auto;padding:0 24px;display:grid;grid-template-columns:repeat(4,1fr);gap:32px;">
      ${[
        { icon:'package',       title:'Cubrepolvos Premium', desc:'Cada gorra incluye empaque premium de regalo' },
        { icon:'truck',         title:'Envío a Todo México', desc:'FedEx, DHL y Correos de México' },
        { icon:'shield-check',  title:'Autenticidad Garantizada', desc:'Piezas 100% originales con etiquetas de fábrica' },
        { icon:'message-circle',title:'Atención por Instagram', desc:'DM @urbanglory_ para pedidos personalizados' },
      ].map(perk => `
        <div style="display:flex;align-items:flex-start;gap:16px;">
          <div style="width:40px;height:40px;border-radius:10px;background:var(--sf-gold-sub);border:1px solid var(--sf-border-gold);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            <i data-lucide="${perk.icon}" style="width:18px;height:18px;color:var(--sf-gold);"></i>
          </div>
          <div>
            <div style="font-weight:600;font-size:0.875rem;margin-bottom:4px;">${perk.title}</div>
            <div style="font-size:0.775rem;color:var(--sf-text-2);line-height:1.5;">${perk.desc}</div>
          </div>
        </div>
      `).join('')}
    </div>
  </section>

  <!-- FOOTER -->
  ${renderSFFooter()}
  `;
}

function renderSFFooter() {
  return `
  <footer class="sf-footer">
    <div class="sf-footer-inner">
      <div>
        <div class="sf-footer-logo">
          <div class="sf-logo-mark" style="width:28px;height:28px;font-size:0.65rem;">UG</div>
          Urban Glory
        </div>
        <p class="sf-footer-tagline">
          Piezas que elevan el juego 🔥<br>
          Premium streetwear multimarca — Carmen, Campeche, Mérida.
        </p>
        <div class="sf-footer-social">
          <a href="https://www.instagram.com/urbanglory_" target="_blank" class="sf-social-btn" title="Instagram">
            <i data-lucide="instagram"></i>
          </a>
          <a href="#" class="sf-social-btn" title="WhatsApp">
            <i data-lucide="message-circle"></i>
          </a>
          <a href="#" class="sf-social-btn" title="Linktree">
            <i data-lucide="link"></i>
          </a>
        </div>
      </div>
      <div>
        <div class="sf-footer-col-title">Tienda</div>
        <span class="sf-footer-link" onclick="SFApp.navigate('catalog')">Catálogo</span>
        <span class="sf-footer-link" onclick="SFApp.navigate('catalog','gorra')">Gorras</span>
        <span class="sf-footer-link" onclick="SFApp.navigate('catalog','playera')">Playeras</span>
        <span class="sf-footer-link">Marcas</span>
      </div>
      <div>
        <div class="sf-footer-col-title">Información</div>
        <span class="sf-footer-link">Envíos y Entregas</span>
        <span class="sf-footer-link">Devoluciones</span>
        <span class="sf-footer-link">Autenticidad</span>
        <span class="sf-footer-link">Ubicaciones</span>
      </div>
      <div>
        <div class="sf-footer-col-title">Contacto</div>
        <span class="sf-footer-link">@urbanglory_</span>
        <span class="sf-footer-link">Carmen, Campeche</span>
        <span class="sf-footer-link">Campeche, Camp.</span>
        <span class="sf-footer-link">Mérida, Yucatán</span>
      </div>
    </div>
    <div class="sf-footer-bottom">
      <span>© 2025 Urban Glory. Todos los derechos reservados.</span>
      <a href="index.html" style="color:inherit;opacity:0.4;font-size:0.75rem;transition:opacity 0.2s;" onmouseover="this.style.opacity='0.8'" onmouseout="this.style.opacity='0.4'">
        ⚙ Panel Admin
      </a>
    </div>
  </footer>
  `;
}

window.renderHome    = renderHome;
window.renderSFFooter = renderSFFooter;
