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
  var SUB = '.eyebrow, .h, .p, .btn, .btn-row, .f-row, .f-group, .f-check, ' +
            '.form-btns, .f-note, .side-card, .side-step, .side-title, .side-wa, .side-num, .side-hours';

  function ready(fn) {
    if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    if (!('IntersectionObserver' in window)) { root.classList.remove('js-ready'); return; }

    var units = [];

    // 1. Titulares: envolver cada línea para la máscara
    document.querySelectorAll('.h .line').forEach(function (line) {
      var span = document.createElement('span');
      span.className = 'li';
      while (line.firstChild) span.appendChild(line.firstChild);
      line.appendChild(span);
    });
    document.querySelectorAll('.h').forEach(function (h) {
      h.querySelectorAll('.line > .li').forEach(function (li, i) { li.style.setProperty('--li', i); });
    });

    // 2. Trazos: todos los íconos de línea y destellos
    document.querySelectorAll('svg.ico, svg.spark').forEach(function (svg) {
      svg.setAttribute('data-draw', '');
      svg.querySelectorAll('path, line, polyline, circle, rect, polygon').forEach(function (s) {
        s.setAttribute('pathLength', '1');
      });
    });

    // 3. Secciones y piezas
    var sections = document.querySelectorAll('.rep');
    sections.forEach(function (sec) {
      if (getComputedStyle(sec).backgroundImage !== 'none') sec.setAttribute('data-bloom', '');

      Array.prototype.forEach.call(sec.children, function (el) {
        if (el.matches('.m-only')) { units.push(el); return; }
        if (!el.matches('.abs')) return;

        if (el.matches('.h, svg')) {
          units.push(el);
          return;
        }
        var subs = el.querySelectorAll(SUB);
        // quedarse solo con las sub-piezas que no están dentro de otra sub-pieza ya elegida
        var picked = Array.prototype.filter.call(subs, function (s) {
          var p = s.parentElement.closest(SUB);
          return !p || !el.contains(p) || p === el;
        });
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

    if (reduced) {
      sections.forEach(function (s) { s.classList.add('in'); });
      units.forEach(function (u) { u.classList.add('on'); });
      initProcessScroll();
      initAboutProcessScroll();
      return;
    }

    // 5. Observadores
    var opts = { rootMargin: '0px 0px -12% 0px', threshold: 0 };
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); secObs.unobserve(e.target); }
      });
    }, opts);
    var unitObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('on'); unitObs.unobserve(e.target); }
      });
    }, opts);
    sections.forEach(function (s) { secObs.observe(s); });
    units.forEach(function (u) { unitObs.observe(u); });

    // 6. Red de seguridad: lo que quedó por encima del viewport (saltos de ancla, scroll rápido) se muestra
    var ticking = false;
    function sweep() {
      ticking = false;
      // al llegar al final de la página no queda más scroll: se muestra todo lo pendiente
      var atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
      var limit = atEnd ? window.innerHeight : 0;
      units.forEach(function (u) {
        if (!u.classList.contains('on') && u.getBoundingClientRect().top < limit) { u.classList.add('on'); unitObs.unobserve(u); }
      });
      sections.forEach(function (s) {
        if (!s.classList.contains('in') && s.getBoundingClientRect().top < limit) { s.classList.add('in'); secObs.unobserve(s); }
      });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(sweep); }
    }, { passive: true });
    sweep();

    // 7. Secuencia progresiva por scroll para el esquema de proceso (Servicios y Quiénes somos)
    initProcessScroll();
    initAboutProcessScroll();
  });

  function initProcessScroll() {
    var section = document.querySelector('.proceso-v2');
    if (!section) return;
    var pasos = Array.prototype.slice.call(section.querySelectorAll('.paso'));
    if (!pasos.length) return;

    function revealAll() {
      pasos.forEach(function (p, i) {
        p.classList.add('is-step-on');
        if (i < pasos.length - 1) p.classList.add('is-conn-on');
      });
    }

    if (reduced) {
      revealAll();
      return;
    }

    // 7 hitos ordenados: Etapa 1 (0) -> Conector 1 (1) -> Etapa 2 (2) -> ... -> Etapa 4 (6)
    var maxStage = pasos.length * 2 - 2;
    var revealed = -1;
    var queued = -1;
    var timer = null;

    function applyStage(stage) {
      var idx = Math.floor(stage / 2);
      var isConn = stage % 2 === 1;
      if (isConn) {
        if (pasos[idx]) pasos[idx].classList.add('is-conn-on');
      } else {
        if (pasos[idx]) pasos[idx].classList.add('is-step-on');
      }
    }

    function drainQueue() {
      timer = null;
      if (revealed >= queued) return;
      revealed += 1;
      applyStage(revealed);
      if (revealed < queued) {
        timer = setTimeout(drainQueue, 130);
      }
    }

    function advanceTo(target) {
      var clamped = Math.min(maxStage, Math.max(-1, target));
      if (clamped <= queued) return;
      queued = clamped;
      if (!timer) drainQueue();
    }

    var pTick = false;
    function updateProceso() {
      pTick = false;
      if (revealed >= maxStage) return;

      var vh = window.innerHeight || 800;
      var atEnd = window.scrollY + vh >= document.documentElement.scrollHeight - 8;
      if (atEnd) {
        advanceTo(maxStage);
        return;
      }

      if (window.innerWidth <= 600) {
        // Composición vertical en móvil: revela cada paso y su conector conforme entra en vista
        var target = -1;
        pasos.forEach(function (p, i) {
          var r = p.getBoundingClientRect();
          if (r.top <= vh * 0.86) target = Math.max(target, i * 2);
          if (i < pasos.length - 1 && r.bottom <= vh * 0.84) target = Math.max(target, i * 2 + 1);
        });
        advanceTo(target);
        return;
      }

      // Composición horizontal: progreso continuo ligado al scroll entre 90% y 38% del viewport
      var rect = section.getBoundingClientRect();
      if (rect.top > vh * 0.90) return;
      var span = Math.max(180, vh * 0.52);
      var progress = Math.min(1, Math.max(0, (vh * 0.90 - rect.top) / span));
      advanceTo(Math.floor(progress * (maxStage + 0.99)));
    }

    function onScroll() {
      if (!pTick) {
        pTick = true;
        requestAnimationFrame(updateProceso);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateProceso();
  }

  function initAboutProcessScroll() {
    var linea = document.querySelector('.about-page .como .linea');
    if (!linea) return;
    var steps = Array.prototype.slice.call(linea.querySelectorAll('.linea__step'));
    if (!steps.length) return;

    var count = steps.length;
    var revealed = -1;
    var queued = -1;
    var maxProgress = 0;
    var timer = null;

    function completeAll() {
      steps.forEach(function (s) { s.classList.add('is-step-on'); });
      linea.style.setProperty('--linea-progress', '1');
      revealed = count - 1;
      queued = count - 1;
      maxProgress = 1;
    }

    if (reduced) {
      completeAll();
      return;
    }

    function drainSteps() {
      timer = null;
      if (revealed >= queued) return;
      revealed += 1;
      if (steps[revealed]) steps[revealed].classList.add('is-step-on');
      var stepProgress = count > 1 ? revealed / (count - 1) : 1;
      if (stepProgress > maxProgress) {
        maxProgress = stepProgress;
        linea.style.setProperty('--linea-progress', maxProgress.toFixed(3));
      }
      if (revealed < queued) {
        timer = setTimeout(drainSteps, 140);
      }
    }

    function advanceSteps(targetIdx, rawProgress) {
      var clampedIdx = Math.min(count - 1, Math.max(-1, targetIdx));
      if (clampedIdx > queued) {
        queued = clampedIdx;
        if (!timer) drainSteps();
      }
      if (typeof rawProgress === 'number' && !timer) {
        var clampedP = Math.min(1, Math.max(0, rawProgress));
        if (clampedP > maxProgress) {
          maxProgress = clampedP;
          linea.style.setProperty('--linea-progress', maxProgress.toFixed(3));
        }
      }
    }

    var tick = false;
    function updateLinea() {
      tick = false;
      if (revealed >= count - 1 && maxProgress >= 1) return;

      var vh = window.innerHeight || 800;
      var atEnd = window.scrollY + vh >= document.documentElement.scrollHeight - 8;
      if (atEnd) {
        advanceSteps(count - 1, 1);
        return;
      }

      if (window.innerWidth <= 999) {
        // Composición vertical en tablet/móvil: activa cada etapa al entrar en lectura
        var target = -1;
        steps.forEach(function (s, i) {
          if (s.getBoundingClientRect().top <= vh * 0.84) target = i;
        });
        var vertP = target >= 0 && count > 1 ? target / (count - 1) : 0;
        advanceSteps(target, vertP);
        return;
      }

      // Composición horizontal en desktop: progreso continuo vinculado al scroll
      var rect = linea.getBoundingClientRect();
      if (rect.top > vh * 0.88) return;
      var span = Math.max(220, vh * 0.48);
      var progress = Math.min(1, Math.max(0, (vh * 0.88 - rect.top) / span));
      var targetIdx = progress >= 0.92
        ? count - 1
        : Math.floor(progress * (count - 0.15));
      advanceSteps(targetIdx, progress);
    }

    function onScroll() {
      if (!tick) {
        tick = true;
        requestAnimationFrame(updateLinea);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateLinea();
  }
})();
