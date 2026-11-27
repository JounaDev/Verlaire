/* ============================================================
   CART.JS
   Lógica de negocio del carrito de compras: agregar, eliminar,
   modificar cantidades y calcular totales. Usa storage.js para
   la persistencia. Expone funciones globales para ser
   utilizadas desde otras páginas (catálogo, producto, etc.)
   ============================================================ */

const CartManager = {
  /**
   * Agrega un producto al carrito o incrementa su cantidad si ya existe.
   * @param {Object} product - Producto a agregar (debe tener id, name, price, image, stock).
   * @param {number} quantity - Cantidad a agregar (default 1).
   */
  addItem(product, quantity = 1) {
    const cart = getCart();
    const existing = cart.find((item) => item.id === product.id);

    if (existing) {
      const newQty = existing.quantity + quantity;
      existing.quantity = Math.min(newQty, product.stock || newQty);
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        stock: product.stock,
        size: product.size || '',
        quantity: Math.min(quantity, product.stock || quantity),
      });
    }

    saveCart(cart);
    this.refreshCartBadge();
    return cart;
  },

  /**
   * Elimina un producto del carrito por su ID.
   * @param {number} productId
   */
  removeItem(productId) {
    let cart = getCart();
    cart = cart.filter((item) => item.id !== productId);
    saveCart(cart);
    this.refreshCartBadge();
    return cart;
  },

  /**
   * Actualiza la cantidad de un producto específico.
   * @param {number} productId
   * @param {number} quantity - Nueva cantidad (mínimo 1).
   */
  updateQuantity(productId, quantity) {
    const cart = getCart();
    const item = cart.find((i) => i.id === productId);
    if (item) {
      const max = item.stock || 99;
      item.quantity = Math.max(1, Math.min(quantity, max));
    }
    saveCart(cart);
    this.refreshCartBadge();
    return cart;
  },

  /**
   * Vacía completamente el carrito.
   */
  clearCart() {
    clearCartStorage();
    this.refreshCartBadge();
  },

  /**
   * Calcula el subtotal de un item (precio * cantidad).
   */
  getItemSubtotal(item) {
    return item.price * item.quantity;
  },

  /**
   * Calcula el total general del carrito.
   */
  getTotal() {
    const cart = getCart();
    return cart.reduce((total, item) => total + this.getItemSubtotal(item), 0);
  },

  /**
   * Actualiza el contador visual del carrito en la navbar.
   * Se ejecuta en cada cambio del carrito y al cargar cualquier página.
   */
  refreshCartBadge() {
    const cart = getCart();
    const count = getCartItemCount(cart);
    document.querySelectorAll('.cart-count').forEach((badge) => {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';
      // Pequeña animación de feedback
      badge.classList.remove('bump');
      requestAnimationFrame(() => badge.classList.add('bump'));
    });
  },
};

/**
 * Formatea un número como moneda en pesos colombianos (COP).
 * @param {number} value
 * @returns {string}
 */
function formatPrice(value) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

// Inicializa el contador del carrito en cada carga de página
document.addEventListener('DOMContentLoaded', () => {
  CartManager.refreshCartBadge();
});
