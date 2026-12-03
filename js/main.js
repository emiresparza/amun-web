/**
 * AMÜN ARQUITECTURA — Main JavaScript
 * Interacciones de navegación, responsive menu y control general.
 */

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initFormInteractions();
  initBackToTop();
});

/**
 * Menú móvil hamburguesa
 */
function initMobileMenu() {
  const header = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!hamburger || !mobileMenu) return;

  const closeMenu = () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Cerrar al clickear cualquier link
  const links = mobileMenu.querySelectorAll('a');
  links.forEach(link => link.addEventListener('click', closeMenu));

  // Cerrar al clickear fuera del navbar flotante
  document.addEventListener('click', (event) => {
    if (hamburger.classList.contains('open') && header && !header.contains(event.target)) {
      closeMenu();
    }
  });

  // Cerrar al pasar a escritorio
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1000 && hamburger.classList.contains('open')) {
      closeMenu();
    }
  }, { passive: true });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && hamburger.classList.contains('open')) {
      closeMenu();
      hamburger.focus();
    }
  });
}

function initBackToTop() {
  const button = document.querySelector('.back-to-top');
  if (!button) return;
  const update = () => button.classList.toggle('is-visible', window.scrollY > 400);
  window.addEventListener('scroll', update, { passive: true });
  button.addEventListener('click', (event) => {
    event.preventDefault();
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  });
  update();
}

/**
 * Manejo de formulario de contacto
 */
function initFormInteractions() {
  const form = document.getElementById('contactForm');
  const successBox = document.getElementById('formSuccess');
  if (!form) return;

  // Envío normal a FormSubmit (action del form): solo se bloquea si hay campos inválidos.
  form.addEventListener('submit', (e) => {
    if (!form.checkValidity()) {
      e.preventDefault();
      form.reportValidity();
      return;
    }

    if (successBox) {
      successBox.style.display = 'block';
      successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });
}
