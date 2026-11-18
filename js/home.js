document.addEventListener('DOMContentLoaded', function () {
  window.__homeReady = true;
  var root = document.documentElement;
  var hero = document.querySelector('.home-hero');
  var pieces = document.querySelectorAll('.reveal, .art-reveal');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced || !('IntersectionObserver' in window)) {
    root.classList.remove('home-js');
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });

  pieces.forEach(function (piece) { observer.observe(piece); });
  if (hero) observer.observe(hero);

  // Mostrar también piezas saltadas por anclas o scroll rápido.
  function sweep() {
    pieces.forEach(function (piece) {
      if (piece.getBoundingClientRect().top < window.innerHeight * .95) {
        piece.classList.add('is-visible');
        observer.unobserve(piece);
      }
    });
    if (hero && hero.getBoundingClientRect().top < window.innerHeight) hero.classList.add('is-visible');
  }
  window.addEventListener('scroll', function () { requestAnimationFrame(sweep); }, { passive: true });
  window.addEventListener('pageshow', sweep);
  sweep();
});
