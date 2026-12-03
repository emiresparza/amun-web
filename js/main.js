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

  // Envío normal a FormSubmit (action del form): solo se valida aquí y se evita el doble envío.
  form.addEventListener('submit', (e) => {
    if (form.dataset.sending === '1' || !form.checkValidity()) {
      e.preventDefault();
      if (form.dataset.sending !== '1') form.reportValidity();
      return;
    }
    form.dataset.sending = '1';
    const nombre = (form.elements['Nombre'] && form.elements['Nombre'].value || '').trim();
    if (nombre && form.elements['_subject']) form.elements['_subject'].value = 'Nueva consulta web — ' + nombre;
    const btn = form.querySelector('button[type="submit"]');
    if (btn) btn.setAttribute('aria-disabled', 'true');
    if (successBox) successBox.style.display = 'block';
  });
  // Al volver con «atrás» (p. ej. desde el reCAPTCHA de FormSubmit) el form debe poder reenviarse.
  window.addEventListener('pageshow', () => {
    delete form.dataset.sending;
    const btn = form.querySelector('button[type="submit"]');
    if (btn) btn.removeAttribute('aria-disabled');
    if (successBox) successBox.style.display = 'none';
  });
}
