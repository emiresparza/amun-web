/**
 * Amün Arquitectura · REV 02 Interactive Engine
 * Features: Light/Dark Theme Switcher, Reading Progress Bar, Scroll Dots,
 * Video Autoplay on Scroll, Snappy Card Tilt, Accessible FAQ & Prequalification.
 */

document.addEventListener('DOMContentLoaded', () => {
  const motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. THEME SWITCHER (Light Default vs Dark Braun)
  const themeToggle = document.getElementById('theme-toggle');
  const htmlRoot = document.documentElement;

  const getSavedTheme = () => {
    try {
      if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem('amun_theme');
        if (saved) return saved;
      }
    } catch (e) {}
    return 'light'; // Default to light Apple aesthetic
  };

  const applyTheme = (theme) => {
    if (htmlRoot) htmlRoot.setAttribute('data-theme', theme);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('amun_theme', theme);
      }
    } catch (e) {}

    if (themeToggle) {
      themeToggle.setAttribute('aria-label', theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro');
      themeToggle.innerHTML = theme === 'light'
        ? `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`
        : `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;
    }
  };

  applyTheme(getSavedTheme());

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = htmlRoot.getAttribute('data-theme') || 'light';
      const next = current === 'light' ? 'dark' : 'light';
      applyTheme(next);
    });
  }

  // 2. SCROLL PROGRESS BAR & FLOATING PILL NAVBAR
  const progressBar = document.querySelector('.scroll-progress-bar');
  const header = document.querySelector('.pill-navbar-shell');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const dotItems = document.querySelectorAll('.scroll-dot-item');

  const onScroll = () => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    // Update Progress Bar
    if (progressBar && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
      progressBar.style.width = pct + '%';
    }

    // Floating Navbar Elevated Glass State
    if (header) {
      if (scrollY > 30) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }

    // Active Section Tracking
    let currentId = '';
    const triggerPos = scrollY + 220;

    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      if (triggerPos >= top && triggerPos < top + height) {
        currentId = sec.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
    });

    dotItems.forEach(dot => {
      dot.classList.toggle('active', dot.getAttribute('href') === '#' + currentId);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 3. SCROLL REVEAL ANIMATIONS (IntersectionObserver)
  if (!motionReduced && 'IntersectionObserver' in window) {
    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.1
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    document.querySelectorAll('.reveal-on-scroll').forEach(el => el.classList.add('is-revealed'));
  }

  // 4. SUSANA PRESENTATION VIDEO CONTROLLER
  const video = document.getElementById('founder-video');
  const videoPlayOverlay = document.getElementById('video-play-trigger');

  if (video) {
    let inView = false;
    let userPaused = false;
    let autoPausePending = false;

    const pauseVideo = () => {
      if (!video.paused) {
        autoPausePending = true;
        video.pause();
      }
    };

    const syncVideo = () => {
      if (!inView || document.hidden) {
        pauseVideo();
        return;
      }
      if (motionReduced) {
        return;
      }
      if (!userPaused && video.dataset.videoSrc && !navigator.connection?.saveData) {
        video.play().catch(() => {});
      }
    };

    if (video.dataset.videoSrc) {
      video.muted = true;
      video.preload = 'metadata';
      video.src = video.dataset.videoSrc;

      if (video.dataset.captionsSrc) {
        const track = document.createElement('track');
        track.kind = 'captions';
        track.src = video.dataset.captionsSrc;
        track.srclang = 'es';
        track.label = 'Español';
        track.default = true;
        video.append(track);
      }

      const fallback = document.getElementById('video-fallback');
      const status = document.getElementById('video-status');

      video.addEventListener('loadeddata', () => {
        if (fallback) fallback.hidden = true;
      });

      video.addEventListener('error', () => {
        if (fallback) fallback.hidden = false;
        if (status) status.hidden = false;
      });

      if (videoPlayOverlay) {
        videoPlayOverlay.addEventListener('click', () => {
          video.hidden = false;
          videoPlayOverlay.style.display = 'none';
          video.controls = true;
          video.muted = false;
          userPaused = false;
          video.play().catch(() => {});
        });
      }

      video.addEventListener('pause', () => {
        if (autoPausePending) autoPausePending = false;
        else userPaused = true;
      });

      video.addEventListener('play', () => {
        userPaused = false;
        if (videoPlayOverlay) videoPlayOverlay.style.display = 'none';
      });

      const videoObserver = new IntersectionObserver(entries => {
        inView = entries[0].isIntersecting;
        syncVideo();
      }, { threshold: 0.5 });

      if (video.parentElement) videoObserver.observe(video.parentElement);
      document.addEventListener('visibilitychange', syncVideo);
    }
  }

  // 5. FAQ ACCORDION
  const faqItems = document.querySelectorAll('.faq-accordion-item');
  faqItems.forEach(item => {
    const trigger = item.querySelector('.faq-accordion-trigger');
    if (trigger) {
      trigger.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');

        faqItems.forEach(other => {
          if (other !== item && other.classList.contains('is-open')) {
            other.classList.remove('is-open');
            other.querySelector('.faq-accordion-trigger')?.setAttribute('aria-expanded', 'false');
          }
        });

        if (isOpen) {
          item.classList.remove('is-open');
          trigger.setAttribute('aria-expanded', 'false');
        } else {
          item.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    }
  });

  // 6. FORM INTERACTIVE CHIPS & WHATSAPP GENERATION
  const formChips = document.querySelectorAll('.form-chip');
  formChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const group = chip.closest('.form-chip-group');
      const isMulti = group?.dataset.multiple === 'true';
      if (!isMulti) {
        group?.querySelectorAll('.form-chip').forEach(c => c.classList.remove('is-selected'));
        chip.classList.add('is-selected');
      } else {
        chip.classList.toggle('is-selected');
      }
    });

    chip.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        chip.click();
      }
    });
  });

  const prequalForm = document.getElementById('prequal-form');
  if (prequalForm) {
    prequalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('pq-name')?.value || '';
      const email = document.getElementById('pq-email')?.value || '';
      const comuna = document.getElementById('pq-comuna')?.value || 'Temuco';
      const desc = document.getElementById('pq-desc')?.value || '';

      const selectedSituations = Array.from(document.querySelectorAll('#group-situation .form-chip.is-selected'))
        .map(c => c.textContent.trim())
        .join(', ');

      const selectedStage = document.querySelector('#group-stage .form-chip.is-selected')?.textContent.trim() || 'No especificada';

      const message = 'Hola Susana Ibarra, mi nombre es ' + name + '. Me contacto desde ' + comuna + ' a través de la web de Amün Arquitectura para evaluar mi caso y solicitar un Diagnóstico Normativo.' + String.fromCharCode(10) + String.fromCharCode(10) + '*Situación:* ' + (selectedSituations || 'Por evaluar') + String.fromCharCode(10) + '*Etapa:* ' + selectedStage + String.fromCharCode(10) + '*Detalles:* ' + desc + String.fromCharCode(10) + '*Email de contacto:* ' + email;

      const waUrl = 'https://wa.me/56982827603?text=' + encodeURIComponent(message);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }

  // 7. MOBILE MENU DRAWER
  const menuToggle = document.querySelector('.mobile-menu-toggle');
  const mobileMenu = document.querySelector('.mobile-menu-drawer');
  const mobileClose = document.querySelector('.mobile-menu-close');
  const mobileLinks = document.querySelectorAll('.mobile-menu-drawer a');

  const openMenu = () => {
    if (!mobileMenu) return;
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    menuToggle?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const closeMenu = () => {
    if (!mobileMenu) return;
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    menuToggle?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  if (menuToggle) menuToggle.addEventListener('click', openMenu);
  if (mobileClose) mobileClose.addEventListener('click', closeMenu);
  mobileLinks.forEach(l => l.addEventListener('click', closeMenu));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu?.classList.contains('is-open')) closeMenu();
  });
});
