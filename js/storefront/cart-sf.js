/* =========================================================
   URBAN GLORY — Storefront: Cart Drawer
   ========================================================= */

function renderCartDrawer() {
  const cart    = Store.getCart();
  const total   = Store.getCartTotal();
  const count   = Store.getCartCount();
  const fmtCurr = DB.formatCurrency || (v => `$${Number(v).toLocaleString('es-MX')}`);
  const shipping = total >= 800 ? 0 : 99;

  if (cart.length === 0) {
    document.getElementById('sfCartBody').innerHTML = `
      <div class="sf-cart-empty">
        <i data-lucide="shopping-bag"></i>
        <h3>Tu carrito está vacío</h3>
        <p>Agrega productos para continuar con tu compra.</p>
        <button class="sf-btn-secondary" onclick="SFApp.closeCart();SFApp.navigate('catalog')" style="margin-top:12px;font-size:0.8rem;">
          Explorar catálogo
        </button>
      </div>`;
    document.getElementById('sfCartFoot').innerHTML = '';
    lucide.createIcons();
    return;
  }

  document.getElementById('sfCartBody').innerHTML = cart.map(item => `
    <div class="sf-cart-item" id="ci-${item.variantId}">
      <div class="sf-cart-item-img" style="background:${item.imageGradient||'linear-gradient(145deg,#1a1a2e,#0f3460)'};">
        <i data-lucide="${item.catIcon||'shopping-bag'}"></i>
      </div>
      <div class="sf-cart-item-info">
        <div class="sf-cart-item-brand">${item.brandName||item.brandId||''}</div>
        <div class="sf-cart-item-name" title="${item.productName}">${item.productName}</div>
        <div class="sf-cart-item-variant">${item.variantLabel}</div>
        ${item.dustCover ? `<div style="font-size:0.65rem;color:var(--sf-gold);margin-bottom:6px;">✦ Cubrepolvos incluido</div>` : ''}
        <div class="sf-cart-qty">
          <button class="sf-qty-btn" onclick="updateCartItem('${item.variantId}', ${item.qty - 1})">
            <i data-lucide="minus" style="width:12px;height:12px;"></i>
          </button>
          <span class="sf-qty-val">${item.qty}</span>
          <button class="sf-qty-btn" onclick="updateCartItem('${item.variantId}', ${item.qty + 1})">
            <i data-lucide="plus" style="width:12px;height:12px;"></i>
          </button>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;">
        <div class="sf-cart-item-price">${fmtCurr(item.price * item.qty)}</div>
        <button class="sf-icon-btn" onclick="removeCartItem('${item.variantId}')" title="Eliminar" style="width:28px;height:28px;color:var(--sf-text-3);">
          <i data-lucide="trash-2" style="width:14px;height:14px;"></i>
        </button>
      </div>
    </div>
  `).join('');

  document.getElementById('sfCartFoot').innerHTML = `
    <div class="sf-cart-subtotal">
      <span>Subtotal (${count} art.)</span>
      <span>${fmtCurr(total)}</span>
    </div>
    <div class="sf-cart-subtotal">
      <span>Envío</span>
      <span style="color:${shipping===0?'var(--sf-gold)':'var(--sf-text-2)'};">
        ${shipping === 0 ? '¡Gratis! 🎉' : fmtCurr(shipping)}
      </span>
    </div>
    ${shipping > 0 ? `
      <div style="background:var(--sf-gold-sub);border-radius:6px;padding:8px 12px;margin-bottom:12px;font-size:0.75rem;color:var(--sf-gold-light);">
        Agrega ${fmtCurr(800 - total)} más para envío gratis 🎁
      </div>
    ` : ''}
    <div class="sf-cart-total">
      <span>Total</span>
      <span>${fmtCurr(total + shipping)}</span>
    </div>
    <button class="sf-btn-primary" style="width:100%;justify-content:center;padding:14px;" onclick="SFApp.closeCart();SFApp.navigate('checkout')">
      <i data-lucide="lock" style="width:14px;height:14px;"></i>
      Proceder al Checkout
    </button>
    <button class="sf-btn-ghost" style="width:100%;justify-content:center;margin-top:8px;" onclick="SFApp.closeCart()">
      Continuar comprando
    </button>
  `;

  lucide.createIcons();
}

window.updateCartItem = function(variantId, qty) {
  if (qty < 1) {
    removeCartItem(variantId);
    return;
  }
  Store.updateCartQty(variantId, qty);
  SFApp.updateCartBadge();
  renderCartDrawer();
};

window.removeCartItem = function(variantId) {
  const item = document.getElementById(`ci-${variantId}`);
  if (item) {
    item.style.opacity = '0';
    item.style.transform = 'translateX(20px)';
    item.style.transition = 'all 0.2s ease';
  }
  setTimeout(() => {
    Store.removeFromCart(variantId);
    SFApp.updateCartBadge();
    renderCartDrawer();
  }, 200);
};

window.renderCartDrawer = renderCartDrawer;
