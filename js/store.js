/* =========================================================
   URBAN GLORY — Shared State Store (localStorage bridge)
   Sincroniza Admin Panel ↔ Storefront E-commerce
   ========================================================= */

const Store = (() => {

  const KEYS = {
    PRODUCTS:  'ug_products_v2',
    INVENTORY: 'ug_inventory_v2',
    CUSTOMERS: 'ug_customers_v2',
    ORDERS:    'ug_orders_v2',
    CART:      'ug_cart_v2',
  };

  // Gradientes de marca para imágenes de producto
  const BRAND_GRADIENTS = {
    'boss':       'linear-gradient(145deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    'off-white':  'linear-gradient(145deg, #282828 0%, #1a1a1a 50%, #363636 100%)',
    'allsaints':  'linear-gradient(145deg, #1a0a2e 0%, #2d1b69 60%, #4c1d95 100%)',
    'barbashats': 'linear-gradient(145deg, #042f2e 0%, #065f46 50%, #0d9488 100%)',
    'dandy':      'linear-gradient(145deg, #451a03 0%, #9c7d32 60%, #c2956c 100%)',
    'new-era':    'linear-gradient(145deg, #450a0a 0%, #7f1d1d 60%, #1e3a8a 100%)',
    '59fifty':    'linear-gradient(145deg, #1e1b4b 0%, #1e3a8a 60%, #4c1d95 100%)',
  };

  // ======= INICIALIZACIÓN =======
  function init() {
    // Solo inicializar si no existe en localStorage (primera vez)
    if (!localStorage.getItem(KEYS.PRODUCTS)) {
      // Enriquecer productos con campos extra si no existen
      const enriched = DB.products.map(p => ({
        ...p,
        cost:          Math.round(p.variants[0]?.price * 0.45 || 0),
        imageGradient: BRAND_GRADIENTS[p.brandId] || BRAND_GRADIENTS['boss'],
        imageUrl:      '',
        visible:       true,
      }));
      localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(enriched));
    }

    if (!localStorage.getItem(KEYS.INVENTORY)) {
      localStorage.setItem(KEYS.INVENTORY, JSON.stringify(DB.inventory));
    }

    if (!localStorage.getItem(KEYS.CUSTOMERS)) {
      const enriched = DB.customers.map(c => ({
        ...c,
        instagramHandle: c.source === 'instagram' ? `@${c.name.split(' ')[0].toLowerCase()}` : '',
      }));
      localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(enriched));
    }

    if (!localStorage.getItem(KEYS.ORDERS)) {
      localStorage.setItem(KEYS.ORDERS, JSON.stringify(DB.orders));
    }

    // Sincronizar DB en memoria desde localStorage
    _syncDBFromStorage();
  }

  function _syncDBFromStorage() {
    const products  = getProducts();
    const inventory = getInventory();
    const customers = getCustomers();
    const orders    = getOrders();

    // Reemplazar arrays de DB en memoria
    if (products.length)  { DB.products.length  = 0; products.forEach(p  => DB.products.push(p));  }
    if (inventory.length) { DB.inventory.length = 0; inventory.forEach(i => DB.inventory.push(i)); }
    if (customers.length) { DB.customers.length = 0; customers.forEach(c => DB.customers.push(c)); }
    if (orders.length)    { DB.orders.length    = 0; orders.forEach(o    => DB.orders.push(o));    }
  }

  // ======= PRODUCTOS =======
  function getProducts() {
    try { return JSON.parse(localStorage.getItem(KEYS.PRODUCTS) || '[]'); }
    catch { return DB.products; }
  }

  function saveProducts(products) {
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
    DB.products.length = 0;
    products.forEach(p => DB.products.push(p));
  }

  function addProduct(product) {
    const products = getProducts();
    const enriched = {
      ...product,
      id:            product.id || `p${Date.now()}`,
      imageGradient: BRAND_GRADIENTS[product.brandId] || BRAND_GRADIENTS['boss'],
      visible:       true,
      cost:          product.cost || 0,
    };
    products.push(enriched);
    saveProducts(products);
    return enriched;
  }

  function updateProduct(id, updates) {
    const products = getProducts().map(p => p.id === id ? { ...p, ...updates } : p);
    saveProducts(products);
  }

  function deleteProduct(id) {
    saveProducts(getProducts().filter(p => p.id !== id));
  }

  // ======= INVENTARIO =======
  function getInventory() {
    try { return JSON.parse(localStorage.getItem(KEYS.INVENTORY) || '[]'); }
    catch { return DB.inventory; }
  }

  function saveInventory(inventory) {
    localStorage.setItem(KEYS.INVENTORY, JSON.stringify(inventory));
    DB.inventory.length = 0;
    inventory.forEach(i => DB.inventory.push(i));
  }

  function getVariantStock(variantId) {
    return getInventory()
      .filter(i => i.variantId === variantId)
      .reduce((s, i) => s + i.qty, 0);
  }

  function decrementStock(cartItems) {
    const inventory = getInventory();
    cartItems.forEach(item => {
      let remaining = item.qty;
      for (const inv of inventory) {
        if (inv.variantId !== item.variantId || remaining <= 0) continue;
        const dec = Math.min(inv.qty, remaining);
        inv.qty -= dec;
        remaining -= dec;
      }
    });
    saveInventory(inventory);
  }

  function addStock(variantId, locationId, qty) {
    const inventory = getInventory();
    const inv = inventory.find(i => i.variantId === variantId && i.locationId === locationId);
    if (inv) {
      inv.qty += qty;
    } else {
      inventory.push({ id: `i${Date.now()}`, variantId, locationId, qty, threshold: 3 });
    }
    saveInventory(inventory);
  }

  // ======= CLIENTES =======
  function getCustomers() {
    try { return JSON.parse(localStorage.getItem(KEYS.CUSTOMERS) || '[]'); }
    catch { return DB.customers; }
  }

  function saveCustomers(customers) {
    localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(customers));
    DB.customers.length = 0;
    customers.forEach(c => DB.customers.push(c));
  }

  function addCustomer(customer) {
    const customers = getCustomers();
    const newCustomer = {
      ...customer,
      id:     customer.id || `c${Date.now()}`,
      points: customer.points || 0,
      joined: customer.joined || new Date().toISOString(),
    };
    customers.push(newCustomer);
    saveCustomers(customers);
    return newCustomer;
  }

  function updateCustomer(id, updates) {
    const customers = getCustomers().map(c => c.id === id ? { ...c, ...updates } : c);
    saveCustomers(customers);
  }

  // ======= PEDIDOS =======
  function getOrders() {
    try { return JSON.parse(localStorage.getItem(KEYS.ORDERS) || '[]'); }
    catch { return DB.orders; }
  }

  function saveOrders(orders) {
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
    DB.orders.length = 0;
    orders.forEach(o => DB.orders.push(o));
  }

  function addOrder(order) {
    const orders = getOrders();
    const newOrder = {
      ...order,
      id:   order.id || `ORD-2025-${String(orders.length + 200).padStart(4,'0')}`,
      date: order.date || new Date().toISOString(),
      dustCoverCheck: false,
      packagingCheck: false,
    };
    orders.unshift(newOrder);
    saveOrders(orders);
    return newOrder;
  }

  // ======= CARRITO =======
  function getCart() {
    try { return JSON.parse(localStorage.getItem(KEYS.CART) || '[]'); }
    catch { return []; }
  }

  function saveCart(cart) {
    localStorage.setItem(KEYS.CART, JSON.stringify(cart));
  }

  function addToCart({ variantId, qty, productId, productName, variantLabel, price, imageGradient, brandId, dustCover }) {
    const cart = getCart();
    const existing = cart.find(i => i.variantId === variantId);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ variantId, qty, productId, productName, variantLabel, price, imageGradient, brandId, dustCover });
    }
    saveCart(cart);
    return cart;
  }

  function updateCartQty(variantId, qty) {
    if (qty < 1) return removeFromCart(variantId);
    const cart = getCart().map(i => i.variantId === variantId ? { ...i, qty } : i);
    saveCart(cart);
    return cart;
  }

  function removeFromCart(variantId) {
    const cart = getCart().filter(i => i.variantId !== variantId);
    saveCart(cart);
    return cart;
  }

  function clearCart() {
    localStorage.removeItem(KEYS.CART);
  }

  function getCartCount() {
    return getCart().reduce((s, i) => s + i.qty, 0);
  }

  function getCartTotal() {
    return getCart().reduce((s, i) => s + i.price * i.qty, 0);
  }

  // ======= UTILIDADES =======
  function getBrandGradient(brandId) {
    return BRAND_GRADIENTS[brandId] || BRAND_GRADIENTS['boss'];
  }

  function resetAll() {
    Object.values(KEYS).forEach(k => localStorage.removeItem(k));
    location.reload();
  }

  // Inicializar al cargar
  init();

  return {
    // Products
    getProducts, saveProducts, addProduct, updateProduct, deleteProduct,
    // Inventory
    getInventory, saveInventory, getVariantStock, decrementStock, addStock,
    // Customers
    getCustomers, saveCustomers, addCustomer, updateCustomer,
    // Orders
    getOrders, saveOrders, addOrder,
    // Cart
    getCart, saveCart, addToCart, updateCartQty, removeFromCart,
    clearCart, getCartCount, getCartTotal,
    // Utils
    getBrandGradient, BRAND_GRADIENTS, resetAll,
  };

})();

window.Store = Store;
