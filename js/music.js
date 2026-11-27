/* ============================================================
   MUSIC.JS
   Carga products.json, filtra los perfumes con musicMatch.enabled
   y renderiza tarjetas con el reproductor embebido de Spotify.
   ============================================================ */

const MusicPage = {
  async init() {
    this.grid = document.querySelector('#music-grid');
    if (!this.grid) return;

    try {
      const res = await fetch('config/products.json');
      const products = await res.json();

      this.matches = products.filter(
        (p) => p.musicMatch && p.musicMatch.enabled
      );

      this.render();
    } catch (error) {
      console.error('Error al cargar Music:', error);
      this.grid.innerHTML = `
        <div class="empty-state">
          <h3>No se pudo cargar la sección Music</h3>
          <p>Intenta recargar la página.</p>
        </div>
      `;
    }
  },

  render() {
    if (!this.matches.length) {
      this.grid.innerHTML = `
        <div class="empty-state">
          <h3>Próximamente</h3>
          <p>Estamos preparando nuevas combinaciones de perfumes y canciones.</p>
        </div>
      `;
      return;
    }

    const categoryLabels = {
      hombre: 'Perfumes Hombre',
      mujer: 'Perfumes Mujer',
      ninos: 'Perfumes Niños',
    };

    this.grid.innerHTML = this.matches
      .map((p) => {
        const m = p.musicMatch;
        return `
          <article class="music-card" data-reveal>
            <div class="music-card-header">
              <div class="music-card-perfume-img">
                <img src="${p.image}" alt="${p.name}" loading="lazy" width="64" height="64">
              </div>
              <div class="music-card-perfume-info">
                <span class="eyebrow">${categoryLabels[p.category] || p.category}</span>
                <h3>${p.name}</h3>
                <p>${p.brand} · ${p.size}</p>
              </div>
            </div>

            <div class="music-card-pairing">
              <svg viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
              <span>${m.song} — ${m.artist}</span>
            </div>

            <div class="music-card-embed">
              <iframe
                src="${m.spotifyEmbedUrl}"
                width="100%"
                height="152"
                frameborder="0"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy">
              </iframe>
            </div>

            <div class="music-card-footer">
              <a href="producto.html?id=${p.id}" class="btn btn-primary">Ver fragancia</a>
            </div>
          </article>
        `;
      })
      .join('');

    initLazyImages();
    initScrollReveal();
  },
};

document.addEventListener('DOMContentLoaded', () => {
  MusicPage.init();
});
