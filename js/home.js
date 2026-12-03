document.addEventListener('DOMContentLoaded', function () {
  window.__homeReady = true;
  var root = document.documentElement;
  var hero = document.querySelector('.home-hero');
  var stage = document.querySelector('.home-hero__stage');
  var note = document.querySelector('.home-hero__note');
  var pieces = document.querySelectorAll('.reveal, .art-reveal');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Posicionamiento de la firma anclado al sistema compositivo SVG (2560x1440)
  function positionHeroNote() {
    if (!hero || !stage || !note) return;
    var heroRect = hero.getBoundingClientRect();
    var stageRect = stage.getBoundingClientRect();
    var vb = (stage.getAttribute('viewBox') || '0 0 2560 1440').split(/\s+/).map(Number);
    var vx = vb[0], vy = vb[1], vbw = vb[2], vbh = vb[3];
    var w = stageRect.width;
    var h = stageRect.height;
    if (!w || !h || !vbw || !vbh) return;

    // Coincide exactamente con preserveAspectRatio="xMidYMax slice"
    var scale = Math.max(w / vbw, h / vbh);
    var ox = (stageRect.left - heroRect.left) + (w - vbw * scale) / 2;
    var oy = (stageRect.top - heroRect.top) + (h - vbh * scale);
    function toHeroX(svgX) { return ox + (svgX - vx) * scale; }
    function toHeroY(svgY) { return oy + (svgY - vy) * scale; }

    var noteW = note.offsetWidth || 220;
    var noteH = note.offsetHeight || 68;
    var vw = window.innerWidth;

    if (vw <= 600) {
      // Mobile: espacio negativo del cielo a la izquierda de Susana, bajo el navbar
      var susanaHeadLeft = toHeroX(1545);
      var targetX = Math.min(toHeroX(1265), susanaHeadLeft - noteW / 2 - 14);
      var minLeft = 16 + noteW / 2;
      var x = Math.max(minLeft, targetX);
      var y = Math.max(108 + noteH / 2, toHeroY(315));
      hero.style.setProperty('--hero-note-left', x.toFixed(1) + 'px');
      hero.style.setProperty('--hero-note-top', y.toFixed(1) + 'px');
      return;
    }

    // Desktop y Tablet: espacio negativo del cielo a la derecha de Susana,
    // debajo de la copa superior derecha (y<=416) y despejado del arbusto medio derecho
    var isNarrowTablet = vw > 600 && vw <= 840;
    var susanaRight = toHeroX(isNarrowTablet ? 1900 : 1922);
    var treeCanopyBottom = toHeroY(isNarrowTablet ? 378 : 418);
    var rightShrubLeft = toHeroX(2378);

    var idealX = toHeroX(isNarrowTablet ? 2095 : 2162);
    var idealY = toHeroY(isNarrowTablet ? 472 : 518);

    var rightPad = isNarrowTablet ? 12 : 18;
    var susanaGap = isNarrowTablet ? 12 : 18;
    var maxRightCenter = Math.min(heroRect.width - rightPad - noteW / 2, rightShrubLeft - 14 - noteW / 2);
    var minLeftCenter = susanaRight + susanaGap + noteW / 2;
    var finalX = Math.min(idealX, maxRightCenter);
    if (finalX < minLeftCenter) {
      finalX = Math.min(heroRect.width - rightPad - noteW / 2, minLeftCenter);
    }

    // Margen de seguridad vertical considerando inclinación (-5deg) y oscilación de la copa
    var tiltLift = (noteW / 2) * 0.088;
    var minTopCenter = treeCanopyBottom + (isNarrowTablet ? 16 : 20) + noteH / 2 + tiltLift;
    var finalY = Math.max(idealY, minTopCenter);

    hero.style.setProperty('--hero-note-left', finalX.toFixed(1) + 'px');
    hero.style.setProperty('--hero-note-top', finalY.toFixed(1) + 'px');
  }

  // Encuadre responsive garantizado del escenario SVG
  function adjustHeroViewBox() {
    if (!stage) return;
    if (window.innerWidth <= 600) {
      stage.setAttribute('viewBox', '520 -80 2050 1600');
      stage.setAttribute('preserveAspectRatio', 'xMidYMax slice');
    } else if (window.innerWidth <= 999) {
      stage.setAttribute('viewBox', '360 0 2200 1440');
      stage.setAttribute('preserveAspectRatio', 'xMidYMax slice');
    } else if (window.innerWidth <= 1240) {
      stage.setAttribute('viewBox', '200 0 2360 1440');
      stage.setAttribute('preserveAspectRatio', 'xMidYMax slice');
    } else {
      stage.setAttribute('viewBox', '0 0 2560 1440');
      stage.setAttribute('preserveAspectRatio', 'xMidYMax slice');
    }
    positionHeroNote();
  }
  window.addEventListener('resize', adjustHeroViewBox, { passive: true });
  adjustHeroViewBox();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(positionHeroNote);
  }

  if (reduced || !('IntersectionObserver' in window)) {
    root.classList.remove('home-js');
    if (document.body) document.body.classList.remove('home-js');
    return;
  }

  root.classList.add('home-js');
  if (document.body) document.body.classList.add('home-js');

  function revealPiece(el) {
    if (el.classList.contains('is-visible')) return;
    el.classList.add('is-visible');
    if (el.classList.contains('situation') || el.classList.contains('home-price')) {
      setTimeout(function () { el.classList.add('is-settled'); }, 1150);
    }
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      revealPiece(entry.target);
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });

  pieces.forEach(function (piece) { observer.observe(piece); });

  // Disparo garantizado del hero con doble rAF para sincronizar pintura de estilos iniciales
  if (hero) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        hero.classList.add('is-visible');
        hero.querySelectorAll('.reveal').forEach(function (p) {
          p.classList.add('is-visible');
        });
      });
    });
  }

  // Mostrar también piezas saltadas por anclas o scroll rápido.
  function sweep() {
    pieces.forEach(function (piece) {
      if (piece.getBoundingClientRect().top < window.innerHeight * .95) {
        revealPiece(piece);
        observer.unobserve(piece);
      }
    });
  }
  window.addEventListener('scroll', function () { requestAnimationFrame(sweep); }, { passive: true });
  window.addEventListener('pageshow', sweep);
  sweep();
});
