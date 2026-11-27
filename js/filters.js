/* ============================================================
   FILTERS.JS
   Verlaire — Filtrado, búsqueda, ordenamiento y navegación
   del catálogo.
   ============================================================ */

const FilterManager = {

  /* ============================================================
     SCROLL HACIA LOS PRODUCTOS
     ============================================================ */

  /**
   * Desplaza suavemente la pantalla hasta el catálogo.
   *
   * Se utiliza al seleccionar una categoría.
   */
  scrollToProducts() {

    const grid = document.querySelector('#product-grid');

    if (!grid) return;

    setTimeout(() => {

      const rect = grid.getBoundingClientRect();

      const scrollTop =
        window.scrollY ||
        window.pageYOffset ||
        document.documentElement.scrollTop ||
        0;

      /*
       * Espacio superior para evitar que el contenido
       * quede pegado al borde o debajo del navbar.
       */
      const offset = 30;

      window.scrollTo({
        top: scrollTop + rect.top - offset,
        behavior: 'smooth',
      });

    }, 150);
  },


  /* ============================================================
     FILTRADO POR CATEGORÍA
     ============================================================ */

  byCategory(products, category) {

    if (!Array.isArray(products)) {
      return [];
    }

    const normalizedCategory = String(
      category || 'all'
    )
      .trim()
      .toLowerCase();


    if (
      !normalizedCategory ||
      normalizedCategory === 'all'
    ) {
      return [...products];
    }


    return products.filter((product) => {

      if (!product) {
        return false;
      }

      return String(
        product.category || ''
      )
        .trim()
        .toLowerCase() === normalizedCategory;

    });
  },


  /* ============================================================
     ORDENAMIENTO
     ============================================================ */

  sort(products, criteria) {

    if (!Array.isArray(products)) {
      return [];
    }

    const sorted = [...products];

    const normalizedCriteria = String(
      criteria || 'relevance'
    )
      .trim()
      .toLowerCase();


    switch (normalizedCriteria) {

      case 'price-asc':

        return sorted.sort((a, b) => {

          const priceA = Number(a?.price);
          const priceB = Number(b?.price);

          return (
            (Number.isFinite(priceA) ? priceA : 0) -
            (Number.isFinite(priceB) ? priceB : 0)
          );
        });


      case 'price-desc':

        return sorted.sort((a, b) => {

          const priceA = Number(a?.price);
          const priceB = Number(b?.price);

          return (
            (Number.isFinite(priceB) ? priceB : 0) -
            (Number.isFinite(priceA) ? priceA : 0)
          );
        });


      case 'name-asc':

        return sorted.sort((a, b) => {

          const nameA = String(
            a?.name || ''
          );

          const nameB = String(
            b?.name || ''
          );

          return nameA.localeCompare(
            nameB,
            'es',
            {
              sensitivity: 'base',
              numeric: true,
            }
          );
        });


      case 'relevance':
      default:

        return sorted;
    }
  },


  /* ============================================================
     APLICAR FILTROS
     ============================================================ */

  apply(allProducts, state = {}) {

    if (!Array.isArray(allProducts)) {
      return [];
    }

    const category =
      state?.category || 'all';

    const query =
      String(state?.query || '').trim();

    const sortCriteria =
      state?.sort || 'relevance';


    /* ==========================================================
       1. CATEGORÍA
       ========================================================== */

    let result = this.byCategory(
      allProducts,
      category
    );


    /* ==========================================================
       2. BÚSQUEDA
       ========================================================== */

    if (
      query &&
      typeof SearchManager !== 'undefined' &&
      typeof SearchManager.filter === 'function'
    ) {

      result = SearchManager.filter(
        result,
        query
      );
    }


    /* ==========================================================
       3. ORDENAMIENTO
       ========================================================== */

    result = this.sort(
      result,
      sortCriteria
    );


    /* ==========================================================
       4. SCROLL DE CATEGORÍA
       ========================================================== */

    /*
     * El scroll solamente ocurre cuando existe una categoría
     * diferente de "all".
     *
     * No se ejecuta por búsqueda.
     * No se ejecuta por ordenamiento.
     */

    if (
      category &&
      category !== 'all'
    ) {

      this.scrollToProducts();
    }


    return result;
  },


  /* ============================================================
     CONTAR RESULTADOS
     ============================================================ */

  count(allProducts, state = {}) {

    return this.apply(
      allProducts,
      state
    ).length;
  },


  /* ============================================================
     COMPROBAR RESULTADOS
     ============================================================ */

  hasResults(allProducts, state = {}) {

    return this.count(
      allProducts,
      state
    ) > 0;
  },


  /* ============================================================
     PRIMER RESULTADO
     ============================================================ */

  first(allProducts, state = {}) {

    const results = this.apply(
      allProducts,
      state
    );

    return results[0] || null;
  },


  /* ============================================================
     RESET
     ============================================================ */

  reset(allProducts) {

    if (!Array.isArray(allProducts)) {
      return [];
    }

    return [...allProducts];
  },


  /* ============================================================
     ESTADO INICIAL
     ============================================================ */

  defaultState() {

    return {
      category: 'all',
      query: '',
      sort: 'relevance',
    };
  },

};