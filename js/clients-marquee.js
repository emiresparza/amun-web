/**
 * AMUN ARQUITECTURA — ClientsMarquee
 * Control mínimo de velocidad constante (px/s) y cobertura ultrapanorámica
 * para el Infinite Logo Marquee.
 */
(function () {
  'use strict';

  function initClientsMarquee(root) {
    var viewport = root.querySelector('.clients-marquee__viewport');
    var track = root.querySelector('.clients-marquee__track');
    var primaryHalf = root.querySelector('.clients-marquee__half--primary');
    var cloneHalf = root.querySelector('.clients-marquee__half--clone');
    var primaryGroup = primaryHalf ? primaryHalf.querySelector('.clients-marquee__group') : null;

    if (!viewport || !track || !primaryHalf || !cloneHalf || !primaryGroup) return;

    var reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    var resizeTimer = null;

    function cloneAsDecorative(groupNode) {
      var copy = groupNode.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.dataset.marqueeExtra = 'true';
      copy.querySelectorAll('img').forEach(function (img) {
        img.setAttribute('alt', '');
      });
      return copy;
    }

    function clearExtraCopies() {
      primaryHalf.querySelectorAll('[data-marquee-extra="true"]').forEach(function (el) { el.remove(); });
      cloneHalf.querySelectorAll('[data-marquee-extra="true"]').forEach(function (el) { el.remove(); });
    }

    function syncMarqueeMetrics() {
      if (reducedMotionQuery.matches) {
        clearExtraCopies();
        return;
      }

      // Garantiza que cada mitad supere el ancho visible (incluidas pantallas ultrapanorámicas)
      var viewportWidth = viewport.getBoundingClientRect().width;
      var baseWidth = primaryGroup.getBoundingClientRect().width;
      if (baseWidth <= 0 || viewportWidth <= 0) return;

      var requiredCopies = Math.max(1, Math.ceil((viewportWidth + baseWidth * 0.25) / baseWidth));
      var currentCopies = primaryHalf.querySelectorAll('.clients-marquee__group').length;

      if (requiredCopies !== currentCopies) {
        clearExtraCopies();

        for (var i = 1; i < requiredCopies; i++) {
          primaryHalf.appendChild(cloneAsDecorative(primaryGroup));
          cloneHalf.appendChild(cloneAsDecorative(primaryGroup));
        }
      }

      // Mantiene velocidad visual constante (px/s) en desktop, tablet y mobile
      var computed = window.getComputedStyle(root);
      var speedPxPerSec = parseFloat(computed.getPropertyValue('--marquee-speed')) || 35;
      var halfWidth = primaryHalf.getBoundingClientRect().width;

      if (halfWidth > 0 && speedPxPerSec > 0) {
        var durationSec = halfWidth / speedPxPerSec;
        root.style.setProperty('--marquee-duration', durationSec.toFixed(2) + 's');
      }
    }

    function scheduleSync() {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(syncMarqueeMetrics, 120);
    }

    syncMarqueeMetrics();

    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(scheduleSync);
      ro.observe(viewport);
    } else {
      window.addEventListener('resize', scheduleSync, { passive: true });
    }

    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', syncMarqueeMetrics);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.clients-marquee').forEach(initClientsMarquee);
  });
})();
