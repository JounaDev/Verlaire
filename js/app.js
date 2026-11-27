/* ============================================================
   APP.JS
   Funcionalidad global compartida en todas las páginas:
   - Comportamiento de la navbar (scroll, menú móvil)
   - Sistema de notificaciones tipo toast
   - Pantalla splash de bienvenida
   - Resaltado del enlace activo en el menú
   ============================================================ */

/* ---- Navbar: cambio de estilo al hacer scroll ---- */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  const handleScroll = () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else if (!navbar.classList.contains('solid')) {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll);
  handleScroll();

  // Menú hamburguesa (móvil)
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      toggle.classList.toggle('open');
      links.classList.toggle('open');
    });

    // Cierra el menú al seleccionar un enlace
    links.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        toggle.classList.remove('open');
        links.classList.remove('open');
      });
    });
  }
}

/* ---- Resalta el enlace activo según la página actual ---- */
function highlightActiveNav() {
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach((link) => {
    const href = link.getAttribute('href');
    if (href === current) {
      link.classList.add('active');
    }
  });
}

/* ============================================================
   SISTEMA DE NOTIFICACIONES (TOAST)
   ============================================================ */
let toastTimeout;

/**
 * Muestra una notificación temporal en la parte inferior de la pantalla.
 * @param {string} message - Mensaje a mostrar.
 * @param {string} icon - Carácter/emoji opcional para el ícono.
 */
function showToast(message, icon = '✓') {
  let toast = document.querySelector('.toast');

  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-icon">${icon}</span><span class="toast-message"></span>`;
    document.body.appendChild(toast);
  }

  toast.querySelector('.toast-icon').textContent = icon;
  toast.querySelector('.toast-message').textContent = message;

  toast.classList.add('show');

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 2800);
}

/* ============================================================
   PANTALLA SPLASH (solo en index.html)
   ============================================================ */
function initSplash() {
  const splash = document.querySelector('.splash');
  if (!splash) return;

  // Evita repetir el splash si el usuario navega de vuelta en la misma sesión
  const alreadyShown = sessionStorage.getItem('verlaire_splash_shown');

  if (alreadyShown) {
    splash.remove();
    document.body.classList.remove('splash-active');
    return;
  }

  document.body.classList.add('splash-active');

  setTimeout(() => {
    splash.classList.add('fade-out');
    setTimeout(() => {
      splash.remove();
      document.body.classList.remove('splash-active');
    }, 600);
  }, 2800);///1800); // Duración total menor a 2 segundos

  sessionStorage.setItem('verlaire_splash_shown', 'true');
}

/* ============================================================
   LAZY LOADING DE IMÁGENES
   Aplica fade-in cuando una imagen con [loading="lazy"] termina
   de cargar, para una transición suave.
   ============================================================ */
function initLazyImages() {
  document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
    if (img.complete) {
      img.classList.add('loaded');
    } else {
      img.addEventListener('load', () => img.classList.add('loaded'));
    }
  });
}

/* ============================================================
   ANIMACIONES AL HACER SCROLL (reveal on scroll)
   ============================================================ */
function initScrollReveal() {
  const elements = document.querySelectorAll('[data-reveal]');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  elements.forEach((el) => observer.observe(el));
}

/* ============================================================
   INICIALIZACIÓN GLOBAL
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initSplash();
  initNavbar();
  highlightActiveNav();
  initLazyImages();
  initScrollReveal();
});
