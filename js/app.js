/* =========================================================
   URBAN GLORY — Main App (Router + Utilities)
   ========================================================= */

const App = (() => {

  // === STATE ===
  let currentPage = 'dashboard';

  // === PAGES CONFIG ===
  const pages = {
    dashboard: { label: 'Dashboard',   render: renderDashboard, init: initDashboard   },
    catalog:   { label: 'Catálogo',    render: renderCatalog,   init: initCatalog     },
    inventory: { label: 'Inventario',  render: renderInventory, init: initInventory   },
    orders:    { label: 'Pedidos',     render: renderOrders,    init: initOrders      },
    customers: { label: 'Clientes',    render: renderCustomers, init: initCustomers   },
    shipments: { label: 'Envíos',      render: renderShipments, init: initShipments   },
    analytics: { label: 'Analítica',   render: renderAnalytics, init: initAnalytics   },
  };

  // === ROUTER ===
  function navigate(pageName, skipHistory) {
    if (!pages[pageName]) return;

    // Destroy all charts before navigating
    Charts.destroyAll();

    currentPage = pageName;

    // Update sidebar active link
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.toggle('active', link.dataset.page === pageName);
    });

    // Update breadcrumb
    const bc = document.getElementById('breadcrumb');
    if (bc) bc.innerHTML = `<span class="bc-item active">${pages[pageName].label}</span>`;

    // Render page
    const pc = document.getElementById('pageContent');
    if (pc) {
      pc.innerHTML = pages[pageName].render();
      // Update icons after render
      lucide.createIcons();
      // Run page initializer
      if (pages[pageName].init) {
        pages[pageName].init();
      }
    }

    // Update URL hash without re-triggering
    if (!skipHistory) history.pushState({ page: pageName }, '', `#${pageName}`);

    // Update badges
    updateBadges();

    // Close sidebar on mobile
    if (window.innerWidth < 768) {
      document.getElementById('sidebar')?.classList.add('collapsed');
    }
  }

  function updateBadges() {
    const pending = DB.getPendingOrdersCount();
    const badge = document.getElementById('pendingBadge');
    if (badge) {
      badge.textContent = pending > 0 ? String(pending) : '';
      badge.style.display = pending > 0 ? 'inline-flex' : 'none';
    }
  }

  // === MODAL ===
  function openModal(title, body, footer) {
    const titleEl   = document.getElementById('modalTitle');
    const bodyEl    = document.getElementById('modalBody');
    const footEl    = document.getElementById('modalFoot');
    const backdrop  = document.getElementById('modalBackdrop');
    const wrap      = document.getElementById('modalWrap');

    if (titleEl)  titleEl.textContent = title;
    if (bodyEl)   bodyEl.innerHTML    = body;
    if (footEl)   footEl.innerHTML    = footer || '';

    backdrop?.classList.add('open');
    wrap?.classList.add('open');

    // Init icons inside modal
    lucide.createIcons();

    // Scroll modal body to top
    if (bodyEl) bodyEl.scrollTop = 0;
  }

  function closeModal() {
    const backdrop = document.getElementById('modalBackdrop');
    const wrap     = document.getElementById('modalWrap');
    backdrop?.classList.remove('open');
    wrap?.classList.remove('open');
  }

  // === TOAST ===
  let _toastId = 0;

  function showToast(message, type = 'info', subtitle = '', duration = 3500) {
    const stack = document.getElementById('toastStack');
    if (!stack) return;

    const id = ++_toastId;

    const iconMap = {
      success: 'check-circle',
      warning: 'alert-triangle',
      error:   'alert-octagon',
      info:    'info',
    };

    const div = document.createElement('div');
    div.className = `toast toast-${type}`;
    div.id = `toast-${id}`;
    div.innerHTML = `
      <i data-lucide="${iconMap[type] || 'info'}" class="toast-icon"></i>
      <div>
        <div class="toast-msg">${message}</div>
        ${subtitle ? `<div class="toast-sub">${subtitle}</div>` : ''}
      </div>
    `;

    stack.appendChild(div);
    lucide.createIcons();

    setTimeout(() => {
      div.classList.add('removing');
      setTimeout(() => div.remove(), 280);
    }, duration);
  }

  // === INIT ===
  function init() {
    // Sidebar nav delegation
    document.getElementById('sidebarNav')?.addEventListener('click', e => {
      const link = e.target.closest('.nav-link');
      if (link?.dataset.page) {
        e.preventDefault();
        navigate(link.dataset.page);
      }
    });

    // Sidebar toggle
    document.getElementById('sidebarToggle')?.addEventListener('click', () => {
      document.getElementById('sidebar')?.classList.toggle('collapsed');
    });

    // Modal close on backdrop click
    document.getElementById('modalBackdrop')?.addEventListener('click', closeModal);
    document.getElementById('modalClose')?.addEventListener('click', closeModal);

    // ESC to close modal
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeModal();
    });

    // Hash routing
    window.addEventListener('popstate', e => {
      const page = e.state?.page || 'dashboard';
      navigate(page, true);
    });

    // Ctrl+K focus search
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('globalSearch')?.focus();
      }
    });

    // Location filter change
    document.getElementById('locationFilter')?.addEventListener('change', e => {
      showToast(`Filtrando por: ${e.target.options[e.target.selectedIndex].text}`, 'info');
    });

    // Notification button
    document.getElementById('notifBtn')?.addEventListener('click', () => {
      showToast('3 alertas de stock bajo requieren atención', 'warning', 'Ver en Inventario');
    });

    // Initial page from URL hash
    const hashPage = window.location.hash.replace('#', '');
    const startPage = pages[hashPage] ? hashPage : 'dashboard';

    // Small delay for the initial load animation
    setTimeout(() => {
      navigate(startPage, true);
      updateBadges();
      // Welcome toast
      setTimeout(() => showToast('Bienvenido a Urban Glory ERP 🔥', 'success', 'Panel de gestión listo'), 500);
    }, 300);
  }

  function init() {
    // Sidebar nav delegation
    document.getElementById('sidebarNav')?.addEventListener('click', e => {
      const link = e.target.closest('.nav-link');
      if (link?.dataset.page) {
        e.preventDefault();
        navigate(link.dataset.page);
      }
    });

    // Sidebar toggle
    document.getElementById('sidebarToggle')?.addEventListener('click', () => {
      document.getElementById('sidebar')?.classList.toggle('collapsed');
    });

    // Modal close
    document.getElementById('modalBackdrop')?.addEventListener('click', closeModal);
    document.getElementById('modalClose')?.addEventListener('click', closeModal);

    // Keyboard shortcuts
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeModal();
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('globalSearch')?.focus();
      }
    });

    // Hash routing (back/forward)
    window.addEventListener('popstate', e => {
      navigate(e.state?.page || 'dashboard', true);
    });

    // Location filter
    document.getElementById('locationFilter')?.addEventListener('change', e => {
      showToast(`Filtrando por: ${e.target.options[e.target.selectedIndex].text}`, 'info');
    });

    // Notification button
    document.getElementById('notifBtn')?.addEventListener('click', () => {
      showToast('3 alertas de stock bajo requieren atención', 'warning', 'Ver en Inventario');
    });

    // Initial page from URL hash
    const hashPage  = window.location.hash.replace('#', '');
    const validPages = Object.keys(pages);
    const startPage  = validPages.includes(hashPage) ? hashPage : 'dashboard';

    setTimeout(() => {
      navigate(startPage, true);
      updateBadges();
      setTimeout(() => showToast('Bienvenido a Urban Glory ERP 🔥', 'success', 'Panel de gestión listo'), 600);
    }, 250);
  }

  return {
    navigate,
    openModal,
    closeModal,
    showToast,
    updateBadges,
    getCurrentPage: () => currentPage,
    init,
  };

})();

window.App = App;

// Boot
document.addEventListener('DOMContentLoaded', () => App.init());
