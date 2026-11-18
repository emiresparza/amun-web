/**
 * AMUN ARQUITECTURA — Animaciones de entrada
 *
 * - Cada sección (.rep y footer) recibe .in al entrar en pantalla → floración de color del fondo.
 * - Cada pieza (bloque de texto, botón, columna, ícono, divisor…) recibe .on al entrar en pantalla.
 *   Las piezas de una misma fila se escalonan de izquierda a derecha; las que ya se ven al cargar
 *   la página entran en secuencia (hero).
 * - Las piezas se etiquetan solas por selector: no hace falta tocar el HTML para agregar textos.
 * Estilos en css/animations.css.
 */
(function () {
  'use strict';
  window.__amunAnim = true;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  // Sub-piezas que se animan por separado dentro de un bloque .abs
  var SUB = '.eyebrow, .h, .p, .btn, .btn-row, .cargo, .faq-item, .f-row, .f-group, .f-check, ' +
            '.form-btns, .f-note, .side-card, .side-step, .side-title, .side-wa, .side-num, .side-hours, ' +
            '.price-card__tag, .price-card__amount, .price-card li, cite, .quote-card p, ' +
            '.situ-col > *, .svc > *, .pilar > *, .metric, .trust-item, .pasos-m > div';

  function ready(fn) {
    if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    if (!('IntersectionObserver' in window)) { root.classList.remove('js-ready'); return; }

    var units = [];

    // 1. Titulares: envolver cada línea para la máscara
    document.querySelectorAll('.h .line').forEach(function (line, i, all) {
      var span = document.createElement('span');
      span.className = 'li';
      while (line.firstChild) span.appendChild(line.firstChild);
      line.appendChild(span);
    });
    document.querySelectorAll('.h').forEach(function (h) {
      h.querySelectorAll('.line > .li').forEach(function (li, i) { li.style.setProperty('--li', i); });
    });

    // 2. Trazos: todos los íconos de línea, destellos y flechas
    document.querySelectorAll('svg.ico, svg.spark, .paso-arrow').forEach(function (svg) {
      svg.setAttribute('data-draw', '');
      svg.querySelectorAll('path, line, polyline, circle, rect, polygon').forEach(function (s) {
        s.setAttribute('pathLength', '1');
      });
    });

    // 3. Secciones y piezas
    var sections = document.querySelectorAll('.rep, footer.footer');
    sections.forEach(function (sec) {
      if (getComputedStyle(sec).backgroundImage !== 'none') sec.setAttribute('data-bloom', '');

      Array.prototype.forEach.call(sec.children, function (el) {
        if (el.matches('.m-only')) { units.push(el); return; }
        if (sec.tagName === 'FOOTER') { el.setAttribute('data-a', 'fade'); units.push(el); return; }
        if (!el.matches('.abs')) return;

        if (el.matches('.vdiv, .h, .nota, .quote-mark, svg')) {
          if (el.matches('.nota')) el.setAttribute('data-a', 'write');
          units.push(el);
          return;
        }
        var subs = el.querySelectorAll(SUB);
        // quedarse solo con las sub-piezas que no están dentro de otra sub-pieza ya elegida
        var picked = Array.prototype.filter.call(subs, function (s) {
          var p = s.parentElement.closest(SUB);
          return !p || !el.contains(p) || p === el;
        });
        if (el.matches('.situ-col, .svc, .pilar, .metric, .trust-item')) picked = [el];
        if (!picked.length) picked = [el];
        picked.forEach(function (s) {
          if (!s.matches('.h')) s.setAttribute('data-a', 'up');
          units.push(s);
        });
      });
    });

    // 4. Retrasos: las piezas visibles al cargar entran en secuencia; el resto, escalonadas por fila
    var vh = window.innerHeight;
    var initial = [], later = [];
    units.forEach(function (u) {
      var r = u.getBoundingClientRect();
      u.__top = r.top + window.scrollY;
      u.__left = r.left;
      (r.top < vh * 0.9 ? initial : later).push(u);
    });
    initial.sort(function (a, b) { return (a.__top - b.__top) || (a.__left - b.__left); });
    initial.forEach(function (u, i) { u.style.setProperty('--d', (250 + i * 85) + 'ms'); });

    // filas: piezas con top parecido (±40px) dentro de la misma sección
    later.sort(function (a, b) { return (a.__top - b.__top) || (a.__left - b.__left); });
    var rowTop = -1e9, rowIdx = 0;
    later.forEach(function (u) {
      if (Math.abs(u.__top - rowTop) > 40) { rowTop = u.__top; rowIdx = 0; }
      u.style.setProperty('--d', Math.min(rowIdx * 110, 660) + 'ms');
      rowIdx++;
    });

    // 5. Header
    var nav = document.querySelector('.navbar');
    if (nav) {
      Array.prototype.forEach.call(nav.querySelectorAll('.navbar__inner > *'), function (el, i) {
        el.style.setProperty('--d', (80 + i * 70) + 'ms');
      });
      requestAnimationFrame(function () { nav.classList.add('in'); });
    }

    if (reduced) {
      sections.forEach(function (s) { s.classList.add('in'); });
      units.forEach(function (u) { u.classList.add('on'); });
      return;
    }

    // 6. Observadores
    var opts = { rootMargin: '0px 0px -12% 0px', threshold: 0 };
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); secObs.unobserve(e.target); }
      });
    }, opts);
    var unitObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); unitObs.unobserve(e.target); }
      });
    }, opts);
    sections.forEach(function (s) { secObs.observe(s); });
    units.forEach(function (u) { unitObs.observe(u); });

    function show(u) {
      u.classList.add('on');
      var c = u.querySelector('[data-count]');
      if (c) animateCount(c, parseInt(c.getAttribute('data-count'), 10) || 0, 1400, parseFloat(getComputedStyle(u).getPropertyValue('--d')) || 0);
    }

    // 7. Red de seguridad: lo que quedó por encima del viewport (saltos de ancla, scroll rápido) se muestra
    var ticking = false;
    function sweep() {
      ticking = false;
      // al llegar al final de la página no queda más scroll: se muestra todo lo pendiente
      var atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
      var limit = atEnd ? window.innerHeight : 0;
      units.forEach(function (u) {
        if (!u.classList.contains('on') && u.getBoundingClientRect().top < limit) { show(u); unitObs.unobserve(u); }
      });
      sections.forEach(function (s) {
        if (!s.classList.contains('in') && s.getBoundingClientRect().top < limit) { s.classList.add('in'); secObs.unobserve(s); }
      });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(sweep); }
    }, { passive: true });
    sweep();
  });

  function animateCount(el, target, duration, delay) {
    el.textContent = '0';
    setTimeout(function () {
      var start = performance.now();
      (function step() {
        var p = Math.max(0, Math.min((performance.now() - start) / duration, 1));
        el.textContent = Math.round((1 - Math.pow(1 - p, 3)) * target);
        if (p < 1) requestAnimationFrame(step);
      })();
    }, delay);
  }
})();
