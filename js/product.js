/* ============================================================
   PRODUCT.JS
   Carga el producto correspondiente al ID en la URL, renderiza
   la galería, información, selector de cantidad y acciones
   (añadir al carrito, compartir por WhatsApp).
   ============================================================ */

const ProductPage = {
  product: null,
  quantity: 1,
  allProducts: [],

  async init() {
    const container = document.querySelector('#product-detail');
    if (!container) return;

    const id = parseInt(new URLSearchParams(window.location.search).get('id'), 10);

    try {
      const response = await fetch('config/products.json');
      this.allProducts = await response.json();
    } catch (error) {
      console.error('Error al cargar products.json:', error);
      this.allProducts = [];
    }

    this.product = this.allProducts.find((p) => p.id === id);

    if (!this.product) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>Producto no encontrado</h3>
          <p>El producto que buscas no existe o ya no está disponible.</p>
          <a href="catalogo.html" class="btn btn-primary" style="margin-top:1.5rem;">Volver al catálogo</a>
        </div>
      `;
      const titleEl = document.querySelector('#product-title');
      if (titleEl) titleEl.textContent = 'Producto no encontrado';
      const crumbEl = document.querySelector('#product-breadcrumb');
      if (crumbEl) crumbEl.textContent = 'No encontrado';
      const relatedEl = document.querySelector('#related-products');
      if (relatedEl) relatedEl.style.display = 'none';
      return;
    }

    this.render();
    this.renderRelated();
  },

  /**
   * Renderiza toda la información del producto en el DOM.
   */
  render() {
    const p = this.product;
    document.title = `${p.name} | Verlaire`;

    const categoryLabels = {
      hombre: 'Perfumes Hombre',
      mujer: 'Perfumes Mujer',
      ninos: 'Perfumes Niños',
    };

    const titleEl = document.querySelector('#product-title');
    if (titleEl) titleEl.textContent = p.name;
    const crumbEl = document.querySelector('#product-breadcrumb');
    if (crumbEl) crumbEl.textContent = p.name;

    const outOfStock = p.stock <= 0;
    const lowStock = p.stock > 0 && p.stock <= 5;
    const stockClass = outOfStock ? 'out' : lowStock ? 'low' : '';
    const stockLabel = outOfStock
      ? 'Sin disponibilidad'
      : lowStock
      ? `Últimas ${p.stock} unidades`
      : `${p.stock} unidades disponibles`;

    const images = p.images && p.images.length ? p.images : [p.image];

    document.querySelector('#product-detail').innerHTML = `
      <div class="product-layout">
        <div class="product-gallery">
          <div class="product-gallery-main">
            <img id="main-image" src="${images[0]}" alt="${p.name}" loading="lazy" width="600" height="800">
          </div>
          ${images.length > 1 ? `
            <div class="product-gallery-thumbs">
              ${images.map((img, i) => `
                <button class="${i === 0 ? 'active' : ''}" data-img="${img}" aria-label="Ver imagen ${i + 1} de ${p.name}">
                  <img src="${img}" alt="" loading="lazy">
                </button>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <div class="product-info">
          <span class="eyebrow">${categoryLabels[p.category] || p.category}</span>
          <h1>${p.name}</h1>
          <p class="product-brand-line">${p.brand} · ${p.size}</p>
          <p class="product-price">${formatPrice(p.price)}</p>

          <span class="product-stock ${stockClass}">
            <span class="product-stock-dot"></span>
            ${stockLabel}
          </span>

          <p class="product-description">${p.description}</p>

          ${p.notes && p.notes.length ? `
            <div class="product-notes">
              ${p.notes.map((note) => `<span>${note}</span>`).join('')}
            </div>
          ` : ''}

          <div class="quantity-selector">
            <button id="qty-minus" aria-label="Disminuir cantidad">−</button>
            <input type="number" id="qty-input" value="1" min="1" max="${p.stock || 1}" aria-label="Cantidad">
            <button id="qty-plus" aria-label="Aumentar cantidad">+</button>
          </div>

          <div class="product-actions">
            <button id="add-to-cart" class="btn btn-gold" ${outOfStock ? 'disabled' : ''}>
              ${outOfStock ? 'Sin stock' : 'Añadir al carrito'}
            </button>
            <a href="carrito.html" class="btn btn-primary">Ir al carrito</a>
          </div>

          <div class="product-share">
            <span>Compartir:</span>
            <a id="whatsapp-share" target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24"><path d="M17.6 6.32A8.86 8.86 0 0012.05 4a8.94 8.94 0 00-7.74 13.4L3 21l3.72-1.27a8.93 8.93 0 004.32 1.1h.01a8.94 8.94 0 008.93-8.93 8.86 8.86 0 00-2.38-5.58zm-5.55 13.7h-.01a7.42 7.42 0 01-3.79-1.04l-.27-.16-2.81.96.94-2.74-.18-.28a7.4 7.4 0 01-1.14-3.95 7.43 7.43 0 1112.7 5.25 7.38 7.38 0 01-5.44 1.96zm4.07-5.56c-.22-.11-1.32-.65-1.52-.73-.2-.07-.35-.11-.5.11-.15.22-.57.73-.7.88-.13.15-.26.16-.48.05-.22-.11-.93-.34-1.77-1.1-.65-.58-1.09-1.3-1.22-1.52-.13-.22-.01-.34.11-.45.11-.11.25-.28.37-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.03-.41-.07-.11-.5-1.21-.69-1.66-.18-.43-.37-.37-.5-.38-.13 0-.28-.01-.43-.01-.15 0-.39.06-.6.28-.21.22-.8.78-.8 1.9 0 1.12.82 2.2.93 2.35.11.15 1.55 2.36 3.76 3.21 1.86.72 2.24.58 2.64.54.4-.04 1.32-.54 1.5-1.06.19-.52.19-.97.13-1.06-.06-.1-.22-.16-.44-.27z"/></svg>
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    `;

    initLazyImages();
    this.bindActions();
  },

  /**
   * Conecta los eventos interactivos: galería, cantidad, carrito, WhatsApp.
   */
  bindActions() {
    const p = this.product;

    // Galería de miniaturas
    document.querySelectorAll('.product-gallery-thumbs button').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelector('#main-image').src = btn.dataset.img;
        document.querySelectorAll('.product-gallery-thumbs button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // Selector de cantidad
    const qtyInput = document.querySelector('#qty-input');
    const max = p.stock || 1;

    document.querySelector('#qty-minus').addEventListener('click', () => {
      this.quantity = Math.max(1, this.quantity - 1);
      qtyInput.value = this.quantity;
    });

    document.querySelector('#qty-plus').addEventListener('click', () => {
      this.quantity = Math.min(max, this.quantity + 1);
      qtyInput.value = this.quantity;
    });

    qtyInput.addEventListener('change', () => {
      let val = parseInt(qtyInput.value, 10) || 1;
      val = Math.max(1, Math.min(max, val));
      this.quantity = val;
      qtyInput.value = val;
    });

    // Añadir al carrito
    const addBtn = document.querySelector('#add-to-cart');
    if (addBtn && !addBtn.disabled) {
      addBtn.addEventListener('click', () => {
        CartManager.addItem(p, this.quantity);
        showToast(`${this.quantity} x ${p.name} añadido al carrito`, '🛍');
      });
    }

    // Compartir por WhatsApp
    const shareLink = document.querySelector('#whatsapp-share');
    if (shareLink) {
      const message = `¡Mira este perfume! ${p.name} -- ${p.brand} - llevatelo Por solo:  ${formatPrice(p.price)}" COP". ${window.location.href} Y lucelo con todas las personas a tu alrededor!!`;
      shareLink.href = `https://wa.me/?text=${encodeURIComponent(message)}`;
    }
  },

  /**
   * Renderiza una sección de productos relacionados (misma categoría).
   */
  renderRelated() {
    const related = this.allProducts
      .filter((p) => p.category === this.product.category && p.id !== this.product.id)
      .slice(0, 4);

    const section = document.querySelector('#related-products');
    if (!section || related.length === 0) return;

    const categoryLabels = {
      hombre: 'Perfumes Hombre',
      mujer: 'Perfumes Mujer',
      ninos: 'Perfumes Niños',
    };

    section.querySelector('.product-grid').innerHTML = related.map((p) => {
      const outOfStock = p.stock <= 0;
      return `
        <article class="product-card" data-reveal>
          <div class="product-card-image">
            ${outOfStock ? '<span class="product-badge out-of-stock">Agotado</span>' : ''}
            <img src="${p.image}" alt="${p.name} - ${p.brand}" loading="lazy" width="600" height="800">
          </div>
          <div class="product-card-body">
            <span class="product-card-category">${categoryLabels[p.category] || p.category}</span>
            <h3 class="product-card-name">${p.name}</h3>
            <span class="product-card-brand">${p.brand} · ${p.size}</span>
            <div class="product-card-footer">
              <span class="product-card-price">${formatPrice(p.price)}</span>
            </div>
            <div class="product-card-actions">
              <a href="producto.html?id=${p.id}" class="btn btn-primary">Ver detalle</a>
            </div>
          </div>
        </article>
      `;
    }).join('');

    initLazyImages();
    initScrollReveal();
  },
};

document.addEventListener('DOMContentLoaded', () => {
  ProductPage.init();
});
