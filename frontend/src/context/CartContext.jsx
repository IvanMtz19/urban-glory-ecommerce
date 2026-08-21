import { createContext, useContext, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  const addToCart = (product, variant) => {
    setItems(prev => {
      const existing = prev.find(i => i.variant.id === variant.id);
      if (existing) {
        return prev.map(i =>
          i.variant.id === variant.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { product, variant, qty: 1 }];
    });
  };

  const removeFromCart = (variantId) => {
    setItems(prev => prev.filter(i => i.variant.id !== variantId));
  };

  const updateQty = (variantId, qty) => {
    if (qty <= 0) { removeFromCart(variantId); return; }
    setItems(prev => prev.map(i => i.variant.id === variantId ? { ...i, qty } : i));
  };

  const clearCart = () => setItems([]);

  const cartCount = items.reduce((sum, i) => sum + i.qty, 0);
  const cartTotal = items.reduce((sum, i) => sum + i.variant.price * i.qty, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQty, clearCart, cartCount, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
