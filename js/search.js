/* ============================================================
   SEARCH.JS
   Verlaire — Búsqueda inteligente del catálogo

   Funciones:
   - Búsqueda por nombre
   - Búsqueda por marca
   - Búsqueda por categoría
   - Búsqueda por descripción
   - Ignora mayúsculas
   - Ignora tildes
   - Soporta múltiples palabras
   - Scroll suave hacia los resultados
   ============================================================ */

const SearchManager = {

  /* ============================================================
     CONFIGURACIÓN
     ============================================================ */

  config: {
    inputSelector: '#catalog-search',
    resultsSelector: '#product-grid',

    scroll: {
      enabled: true,
      behavior: 'smooth',
      block: 'start',
      delay: 100,
    },
  },


  /* ============================================================
     NORMALIZAR TEXTO
     ============================================================ */

  normalize(text) {
    return String(text ?? '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  },


  /* ============================================================
     CATEGORÍAS
     ============================================================ */

  categoryLabel(category) {

    const map = {
      hombre: 'perfumes hombre caballero masculino',
      mujer: 'perfumes mujer dama femenino',
      ninos: 'perfumes ninos niños infantil',
    };

    const normalized = this.normalize(category);

    return map[normalized] || normalized;
  },


  /* ============================================================
     CREAR TEXTO BUSCABLE
     ============================================================ */

  getSearchText(product) {

    if (!product || typeof product !== 'object') {
      return '';
    }

    return this.normalize([
      product.name,
      product.brand,
      this.categoryLabel(product.category),
      product.description,
    ].join(' '));
  },


  /* ============================================================
     COMPROBAR SI EL PRODUCTO COINCIDE
     ============================================================ */

  matches(product, query) {

    const normalizedQuery = this.normalize(query);

    if (!normalizedQuery) {
      return true;
    }

    const searchText = this.getSearchText(product);

    /*
      Permite:

      "dior"
      "dior hombre"
      "perfume hombre"
      "dior floral mujer"

      Todas las palabras deben aparecer.
    */

    const words = normalizedQuery
      .split(' ')
      .filter(Boolean);

    return words.every(word =>
      searchText.includes(word)
    );
  },


  /* ============================================================
     FILTRAR PRODUCTOS
     ============================================================ */

  filter(products, query) {

    if (!Array.isArray(products)) {
      return [];
    }

    const normalizedQuery = this.normalize(query);

    // Sin búsqueda = mostrar todo
    if (!normalizedQuery) {
      return [...products];
    }

    return products.filter(product =>
      this.matches(product, normalizedQuery)
    );
  },


  /* ============================================================
     SCROLL HACIA LOS RESULTADOS
     ============================================================ */

  scrollToResults() {

    if (!this.config.scroll.enabled) {
      return;
    }

    const results = document.querySelector(
      this.config.resultsSelector
    );

    if (!results) {
      return;
    }

    setTimeout(() => {

      results.scrollIntoView({
        behavior: this.config.scroll.behavior,
        block: this.config.scroll.block,
      });

    }, this.config.scroll.delay);
  },


  /* ============================================================
     BUSCAR
     ============================================================ */

  search(products, query) {

    const results = this.filter(products, query);

    const hasQuery = this.normalize(query).length > 0;

    /*
      Solo hacemos scroll cuando el usuario
      realmente está buscando algo.
    */

    if (hasQuery) {
      this.scrollToResults();
    }

    return results;
  },


  /* ============================================================
     CONTAR RESULTADOS
     ============================================================ */

  count(products, query) {
    return this.filter(products, query).length;
  },


  /* ============================================================
     MENSAJE DE RESULTADOS
     ============================================================ */

  resultMessage(products, query) {

    const count = this.count(products, query);

    if (count === 0) {
      return 'No se encontraron productos';
    }

    if (count === 1) {
      return '1 producto encontrado';
    }

    return `${count} productos encontrados`;
  },


  /* ============================================================
     LIMPIAR BÚSQUEDA
     ============================================================ */

  clear() {

    const input = document.querySelector(
      this.config.inputSelector
    );

    if (input) {
      input.value = '';
      input.focus();
    }
  },

};