import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';

const API = import.meta.env.VITE_API_URL || '/api';

export default function CartSidebar({ open, onClose, onRequestLogin, authHeaders, user }) {
  const { items, removeFromCart, updateQty, clearCart, cartTotal } = useCart();

  const handleCheckout = async () => {
    if (!user) { onRequestLogin(); return; }
    try {
      for (const item of items) {
        await fetch(`${API}/orders`, {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({
            productId: item.product.id,
            variantId: item.variant.id,
            total: item.variant.price * item.qty,
            qty: item.qty,
          }),
        });
      }
      clearCart();
      onClose();
      alert('✅ ¡Pedido realizado! Puedes ver el estado en "Mis Pedidos".');
    } catch {
      alert('Error al procesar el pedido. Intenta de nuevo.');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}
          <motion.div
            className="cart-overlay"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />
          {/* Sidebar */}
          <motion.aside
            className="cart-sidebar glass"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 32 }}
          >
            <div className="cart-header">
              <h2 className="cart-title">CARRITO <span className="cart-count-badge">{items.length}</span></h2>
              <button className="cart-close" onClick={onClose}>✕</button>
            </div>

            <div className="cart-items">
              {items.length === 0 ? (
                <div className="cart-empty">
                  <span className="cart-empty-icon">🛍️</span>
                  <p>Tu carrito está vacío</p>
                  <p className="cart-empty-sub">Añade algo desde la tienda</p>
                </div>
              ) : (
                items.map(item => (
                  <motion.div key={item.variant.id} className="cart-item"
                    layout initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}>
                    <img src={item.product.imageUrl} alt={item.product.name} className="cart-item-img" />
                    <div className="cart-item-info">
                      <p className="cart-item-brand">{item.product.brandId}</p>
                      <p className="cart-item-name">{item.product.name}</p>
                      <p className="cart-item-variant">{item.variant.size} · {item.variant.color}</p>
                      <p className="cart-item-price">${(item.variant.price * item.qty).toLocaleString('es-MX')} MXN</p>
                    </div>
                    <div className="cart-item-controls">
                      <button className="qty-btn" onClick={() => updateQty(item.variant.id, item.qty - 1)}>−</button>
                      <span className="qty-num">{item.qty}</span>
                      <button className="qty-btn" onClick={() => updateQty(item.variant.id, item.qty + 1)}>+</button>
                      <button className="qty-remove" onClick={() => removeFromCart(item.variant.id)}>🗑</button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="cart-footer">
                <div className="cart-total-row">
                  <span>TOTAL</span>
                  <span className="cart-total-price">${cartTotal.toLocaleString('es-MX')} MXN</span>
                </div>
                <button className="cart-checkout-btn" onClick={handleCheckout}>
                  {user ? 'FINALIZAR PEDIDO →' : 'INICIAR SESIÓN PARA COMPRAR'}
                </button>
                <button className="cart-clear-btn" onClick={clearCart}>Vaciar carrito</button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
