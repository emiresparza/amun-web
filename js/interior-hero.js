/**
 * interior-hero.js
 * Dispara la animación del hero en las páginas interiores (servicios, nosotros, contacto)
 * siguiendo el mismo patrón de doble requestAnimationFrame que home.js usa para el home-hero.
 *
 * Requisito: el .rep.hero NO debe tener is-visible en el HTML estático.
 * Este script lo agrega tras garantizar que los estilos iniciales ya se pintaron.
 */
(function () {
  'use strict';

  // Mismo helper ready() que usa animations.js — funciona aunque DOMContentLoaded
  // ya se haya disparado (scripts al final del <body>).
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  // Ajuste de viewBox responsive — idéntico al de home.js
  function adjustViewBox(stage) {
    if (!stage) return;
    if (window.innerWidth <= 600) {
      stage.setAttribute('viewBox', '450 0 2110 1440');
    } else if (window.innerWidth <= 999) {
      stage.setAttribute('viewBox', '250 0 2310 1440');
    } else {
      stage.setAttribute('viewBox', '0 0 2560 1440');
    }
  }

  ready(function () {
    var root = document.documentElement;

    // Solo actuar si el inline-script del <head> marcó js-ready
    if (!root.classList.contains('js-ready')) return;

    var hero = document.querySelector('.rep.hero');
    if (!hero) return;

    // El SVG lleva la clase .hero-stage en las 3 páginas interiores
    var stage = hero.querySelector('.hero-stage');

    // Responsive viewBox
    adjustViewBox(stage);
    window.addEventListener('resize', function () {
      adjustViewBox(stage);
    }, { passive: true });

    // Doble rAF: garantiza que el browser pinte al menos un frame con los
    // estilos iniciales (stroke-dashoffset: 1, opacity: 0) ANTES de agregar
    // is-visible, evitando que la animación arranque ya completada.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        hero.classList.add('is-visible');
      });
    });
  });
}());
