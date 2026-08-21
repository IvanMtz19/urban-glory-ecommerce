/* =========================================================
   URBAN GLORY — Storefront: Checkout Page
   ========================================================= */

let _ckStep = 1; // 1=contact, 2=shipping, 3=payment, 4=confirm

function renderCheckout() {
  const cart   = Store.getCart();
  const fmtCurr = DB.formatCurrency || (v => `$${Number(v).toLocaleString('es-MX')}`);

  if (cart.length === 0) {
    return `
    <div style="text-align:center;padding:120px 24px;color:var(--sf-text-3);">
      <div style="font-size:3rem;margin-bottom:16px;">🛒</div>
      <div style="font-size:1.1rem;color:var(--sf-text-2);margin-bottom:8px;">Tu carrito está vacío</div>
      <button class="sf-btn-primary" onclick="SFApp.navigate('catalog')" style="margin-top:16px;">Explorar catálogo</button>
    </div>`;
  }

  const subtotal = Store.getCartTotal();
  const shipping = subtotal >= 800 ? 0 : 99;
  const total    = subtotal + shipping;

  const steps = [
    { num: 1, label: 'Contacto' },
    { num: 2, label: 'Envío' },
    { num: 3, label: 'Pago' },
  ];

  const stepsHtml = steps.map((s, i) => `
    ${i > 0 ? `<div class="sf-step-arrow"><i data-lucide="chevron-right"></i></div>` : ''}
    <div class="sf-step ${_ckStep === s.num ? 'active' : _ckStep > s.num ? 'done' : ''}">
      <div class="sf-step-num">
        ${_ckStep > s.num ? '<i data-lucide="check" style="width:10px;height:10px;"></i>' : s.num}
      </div>
      ${s.label}
    </div>
  `).join('');

  const orderSummary = `
    <div class="sf-checkout-summary">
      <div class="sf-summary-title">Resumen del Pedido</div>
      ${cart.map(item => `
        <div class="sf-summary-item">
          <div class="sf-summary-item-img" style="background:${item.imageGradient||'linear-gradient(145deg,#1a1a2e,#0f3460)'};">
            <i data-lucide="${item.catIcon||'shopping-bag'}"></i>
          </div>
          <div style="flex:1;min-width:0;">
            <div style="font-size:0.8rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item.productName}</div>
            <div style="font-size:0.72rem;color:var(--sf-text-3);">${item.variantLabel}</div>
            ${item.dustCover ? `<div style="font-size:0.65rem;color:var(--sf-gold);">✦ Cubrepolvos incluido</div>` : ''}
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:2px;flex-shrink:0;">
            <div style="font-size:0.8rem;font-weight:700;">${fmtCurr(item.price * item.qty)}</div>
            <div style="font-size:0.7rem;color:var(--sf-text-3);">×${item.qty}</div>
          </div>
        </div>
      `).join('')}

      <div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--sf-border);">
        <div class="sf-cart-subtotal" style="font-size:0.8rem;margin-bottom:6px;">
          <span>Subtotal</span><span>${fmtCurr(subtotal)}</span>
        </div>
        <div class="sf-cart-subtotal" style="font-size:0.8rem;margin-bottom:12px;">
          <span>Envío</span>
          <span style="color:${shipping===0?'var(--sf-gold)':'inherit'}">${shipping===0?'¡Gratis!':fmtCurr(shipping)}</span>
        </div>
        <div class="sf-cart-total" style="font-size:1rem;margin-bottom:0;">
          <span>Total</span>
          <span>${fmtCurr(total)}</span>
        </div>
      </div>

      <!-- Perks -->
      <div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--sf-border);display:flex;flex-direction:column;gap:8px;">
        <div class="sf-perk"><i data-lucide="shield-check"></i><span style="font-size:0.75rem;">Pago 100% seguro</span></div>
        <div class="sf-perk"><i data-lucide="package"></i><span style="font-size:0.75rem;">Empaque premium garantizado</span></div>
        <div class="sf-perk"><i data-lucide="truck"></i><span style="font-size:0.75rem;">Rastreo por WhatsApp/Instagram</span></div>
      </div>
    </div>
  `;

  let formHtml = '';

  if (_ckStep === 1) {
    formHtml = `
      <div class="sf-checkout-form-box">
        <div class="sf-form-section-title">📋 Información de Contacto</div>
        <div class="sf-form-row">
          <div class="sf-form-group">
            <label class="sf-form-label">Nombre *</label>
            <input class="sf-form-input" id="ck-firstname" placeholder="Carlos" value="${window._ckData?.firstname||''}">
          </div>
          <div class="sf-form-group">
            <label class="sf-form-label">Apellido *</label>
            <input class="sf-form-input" id="ck-lastname" placeholder="García" value="${window._ckData?.lastname||''}">
          </div>
        </div>
        <div class="sf-form-group">
          <label class="sf-form-label">Email *</label>
          <input class="sf-form-input" id="ck-email" type="email" placeholder="correo@ejemplo.com" value="${window._ckData?.email||''}">
        </div>
        <div class="sf-form-group">
          <label class="sf-form-label">Teléfono / WhatsApp *</label>
          <input class="sf-form-input" id="ck-phone" placeholder="+52 999 000 0000" value="${window._ckData?.phone||''}">
        </div>
        <div class="sf-form-group">
          <label class="sf-form-label">Usuario de Instagram (opcional)</label>
          <input class="sf-form-input" id="ck-instagram" placeholder="@usuario" value="${window._ckData?.instagram||''}">
        </div>

        <button class="sf-btn-primary" style="width:100%;justify-content:center;margin-top:8px;" onclick="ckNext(1)">
          Continuar al Envío <i data-lucide="arrow-right" style="width:14px;height:14px;"></i>
        </button>
      </div>
    `;
  }

  else if (_ckStep === 2) {
    formHtml = `
      <div class="sf-checkout-form-box">
        <div class="sf-form-section-title">📦 Dirección de Envío</div>
        <div class="sf-form-group">
          <label class="sf-form-label">Calle y número *</label>
          <input class="sf-form-input" id="ck-street" placeholder="Calle Reforma 123" value="${window._ckData?.street||''}">
        </div>
        <div class="sf-form-group">
          <label class="sf-form-label">Colonia</label>
          <input class="sf-form-input" id="ck-colonia" placeholder="Centro" value="${window._ckData?.colonia||''}">
        </div>
        <div class="sf-form-row">
          <div class="sf-form-group">
            <label class="sf-form-label">Ciudad *</label>
            <input class="sf-form-input" id="ck-city" placeholder="Ciudad del Carmen" value="${window._ckData?.city||''}">
          </div>
          <div class="sf-form-group">
            <label class="sf-form-label">Estado *</label>
            <input class="sf-form-input" id="ck-state" placeholder="Campeche" value="${window._ckData?.state||''}">
          </div>
        </div>
        <div class="sf-form-group">
          <label class="sf-form-label">Código Postal *</label>
          <input class="sf-form-input" id="ck-zip" placeholder="24100" value="${window._ckData?.zip||''}">
        </div>
        <div class="sf-form-group">
          <label class="sf-form-label">Referencias / Indicaciones</label>
          <input class="sf-form-input" id="ck-ref" placeholder="Casa de la reja azul, entre calles..." value="${window._ckData?.ref||''}">
        </div>

        <div style="background:var(--sf-bg-elev);border-radius:var(--sf-r-sm);padding:12px;margin-bottom:16px;">
          <div style="font-size:0.75rem;font-weight:600;margin-bottom:8px;">📮 Transportista estimado:</div>
          <div style="display:flex;gap:12px;">
            ${['FedEx','DHL','Correos de México'].map(carrier => `
              <label style="display:flex;align-items:center;gap:6px;font-size:0.78rem;cursor:pointer;">
                <input type="radio" name="carrier" value="${carrier}" ${window._ckData?.carrier===carrier||carrier==='FedEx'?'checked':''}>
                ${carrier}
              </label>
            `).join('')}
          </div>
        </div>

        <div style="display:flex;gap:8px;">
          <button class="sf-btn-secondary" onclick="ckBack()" style="flex-shrink:0;">← Regresar</button>
          <button class="sf-btn-primary" style="flex:1;justify-content:center;" onclick="ckNext(2)">
            Continuar al Pago <i data-lucide="arrow-right" style="width:14px;height:14px;"></i>
          </button>
        </div>
      </div>
    `;
  }

  else if (_ckStep === 3) {
    formHtml = `
      <div class="sf-checkout-form-box">
        <div class="sf-form-section-title">💳 Método de Pago</div>

        <!-- MercadoPago section -->
        <div style="background:var(--sf-bg-elev);border:1px solid var(--sf-border-md);border-radius:var(--sf-r-md);padding:20px;margin-bottom:16px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
            <div style="font-size:0.95rem;font-weight:700;">
              mercado<strong style="color:#009EE3;">pago</strong>
            </div>
            <span style="font-size:0.7rem;color:var(--sf-text-3);background:rgba(59,130,246,0.1);padding:2px 8px;border-radius:999px;">Modo Demo</span>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;">
            <button class="sf-btn-primary" style="justify-content:center;background:#009EE3;border-color:#009EE3;" onclick="submitOrder('mp-card')">
              <i data-lucide="credit-card" style="width:14px;height:14px;"></i>
              Tarjeta de Crédito / Débito
            </button>
            <button class="sf-btn-secondary" style="justify-content:center;" onclick="submitOrder('mp-transfer')">
              <i data-lucide="smartphone" style="width:14px;height:14px;"></i>
              Transferencia / OXXO Pay
            </button>
          </div>
        </div>

        <!-- WhatsApp option -->
        <div style="background:var(--sf-bg-elev);border:1px solid var(--sf-border-md);border-radius:var(--sf-r-md);padding:20px;margin-bottom:16px;">
          <div style="font-size:0.875rem;font-weight:700;margin-bottom:8px;">
            📱 Completar por WhatsApp / Instagram DM
          </div>
          <p style="font-size:0.8rem;color:var(--sf-text-2);margin-bottom:12px;line-height:1.5;">
            Se generará un resumen de tu pedido para enviártelo. Puedes confirmar el pago directamente con nuestro equipo.
          </p>
          <button class="sf-btn-secondary" style="justify-content:center;width:100%;" onclick="submitOrder('dm')">
            <i data-lucide="message-circle" style="width:14px;height:14px;"></i>
            Confirmar por WhatsApp / DM
          </button>
        </div>

        <div style="background:var(--sf-bg-elev);border-radius:var(--sf-r-sm);padding:10px 14px;font-size:0.75rem;color:var(--sf-text-3);text-align:center;display:flex;align-items:center;gap:6px;justify-content:center;">
          <i data-lucide="lock" style="width:12px;height:12px;"></i>
          Tus datos están protegidos con encriptación SSL
        </div>

        <button class="sf-btn-ghost" onclick="ckBack()" style="margin-top:12px;">← Regresar</button>
      </div>
    `;
  }

  return `
  <div class="sf-checkout">
    <!-- Steps -->
    <div class="sf-checkout-steps">
      ${stepsHtml}
    </div>

    <div class="sf-checkout-layout">
      ${formHtml}
      ${orderSummary}
    </div>
  </div>
  `;
}

// === CHECKOUT NAVIGATION ===
window._ckData = {};

window.ckNext = function(step) {
  if (step === 1) {
    const first = document.getElementById('ck-firstname')?.value.trim();
    const email = document.getElementById('ck-email')?.value.trim();
    const phone = document.getElementById('ck-phone')?.value.trim();
    if (!first || !email || !phone) {
      SFApp.showToast('Por favor completa los campos requeridos', 'info');
      return;
    }
    window._ckData = {
      ...window._ckData,
      firstname:  first,
      lastname:   document.getElementById('ck-lastname')?.value || '',
      email,
      phone,
      instagram:  document.getElementById('ck-instagram')?.value || '',
    };
  }

  if (step === 2) {
    const street = document.getElementById('ck-street')?.value.trim();
    const city   = document.getElementById('ck-city')?.value.trim();
    if (!street || !city) {
      SFApp.showToast('Por favor completa la dirección', 'info');
      return;
    }
    window._ckData = {
      ...window._ckData,
      street,
      colonia:  document.getElementById('ck-colonia')?.value || '',
      city,
      state:    document.getElementById('ck-state')?.value || '',
      zip:      document.getElementById('ck-zip')?.value || '',
      ref:      document.getElementById('ck-ref')?.value || '',
      carrier:  document.querySelector('input[name=carrier]:checked')?.value || 'FedEx',
    };
  }

  _ckStep++;
  refreshCheckout();
};

window.ckBack = function() {
  _ckStep = Math.max(1, _ckStep - 1);
  refreshCheckout();
};

window.submitOrder = function(method) {
  const cart = Store.getCart();
  const d    = window._ckData || {};
  const fmtCurr = DB.formatCurrency || (v => `$${Number(v).toLocaleString('es-MX')}`);

  if (!d.firstname || !d.email) {
    SFApp.showToast('Información de contacto incompleta', 'info');
    _ckStep = 1;
    refreshCheckout();
    return;
  }

  // Build order
  const order = Store.addOrder({
    customerId: `guest_${Date.now()}`,
    source:     'ecommerce',
    locationId: 'carmen',
    status:     method === 'dm' ? 'pending' : 'paid',
    lines:      cart.map(i => ({ variantId: i.variantId, qty: i.qty, price: i.price })),
    notes:      `Nombre: ${d.firstname} ${d.lastname} | ${d.phone} | ${d.instagram || ''}\nDirección: ${d.street}, ${d.colonia}, ${d.city}, ${d.state} ${d.zip}`,
    contact:    d,
  });

  // Decrement stock
  Store.decrementStock(cart.map(i => ({ variantId: i.variantId, qty: i.qty })));

  // Clear cart
  Store.clearCart();
  SFApp.updateCartBadge();

  // Show confirmation
  const main = document.getElementById('sfMain');
  if (!main) return;

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = total >= 800 ? 0 : 99;
  const dmText   = encodeURIComponent(
    `Hola Urban Glory! 🔥\n\nPedido: ${order.id}\n${cart.map(i=>`• ${i.productName} (${i.variantLabel}) ×${i.qty} — ${fmtCurr(i.price*i.qty)}`).join('\n')}\n\nTotal: ${fmtCurr(total+shipping)}\n\nNombre: ${d.firstname} ${d.lastname}\nTeléfono: ${d.phone}`
  );

  main.innerHTML = `
    <div style="max-width:600px;margin:0 auto;padding:80px 24px;text-align:center;">
      <div style="font-size:5rem;margin-bottom:24px;">🎉</div>
      <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;color:var(--sf-gold);margin-bottom:12px;">Pedido Confirmado</div>
      <h1 style="font-family:'Outfit',sans-serif;font-size:2rem;font-weight:800;margin-bottom:12px;">¡Gracias, ${d.firstname}!</h1>
      <p style="color:var(--sf-text-2);margin-bottom:8px;">Tu pedido <strong style="color:var(--sf-text-1);">${order.id}</strong> ha sido recibido.</p>
      <p style="font-size:0.875rem;color:var(--sf-text-3);margin-bottom:32px;">
        ${method === 'dm'
          ? 'Nuestro equipo te contactará pronto por WhatsApp o Instagram para confirmar el pago y coordinar el envío.'
          : 'Tu pago ha sido procesado. Recibirás una confirmación a ' + d.email
        }
      </p>

      <div style="background:var(--sf-bg-card);border:1px solid var(--sf-border);border-radius:var(--sf-r-lg);padding:24px;margin-bottom:24px;text-align:left;">
        <div style="font-size:0.8rem;font-weight:600;color:var(--sf-text-2);margin-bottom:12px;">Resumen del Pedido</div>
        ${cart.map(i => `
          <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--sf-border);font-size:0.825rem;">
            <span>${i.productName} <span style="color:var(--sf-text-3);">(${i.variantLabel}) ×${i.qty}</span></span>
            <span style="font-weight:600;">${fmtCurr(i.price*i.qty)}</span>
          </div>
        `).join('')}
        <div style="display:flex;justify-content:space-between;margin-top:12px;font-weight:700;">
          <span>Total</span>
          <span style="color:var(--sf-gold-light);">${fmtCurr(total+shipping)}</span>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:32px;">
        ${method === 'dm' ? `
          <a href="https://wa.me/527382800000?text=${dmText}" target="_blank" class="sf-btn-primary" style="justify-content:center;padding:14px;">
            <i data-lucide="message-circle" style="width:15px;height:15px;"></i>
            Confirmar por WhatsApp
          </a>
          <a href="https://www.instagram.com/urbanglory_" target="_blank" class="sf-btn-secondary" style="justify-content:center;">
            <i data-lucide="instagram" style="width:14px;height:14px;"></i>
            DM en Instagram @urbanglory_
          </a>
        ` : `
          <div style="background:rgba(34,197,94,0.1);border:1px solid rgba(34,197,94,0.2);border-radius:var(--sf-r-sm);padding:14px;font-size:0.875rem;color:#4ADE80;">
            ✅ Pago procesado exitosamente (demo)
          </div>
        `}
      </div>

      <button class="sf-btn-ghost" onclick="SFApp.navigate('home')" style="margin:0 auto;display:flex;align-items:center;gap:6px;">
        <i data-lucide="home" style="width:14px;height:14px;"></i>
        Volver al Inicio
      </button>
    </div>
    ${renderSFFooter()}
  `;
  lucide.createIcons();
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Reset checkout state
  _ckStep = 1;
  window._ckData = {};
};

function refreshCheckout() {
  const main = document.getElementById('sfMain');
  if (!main) return;
  main.innerHTML = renderCheckout();
  lucide.createIcons();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.renderCheckout  = renderCheckout;
window.refreshCheckout = refreshCheckout;
