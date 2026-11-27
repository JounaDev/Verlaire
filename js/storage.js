/* ============================================================
   STORAGE.JS
   Módulo encargado de la persistencia de datos en localStorage.
   Centraliza todas las operaciones de lectura/escritura para
   que el resto de la aplicación no dependa directamente de la
   API de localStorage (principio de responsabilidad única).
   ============================================================ */

const STORAGE_KEYS = {
  CART: 'verlaire_cart',
};

/**
 * Obtiene el carrito guardado en localStorage.
 * @returns {Array} Lista de items del carrito. Vacío si no existe.
 */
function getCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CART);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error('Error al leer el carrito de localStorage:', error);
    return [];
  }
}

/**
 * Guarda el carrito completo en localStorage.
 * @param {Array} cart - Lista de items del carrito.
 */
function saveCart(cart) {
  try {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  } catch (error) {
    console.error('Error al guardar el carrito en localStorage:', error);
  }
}

/**
 * Limpia completamente el carrito guardado.
 */
function clearCartStorage() {
  localStorage.removeItem(STORAGE_KEYS.CART);
}

/**
 * Calcula el número total de unidades en el carrito.
 * @param {Array} cart
 * @returns {number}
 */
function getCartItemCount(cart) {
  return cart.reduce((total, item) => total + item.quantity, 0);
}
