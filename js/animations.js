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

    // 2. Trazos: íconos de línea y destellos dentro de contenedores animados (.rep o [data-reveal])
    document.querySelectorAll('.rep svg.ico, .rep svg.spark, [data-reveal] svg.ico, [data-reveal] svg.spark').forEach(function (svg) {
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
      initFlowReveals();
      initProcessScroll();
      initAboutReveals();
      initAboutProcessScroll();
      return;
    }

    // 5. Observadores (.rep y piezas legadas; omitidos en páginas sin .rep)
    if (sections.length || units.length) {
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
    }

    // 7. Secuencias editoriales y de proceso (todas las páginas interiores)
    initFlowReveals();
    initProcessScroll();
    initAboutReveals();
    initAboutProcessScroll();
  });

  /**
   * Sistema unificado de scroll reveal ([data-reveal="up" | "stagger"])
   * Coherente con la landing: aparición única, sin reinicios, con red de seguridad.
   */
  function initFlowReveals() {
    var targets = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
    if (!targets.length) return;

    // Asignar índice escalonado limitado (máx. 5) a hijos de grillas/listas
    targets.forEach(function (el) {
      if (el.getAttribute('data-reveal') === 'stagger') {
        Array.prototype.forEach.call(el.children, function (child, idx) {
          child.style.setProperty('--reveal-i', String(Math.min(idx, 5)));
        });
      }
    });

    function revealEl(el) {
      if (el.classList.contains('is-revealed')) return;
      el.classList.add('is-revealed');
      var isStagger = el.getAttribute('data-reveal') === 'stagger';
      var settleWait = isStagger ? 1120 : 820;
      setTimeout(function () { el.classList.add('is-settled'); }, settleWait);
    }

    if (reduced) {
      targets.forEach(function (el) {
        el.classList.add('is-revealed', 'is-settled');
      });
      return;
    }

    var vh = window.innerHeight || 800;
    var immediate = [];
    var deferred = [];

    targets.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.92) {
        immediate.push(el);
      } else {
        deferred.push(el);
      }
    });

    // Elementos ya visibles al cargar: entrada editorial en secuencia con doble rAF
    if (immediate.length) {
      immediate.forEach(function (el, idx) {
        if (!el.style.getPropertyValue('--reveal-d')) {
          el.style.setProperty('--reveal-d', Math.min(idx * 80, 240) + 'ms');
        }
      });
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          immediate.forEach(revealEl);
        });
      });
    }

    if (!deferred.length) return;

    var remaining = deferred.length;
    var flowObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          revealEl(entry.target);
          flowObs.unobserve(entry.target);
          remaining -= 1;
          if (remaining <= 0) flowObs.disconnect();
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });

    deferred.forEach(function (el) { flowObs.observe(el); });

    // Red de seguridad ante scroll rápido, saltos de ancla (#faq, #regularizaciones) o fin de página
    var fTick = false;
    function sweepFlow() {
      fTick = false;
      if (remaining <= 0) return;
      var winH = window.innerHeight || 800;
      var atEnd = window.scrollY + winH >= document.documentElement.scrollHeight - 8;
      var limit = atEnd ? winH + 40 : winH * 0.94;
      deferred.forEach(function (el) {
        if (!el.classList.contains('is-revealed') && el.getBoundingClientRect().top < limit) {
          revealEl(el);
          flowObs.unobserve(el);
          remaining -= 1;
        }
      });
      if (remaining <= 0) flowObs.disconnect();
    }
    window.addEventListener('scroll', function () {
      if (!fTick && remaining > 0) {
        fTick = true;
        requestAnimationFrame(sweepFlow);
      }
    }, { passive: true });
    window.addEventListener('pageshow', sweepFlow);
  }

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

  function initAboutReveals() {
    if (!document.body || !document.body.classList.contains('about-page')) return;

    var hero = document.querySelector('.about-page .about-hero');
    var targets = Array.prototype.slice.call(
      document.querySelectorAll('.about-page [data-about-reveal]')
    );

    function settleTarget(el) {
      var kind = el.getAttribute('data-about-reveal');
      if (kind === 'cards' || el.classList.contains('cta__card')) {
        var wait = kind === 'cards' ? 1150 : 860;
        setTimeout(function () { el.classList.add('is-settled'); }, wait);
      }
    }

    function revealTarget(el) {
      if (el.classList.contains('is-revealed')) return;
      el.classList.add('is-revealed');
      settleTarget(el);
    }

    if (reduced) {
      if (hero) hero.classList.add('is-entered');
      targets.forEach(function (el) {
        el.classList.add('is-revealed', 'is-settled');
      });
      return;
    }

    // Hero principal: entrada al cargar con doble rAF para pintar el estado inicial primero
    if (hero) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          hero.classList.add('is-entered');
        });
      });
    }

    if (!targets.length) return;

    var remaining = targets.length;
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        // Revelar si alcanza el umbral o si ya quedó por encima del viewport (salto de ancla)
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          revealTarget(entry.target);
          revealObs.unobserve(entry.target);
          remaining -= 1;
          if (remaining <= 0) revealObs.disconnect();
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -4% 0px' });

    targets.forEach(function (el) { revealObs.observe(el); });

    // Red de seguridad para saltos de ancla o scroll rápido en Quiénes somos
    var aTick = false;
    function sweepAbout() {
      aTick = false;
      if (remaining <= 0) return;
      var winH = window.innerHeight || 800;
      var atEnd = window.scrollY + winH >= document.documentElement.scrollHeight - 8;
      var limit = atEnd ? winH + 40 : winH * 0.94;
      targets.forEach(function (el) {
        if (!el.classList.contains('is-revealed') && el.getBoundingClientRect().top < limit) {
          revealTarget(el);
          revealObs.unobserve(el);
          remaining -= 1;
        }
      });
      if (remaining <= 0) revealObs.disconnect();
    }
    window.addEventListener('scroll', function () {
      if (!aTick && remaining > 0) {
        aTick = true;
        requestAnimationFrame(sweepAbout);
      }
    }, { passive: true });
    window.addEventListener('pageshow', sweepAbout);
  }

  function initAboutProcessScroll() {
    var section = document.querySelector('.about-page .como');
    if (!section) return;
    var linea = section.querySelector('.linea');
    if (!linea) return;
    var steps = Array.prototype.slice.call(linea.querySelectorAll('.linea__step'));
    if (!steps.length) return;
    var cta = section.querySelector('.como__cta');

    var count = steps.length;
    var completed = false;

    function completeAll() {
      if (completed) return;
      completed = true;
      section.classList.add('is-seq-on');
      steps.forEach(function (s) { s.classList.add('is-step-on'); });
      linea.style.setProperty('--linea-progress', '1');
      if (cta) cta.classList.add('is-cta-on');
    }

    if (reduced) {
      completeAll();
      return;
    }

    var isMobile = window.matchMedia('(max-width: 999px)').matches;

    if (!isMobile) {
      // Escritorio: una sola secuencia CSS sincronizada (Fase A -> B -> C -> D, < 2 s)
      var desktopObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            completeAll();
            desktopObs.disconnect();
          }
        });
      }, { threshold: 0.15 });
      desktopObs.observe(section);
      return;
    }

    // Tablet y móvil (layout vertical): encabezado, hitos secuenciales y CTA vía IntersectionObserver
    var revealedIdx = -1;
    var queuedIdx = -1;
    var stepTimer = null;
    var headerDone = false;
    var ctaDone = !cta;

    var headObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          section.classList.add('is-seq-on');
          headerDone = true;
          headObs.disconnect();
        }
      });
    }, { threshold: 0.08 });
    headObs.observe(section);

    function cleanupMobileObs() {
      if (headerDone && revealedIdx >= count - 1 && ctaDone) {
        completed = true;
        stepObs.disconnect();
        if (ctaObs) ctaObs.disconnect();
      }
    }

    function drainMobileSteps() {
      stepTimer = null;
      if (revealedIdx >= queuedIdx) {
        cleanupMobileObs();
        return;
      }
      revealedIdx += 1;
      if (steps[revealedIdx]) steps[revealedIdx].classList.add('is-step-on');
      var progress = count > 1 ? revealedIdx / (count - 1) : 1;
      linea.style.setProperty('--linea-progress', progress.toFixed(3));
      if (revealedIdx < queuedIdx) {
        stepTimer = setTimeout(drainMobileSteps, 160);
      } else {
        cleanupMobileObs();
      }
    }

    var stepObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          var idx = steps.indexOf(entry.target);
          if (idx > queuedIdx) {
            queuedIdx = idx;
            if (!stepTimer) drainMobileSteps();
          }
          stepObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    steps.forEach(function (s) { stepObs.observe(s); });

    var ctaObs = null;
    if (cta) {
      ctaObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            cta.classList.add('is-cta-on');
            ctaDone = true;
            ctaObs.disconnect();
            cleanupMobileObs();
          }
        });
      }, { threshold: 0.15 });
      ctaObs.observe(cta);
    }

    // Si el viewport cambia a escritorio mientras la sección ya comenzó a revelarse, completar limpio
    var mq = window.matchMedia('(min-width: 1000px)');
    var onBreakpoint = function (e) {
      if (e.matches && (headerDone || queuedIdx >= 0) && !completed) {
        headObs.disconnect();
        stepObs.disconnect();
        if (ctaObs) ctaObs.disconnect();
        if (stepTimer) clearTimeout(stepTimer);
        completeAll();
      }
    };
    if (mq.addEventListener) mq.addEventListener('change', onBreakpoint);
  }
})();
