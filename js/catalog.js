/* ============================================================
   CATALOG.JS
   Carga los productos desde products.json, renderiza las
   tarjetas en el grid del catálogo y conecta la barra de
   herramientas (filtros, búsqueda, ordenamiento).
   ============================================================ */

const CatalogPage = {
  allProducts: [],

  state: {
    category: 'all',
    query: '',
    sort: 'relevance',
  },

  async init() {
    const grid = document.querySelector('#product-grid');

    if (!grid) return; // Esta página no tiene catálogo

    await this.loadProducts();
    this.applyUrlParams();
    this.bindToolbar();
    this.render();
  },

  /**
   * Carga el archivo config/products.json.
   */
  async loadProducts() {
    try {
      const response = await fetch('config/products.json');

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      this.allProducts = await response.json();

      // Seguridad: aseguramos que sea un array
      if (!Array.isArray(this.allProducts)) {
        this.allProducts = [];
      }

    } catch (error) {
      console.error('Error al cargar products.json:', error);
      this.allProducts = [];
    }
  },

  /**
   * Lee parámetros de la URL (?categoria=hombre)
   * para preseleccionar un filtro.
   */
  applyUrlParams() {
    const params = new URLSearchParams(window.location.search);

    const category = params.get('categoria');

    if (category) {
      this.state.category = category;
    }
  },

  /**
   * Conecta los eventos de la barra de filtros,
   * búsqueda y orden.
   */
  bindToolbar() {

    /* ==========================================================
       FILTROS DE CATEGORÍA
       ========================================================== */

    document.querySelectorAll('.filter-tab').forEach((tab) => {

      if (tab.dataset.category === this.state.category) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }

      tab.addEventListener('click', () => {

        document
          .querySelectorAll('.filter-tab')
          .forEach((t) => t.classList.remove('active'));

        tab.classList.add('active');

        this.state.category = tab.dataset.category;

        this.render();
      });
    });


    /* ==========================================================
       BÚSQUEDA EN TIEMPO REAL
       ========================================================== */

    const searchInput = document.querySelector('#catalog-search');

    if (searchInput) {

      searchInput.addEventListener('input', (e) => {

        /*
         * Guardamos la búsqueda anterior antes de actualizarla.
         * Esto nos permite saber cuándo comienza realmente
         * una búsqueda.
         */
        const previousQuery = this.state.query;

        this.state.query = e.target.value;

        // Renderizamos los resultados
        this.render();


        /*
         * ======================================================
         * SCROLL AUTOMÁTICO
         *
         * Solo se ejecuta cuando el usuario pasa de:
         *
         *     búsqueda vacía
         *
         * a:
         *
         *     búsqueda con texto
         *
         * De esta forma NO hace scroll con cada letra.
         * ======================================================
         */

        const previousWasEmpty = !previousQuery.trim();
        const currentHasText = this.state.query.trim().length > 0;

        if (previousWasEmpty && currentHasText) {

          setTimeout(() => {

            const grid = document.querySelector('#product-grid');

            if (!grid) return;

            grid.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
            });

          }, 100);
        }
      });
    }


    /* ==========================================================
       ORDENAMIENTO
       ========================================================== */

    const sortSelect = document.querySelector('#sort-select');

    if (sortSelect) {

      sortSelect.addEventListener('change', (e) => {

        this.state.sort = e.target.value;

        this.render();
      });
    }
  },

  /**
   * Renderiza el grid de productos según el estado actual.
   */
  render() {

    const grid = document.querySelector('#product-grid');

    if (!grid) return;

    const results = FilterManager.apply(
      this.allProducts,
      this.state
    );


    /* ==========================================================
       SIN RESULTADOS
       ========================================================== */

    if (results.length === 0) {

      grid.innerHTML = `
        <div class="empty-state">
          <h3>No encontramos resultados</h3>
          <p>
            Intenta con otro término de búsqueda
            o explora otra categoría de nuestra colección.
          </p>
        </div>
      `;

      return;
    }


    /* ==========================================================
       RENDER PRODUCTOS
       ========================================================== */

    grid.innerHTML = results
      .map((p) => this.renderCard(p))
      .join('');


    /* ==========================================================
       REINICIALIZAR FUNCIONES VISUALES
       ========================================================== */

    initLazyImages();
    initScrollReveal();
    this.bindCardActions();
  },


  /**
   * Genera el HTML de una tarjeta de producto.
   *
   * @param {Object} p - Producto
   * @returns {string}
   */
  renderCard(p) {

    const outOfStock = p.stock <= 0;
    const lowStock = p.stock > 0 && p.stock <= 5;

    const newBadge = p.nuevo
      ? `<span class="badge badge-new">Nuevo</span>`
      : '';

    const categoryLabels = {
      hombre: 'Perfumes Hombre',
      mujer: 'Perfumes Mujer',
      ninos: 'Perfumes Niños',
    };


    return `
      <article class="product-card" data-reveal>

        <div class="product-card-image">

          ${newBadge}

          ${
            outOfStock
              ? '<span class="product-badge out-of-stock">Agotado</span>'
              : ''
          }

          <img
            src="${p.image}"
            alt="${p.name} - ${p.brand}"
            loading="lazy"
            width="600"
            height="800"
          >

        </div>


        <div class="product-card-body">

          <span class="product-card-category">
            ${categoryLabels[p.category] || p.category}
          </span>

          <h3 class="product-card-name">
            ${p.name}
          </h3>

          <span class="product-card-brand">
            ${p.brand} · ${p.size}
          </span>


          <div class="product-card-footer">

            <span class="product-card-price">
              ${formatPrice(p.price)}
            </span>

            <span class="product-card-availability ${lowStock ? 'low' : ''}">
              ${
                outOfStock
                  ? 'Sin stock'
                  : lowStock
                    ? `Solo ${p.stock} unidades`
                    : 'Disponible'
              }
            </span>

          </div>


          <div class="product-card-actions">

            <a
              href="producto.html?id=${p.id}"
              class="btn btn-primary"
            >
              Ver detalle
            </a>


            <button
              class="btn btn-gold btn-icon-only btn-add-cart"
              data-id="${p.id}"
              ${outOfStock ? 'disabled' : ''}
              aria-label="Añadir ${p.name} al carrito"
            >

              <svg viewBox="0 0 24 24">
                <circle cx="9" cy="21" r="1"/>
                <circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
              </svg>

            </button>

          </div>

        </div>

      </article>
    `;
  },


  /**
   * Conecta el botón "Añadir al carrito"
   * de cada tarjeta.
   */
  bindCardActions() {

    document
      .querySelectorAll('.btn-add-cart')
      .forEach((btn) => {

        btn.addEventListener('click', () => {

          const id = parseInt(
            btn.dataset.id,
            10
          );

          const product = this.allProducts.find(
            (p) => p.id === id
          );

          if (product) {

            CartManager.addItem(
              product,
              1
            );

            showToast(
              `${product.name} añadido al carrito`,
              '🛍'
            );
          }
        });
      });
  },
};


/* ============================================================
   INICIALIZACIÓN
   ============================================================ */

document.addEventListener(
  'DOMContentLoaded',
  () => {
    CatalogPage.init();
  }
);