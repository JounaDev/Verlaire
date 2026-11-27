/* ============================================================
   CART-PAGE.JS
   Lógica específica de la página carrito.html: renderiza los
   items del carrito, gestiona controles de cantidad/eliminación,
   calcula totales, muestra métodos de pago y simula el checkout
   usando payments.js.
   ============================================================ */

const CartPage = {
  selectedMethod: 'wompi',

  init() {
    this.container = document.querySelector('#cart-container');
    if (!this.container) return;

    this.render();
    this.bindModal();
  },

  /**
   * Renderiza el contenido principal del carrito (items + resumen
   * o estado vacío).
   */
  render() {
    const cart = getCart();

    if (!cart.length) {
      this.container.innerHTML = `
        <div class="cart-empty">
          <svg viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/></svg>
          <h3>Tu carrito está vacío</h3>
          <p>Explora nuestro catálogo y descubre la fragancia perfecta para ti.</p>
          <a href="catalogo.html" class="btn btn-primary">Ir al catálogo</a>
        </div>
      `;
      return;
    }

    this.container.innerHTML = `
      <div class="cart-layout">
        <div class="cart-items">
          ${cart.map((item) => this.renderItem(item)).join('')}
        </div>
        ${this.renderSummary(cart)}
      </div>
    `;

    this.bindItemActions();
    this.bindSummaryActions();
  },

  /**
   * Renderiza una tarjeta individual de producto en el carrito.
   */
  renderItem(item) {
    const subtotal = CartManager.getItemSubtotal(item);
    const max = item.stock || 99;

    return `
      <div class="cart-item" data-id="${item.id}">
        <div class="cart-item-image">
          <img src="${item.image}" alt="${item.name}" loading="lazy" width="100" height="120">
        </div>
        <div class="cart-item-info">
          <h3>${item.name}</h3>
          <p>${item.size || ''}</p>
          <span class="cart-item-price">${formatPrice(subtotal)}</span>
        </div>
        <div class="cart-item-controls">
          <div class="cart-item-quantity">
            <button type="button" class="qty-minus" aria-label="Disminuir cantidad">−</button>
            <input type="number" class="qty-input" value="${item.quantity}" min="1" max="${max}" aria-label="Cantidad">
            <button type="button" class="qty-plus" aria-label="Aumentar cantidad">+</button>
          </div>
          <button type="button" class="cart-item-remove">Eliminar</button>
        </div>
      </div>
    `;
  },

  /**
   * Renderiza el resumen del pedido, métodos de pago y acciones.
   */
  renderSummary(cart) {
    const total = CartManager.getTotal();
    const shipping = total >= 200000 || total === 0 ? 0 : 12000;
    const grandTotal = total + shipping;

    const methods = PaymentManager.getAvailableMethods();
    const methodIcons = {
      wompi: '💳',
      nequi: '📱',
      pse: '🏦',
      card: '💰',
    };

    return `
      <aside class="cart-summary">
        <h3>Resumen del pedido</h3>
        <div class="cart-summary-row">
          <span>Subtotal</span>
          <span>${formatPrice(total)}</span>
        </div>
        <div class="cart-summary-row muted">
          <span>Envío</span>
          <span>${shipping === 0 ? 'Gratis' : formatPrice(shipping)}</span>
        </div>
        <div class="cart-summary-row total">
          <span>Total</span>
          <span>${formatPrice(grandTotal)}</span>
        </div>

        <div class="payment-methods">
          <h4>Método de pago</h4>
          <div class="payment-options">
            ${methods.map((m, i) => `
              <label class="payment-option ${i === 0 ? 'selected' : ''}">
                <input type="radio" name="payment-method" value="${m.id}" ${i === 0 ? 'checked' : ''}>
                <span>${methodIcons[m.id] || '💳'} ${m.label}</span>
              </label>
            `).join('')}
          </div>
        </div>

        <div class="cart-actions">
          <button type="button" class="btn btn-primary" id="checkout-btn">Finalizar compra</button>
          <button type="button" class="btn btn-outline" id="clear-cart-btn">Vaciar carrito</button>
        </div>
      </aside>
    `;
  },

  /**
   * Conecta los botones de cantidad y eliminación de cada item.
   */
  bindItemActions() {
    this.container.querySelectorAll('.cart-item').forEach((el) => {
      const id = parseInt(el.dataset.id, 10);
      const input = el.querySelector('.qty-input');

      el.querySelector('.qty-minus').addEventListener('click', () => {
        const newQty = Math.max(1, parseInt(input.value, 10) - 1);
        CartManager.updateQuantity(id, newQty);
        this.render();
      });

      el.querySelector('.qty-plus').addEventListener('click', () => {
        const max = parseInt(input.max, 10) || 99;
        const newQty = Math.min(max, parseInt(input.value, 10) + 1);
        CartManager.updateQuantity(id, newQty);
        this.render();
      });

      input.addEventListener('change', () => {
        const max = parseInt(input.max, 10) || 99;
        let value = parseInt(input.value, 10) || 1;
        value = Math.max(1, Math.min(value, max));
        CartManager.updateQuantity(id, value);
        this.render();
      });

      el.querySelector('.cart-item-remove').addEventListener('click', () => {
        CartManager.removeItem(id);
        showToast('Producto eliminado del carrito', '🗑️');
        this.render();
      });
    });
  },

  /**
   * Conecta los botones del resumen: vaciar carrito, selección de
   * método de pago y checkout.
   */
  bindSummaryActions() {
    const clearBtn = this.container.querySelector('#clear-cart-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        CartManager.clearCart();
        showToast('Carrito vaciado', '🧹');
        this.render();
      });
    }

    this.container.querySelectorAll('.payment-option').forEach((label) => {
      label.addEventListener('click', () => {
        this.container.querySelectorAll('.payment-option').forEach((l) => l.classList.remove('selected'));
        label.classList.add('selected');
        this.selectedMethod = label.querySelector('input').value;
      });
    });

    const checkoutBtn = this.container.querySelector('#checkout-btn');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        document.getElementById('buyer-modal').classList.add('open');
      });
    }
  },

  /**
   * Inicia el proceso de pago simulado y controla el modal.
   */
  async startCheckout() {
    const cart = getCart();
    if (!cart.length) return;

    const modal = document.querySelector('#checkout-modal');
    const modalBox = document.querySelector('#modal-box');
    const icon = document.querySelector('#modal-icon');
    const title = document.querySelector('#modal-title');
    const message = document.querySelector('#modal-message');
    const closeBtn = document.querySelector('#modal-close');

    // Estado "procesando"
    modalBox.classList.remove('error');
    modalBox.classList.add('processing');
    icon.innerHTML = '<div class="spinner"></div>';
    title.textContent = 'Procesando pago...';
    message.textContent = 'Estamos confirmando tu pedido con el método de pago seleccionado.';
    closeBtn.style.display = 'none';
    modal.classList.add('open');

    const order = {
      items: cart,
      total: CartManager.getTotal(),
      buyer: this.buyer,


    };

    const result = await PaymentManager.checkout(this.selectedMethod, order);

    modalBox.classList.remove('processing');

    if (result.success) {
      icon.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>';
      title.textContent = '¡Pago exitoso!';
      message.textContent = `${result.message} Referencia: ${result.reference}`;
      CartManager.clearCart();

      const itemsText = cart.map(i => `- ${i.name} x${i.quantity}`).join('%0A');
      const buyer = order.buyer;
      const waMsg = `Hola%2C%20confirmo%20mi%20pedido%3A%0A${itemsText}%0A%0ANombre%3A%20${encodeURIComponent(buyer.name)}%0ATel%C3%A9fono%3A%20${encodeURIComponent(buyer.phone)}%0ADirecci%C3%B3n%3A%20${encodeURIComponent(buyer.address)}%0ANotas%3A%20${encodeURIComponent(buyer.notes || 'N/A')}`;
      window.open(`https://wa.me/ 3504977243?text=${waMsg}`, '_blank');
    } else {
      icon.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg>';
      title.textContent = 'No se pudo procesar el pago';
      message.textContent = result.message;
      modalBox.classList.add('error');
    }

    closeBtn.style.display = 'inline-block';
  },

  /**
   * Conecta el cierre del modal de checkout.
   */
  bindModal() {
    document.getElementById('buyer-modal-close').addEventListener('click', () => {
      document.getElementById('buyer-modal').classList.remove('open');
    });

    document.getElementById('checkout-modal-close-x').addEventListener('click', () => {
      modal.classList.remove('open');
      this.render();
    });
    const modal = document.querySelector('#checkout-modal');
    const closeBtn = document.querySelector('#modal-close');

    closeBtn.addEventListener('click', () => {
      modal.classList.remove('open');
      this.render();
    });

    document.getElementById('buyer-continue-btn').addEventListener('click', () => {
      const name = document.getElementById('ck-name').value.trim();
      const phone = document.getElementById('ck-phone').value.trim();
      const address = document.getElementById('ck-address').value.trim();

      if (!name || !phone || !address) {
        showToast('Completa nombre, teléfono y dirección', '⚠️');
        return;
      }

      this.buyer = {
        name, phone, address,
        email: document.getElementById('ck-email').value.trim(),
        notes: document.getElementById('ck-notes').value.trim(),
      };

      document.getElementById('buyer-modal').classList.remove('open');
      this.startCheckout();
    });
  },
};

document.addEventListener('DOMContentLoaded', () => {
  CartPage.init();
});
