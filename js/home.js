document.addEventListener('DOMContentLoaded', function () {
  window.__homeReady = true;
  var root = document.documentElement;
  var hero = document.querySelector('.home-hero');
  var stage = document.querySelector('.home-hero__stage');
  var pieces = document.querySelectorAll('.reveal, .art-reveal');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  }
  window.addEventListener('resize', adjustHeroViewBox, { passive: true });
  adjustHeroViewBox();

  if (reduced || !('IntersectionObserver' in window)) {
    root.classList.remove('home-js');
    if (document.body) document.body.classList.remove('home-js');
    return;
  }

  root.classList.add('home-js');
  if (document.body) document.body.classList.add('home-js');

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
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
        piece.classList.add('is-visible');
        observer.unobserve(piece);
      }
    });
  }
  window.addEventListener('scroll', function () { requestAnimationFrame(sweep); }, { passive: true });
  window.addEventListener('pageshow', sweep);
  sweep();
});
