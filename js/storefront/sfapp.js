/* =========================================================
   URBAN GLORY — Storefront: Main App (Router)
   ========================================================= */

const SFApp = (() => {

  let _currentPage = 'home';
  let _currentArg  = null;
  let _cartOpen    = false;

  // === NAVIGATION ===
  function navigate(page, arg) {
    _currentPage = page;
    _currentArg  = arg || null;

    // Update active nav link
    document.querySelectorAll('.sf-nav-link').forEach(link => {
      link.classList.toggle('active', link.dataset.page === page);
    });

    const main = document.getElementById('sfMain');
    if (!main) return;

    // Show loader briefly for page transitions
    main.innerHTML = '<div class="sf-page-loader"><div class="sf-loader-ring"></div></div>';

    requestAnimationFrame(() => {
      let html = '';
      switch (page) {
        case 'home':
          html = renderHome();
          break;
        case 'catalog':
        case 'catalog-gorras':
        case 'catalog-playeras':
          html = renderCatalogSF(arg || (page === 'catalog-gorras' ? 'gorra' : page === 'catalog-playeras' ? 'playera' : ''));
          break;
        case 'product':
          html = renderProductDetail(arg);
          break;
        case 'checkout':
          html = renderCheckout();
          break;
        default:
          html = renderHome();
      }

      main.innerHTML = html;
      lucide.createIcons();
      window.scrollTo({ top: 0, behavior: 'smooth' });

      // Update browser hash
      history.pushState({ page, arg }, '', `#${page}${arg ? ':' + arg : ''}`);
    });
  }

  // === CART ===
  function openCart() {
    renderCartDrawer();
    document.getElementById('sfCartDrawer')?.classList.add('open');
    document.getElementById('sfCartBackdrop')?.classList.add('open');
    document.body.style.overflow = 'hidden';
    _cartOpen = true;
  }

  function closeCart() {
    document.getElementById('sfCartDrawer')?.classList.remove('open');
    document.getElementById('sfCartBackdrop')?.classList.remove('open');
    document.body.style.overflow = '';
    _cartOpen = false;
  }

  function updateCartBadge() {
    const count = Store.getCartCount();
    const badge = document.getElementById('sfCartBadge');
    if (!badge) return;
    const prev = parseInt(badge.textContent || 0);
    badge.textContent = String(count);
    badge.style.display = count > 0 ? 'flex' : 'none';
    if (count > prev && count > 0) {
      badge.classList.remove('pop');
      requestAnimationFrame(() => badge.classList.add('pop'));
    }
  }

  // === MOBILE NAV ===
  function openMobileNav() {
    document.getElementById('sfMobileNav')?.classList.add('open');
    document.getElementById('sfMobileNavBackdrop')?.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileNav() {
    document.getElementById('sfMobileNav')?.classList.remove('open');
    document.getElementById('sfMobileNavBackdrop')?.classList.remove('open');
    document.body.style.overflow = '';
  }

  // === SEARCH ===
  function openSearch() {
    document.getElementById('sfSearchBar')?.classList.add('open');
    setTimeout(() => document.getElementById('sfSearchInput')?.focus(), 100);
  }

  function closeSearch() {
    document.getElementById('sfSearchBar')?.classList.remove('open');
    document.getElementById('sfSearchResults').innerHTML = '';
    if (document.getElementById('sfSearchInput')) {
      document.getElementById('sfSearchInput').value = '';
    }
  }

  function handleSearch(query) {
    const results = document.getElementById('sfSearchResults');
    if (!results || !query.trim()) { results.innerHTML = ''; return; }

    const products = Store.getProducts().filter(p =>
      p.visible !== false &&
      (p.name.toLowerCase().includes(query.toLowerCase()) ||
       (DB.getBrand ? DB.getBrand(p.brandId)?.name : p.brandId)?.toLowerCase().includes(query.toLowerCase()))
    ).slice(0, 8);

    if (products.length === 0) {
      results.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:16px;color:var(--sf-text-3);font-size:0.825rem;">Sin resultados para "${query}"</div>`;
      return;
    }

    results.innerHTML = products.map(p => {
      const brand    = DB.getBrand ? DB.getBrand(p.brandId) : null;
      const minPrice = Math.min(...p.variants.map(v => v.price));
      const catIcon  = p.categoryId === 'gorra' ? 'hard-hat' : 'shirt';
      return `
      <div onclick="closeSearch();navigate('product','${p.id}')"
        style="background:var(--sf-bg-card);border:1px solid var(--sf-border);border-radius:10px;overflow:hidden;cursor:pointer;transition:border-color 0.15s;"
        onmouseover="this.style.borderColor='var(--sf-border-md)'" onmouseout="this.style.borderColor='var(--sf-border)'">
        <div style="aspect-ratio:1;background:${p.imageGradient||'linear-gradient(145deg,#1a1a2e,#0f3460)'};display:flex;align-items:center;justify-content:center;">
          <i data-lucide="${catIcon}" style="width:24px;height:24px;color:rgba(255,255,255,0.1);"></i>
        </div>
        <div style="padding:8px 10px;">
          <div style="font-size:0.65rem;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--sf-gold);margin-bottom:2px;">${brand?.name||p.brandId}</div>
          <div style="font-size:0.78rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.name}</div>
          <div style="font-size:0.78rem;font-weight:700;color:var(--sf-text-1);margin-top:4px;">${DB.formatCurrency ? DB.formatCurrency(minPrice) : `$${minPrice.toLocaleString('es-MX')}`}</div>
        </div>
      </div>`;
    }).join('');

    lucide.createIcons();
  }

  // === TOAST ===
  let _toastId = 0;

  function showToast(message, type = 'info', duration = 3000) {
    const stack = document.getElementById('sfToastStack');
    if (!stack) return;

    const id  = ++_toastId;
    const div = document.createElement('div');
    div.className = `sf-toast sf-toast-${type}`;
    div.id = `sft-${id}`;

    const iconMap = { success: 'check-circle', info: 'info', warning: 'alert-triangle' };
    div.innerHTML = `
      <i data-lucide="${iconMap[type]||'info'}"></i>
      <span class="sf-toast-msg">${message}</span>
    `;

    stack.appendChild(div);
    lucide.createIcons();

    setTimeout(() => {
      div.classList.add('removing');
      setTimeout(() => div.remove(), 280);
    }, duration);
  }

  // === NAVBAR SCROLL EFFECT ===
  function onScroll() {
    const nav = document.getElementById('sfNav');
    if (nav) {
      nav.classList.toggle('scrolled', window.scrollY > 20);
    }
  }

  // === INIT ===
  function init() {
    // Cart buttons
    document.getElementById('sfCartBtn')?.addEventListener('click', openCart);
    document.getElementById('sfCartClose')?.addEventListener('click', closeCart);
    document.getElementById('sfCartBackdrop')?.addEventListener('click', closeCart);

    // Mobile nav
    document.getElementById('sfMenuBtn')?.addEventListener('click', openMobileNav);
    document.getElementById('sfMobileNavClose')?.addEventListener('click', closeMobileNav);
    document.getElementById('sfMobileNavBackdrop')?.addEventListener('click', closeMobileNav);

    // Search
    document.getElementById('sfSearchBtn')?.addEventListener('click', openSearch);
    document.getElementById('sfSearchClose')?.addEventListener('click', closeSearch);
    document.getElementById('sfSearchInput')?.addEventListener('input', e => handleSearch(e.target.value));

    // Nav links delegation
    document.getElementById('sfMainNav')?.addEventListener('click', e => {
      const link = e.target.closest('.sf-nav-link');
      if (link?.dataset.page) {
        e.preventDefault();
        navigate(link.dataset.page);
      }
    });

    // ESC to close modals
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { closeCart(); closeSearch(); closeMobileNav(); }
    });

    // Scroll effect
    window.addEventListener('scroll', onScroll, { passive: true });

    // Hash routing
    window.addEventListener('popstate', e => {
      if (e.state?.page) navigate(e.state.page, e.state.arg, true);
    });

    // Initial badge
    updateCartBadge();

    // Parse initial hash
    const hash = window.location.hash.replace('#', '');
    if (hash) {
      const [page, arg] = hash.split(':');
      if (page) { navigate(page, arg || null); return; }
    }

    // Default: home
    navigate('home');
  }

  // Public
  return {
    navigate,
    openCart, closeCart, updateCartBadge,
    openMobileNav, closeMobileNav,
    openSearch, closeSearch,
    showToast,
    getCurrentPage: () => _currentPage,
    init,
  };

})();

window.SFApp = SFApp;

// Expose navigate globally (used in onclick attributes)
window.navigate = (page, arg) => SFApp.navigate(page, arg);
window.closeSearch = () => SFApp.closeSearch();

document.addEventListener('DOMContentLoaded', () => SFApp.init());
