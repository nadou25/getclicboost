/* Stillwater Massage Studio: navigation, reveal animations, counters */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Nav: solid on scroll, transparent over the dark hero
  var nav = document.getElementById('nav');
  var heroCine = document.querySelector('.hero-cine');
  if (nav) {
    if (heroCine) {
      nav.classList.add('on-dark');
      document.documentElement.classList.add('has-hero-dark');
    }
    var ticking = false;
    var onScroll = function () {
      var scrolled = window.scrollY > 40;
      nav.classList.toggle('scrolled', scrolled);
      if (heroCine) nav.classList.toggle('on-dark', !scrolled);
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });
    onScroll();
  }

  // Mobile menu
  var burger = document.querySelector('.burger');
  var mobileMenu = document.querySelector('.nav-mobile');
  if (burger && mobileMenu) {
    var setMenu = function (open) {
      burger.classList.toggle('on', open);
      mobileMenu.classList.toggle('on', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', function () { setMenu(!burger.classList.contains('on')); });
    mobileMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('on')) setMenu(false);
    });
  }

  // Scroll reveal, with a safety net so nothing stays hidden
  var fades = document.querySelectorAll('.fade-up');
  var revealAll = function () { fades.forEach(function (el) { el.classList.add('in'); }); };
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px -5% 0px' });
    fades.forEach(function (el) { io.observe(el); });
    requestAnimationFrame(function () {
      document.querySelectorAll('.hero-cine .fade-up, .page-hero .fade-up').forEach(function (el) {
        el.classList.add('in');
      });
    });
    window.setTimeout(revealAll, 4000);
  } else {
    revealAll();
  }

  // Sticky mobile call-to-action
  var sticky = document.querySelector('.sticky-mobile-cta');
  if (sticky) {
    var heroEl = document.querySelector('.hero-cine, .page-hero');
    var footerEl = document.querySelector('footer');
    var stickyTicking = false;
    var updateSticky = function () {
      var sy = window.scrollY;
      var heroBottom = heroEl ? heroEl.getBoundingClientRect().bottom + sy : 400;
      var footerTop = footerEl ? footerEl.getBoundingClientRect().top + sy : Infinity;
      var show = sy > heroBottom - 100 && sy + window.innerHeight < footerTop + 200;
      sticky.classList.toggle('show', show);
      sticky.setAttribute('aria-hidden', String(!show));
      stickyTicking = false;
    };
    window.addEventListener('scroll', function () {
      if (!stickyTicking) { requestAnimationFrame(updateSticky); stickyTicking = true; }
    }, { passive: true });
    updateSticky();
  }

  // Back to top
  var backTop = document.querySelector('.back-top');
  if (backTop) {
    window.addEventListener('scroll', function () {
      backTop.classList.toggle('show', window.scrollY > 600);
    }, { passive: true });
    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }

  // Current page in navigation
  var current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .nav-mobile a').forEach(function (a) {
    if (a.getAttribute('href') === current) a.setAttribute('aria-current', 'page');
  });

  // Smooth anchor scrolling
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var href = a.getAttribute('href');
      if (href.length < 2) return;
      var target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  // Counters: the final value is already in the HTML; count up when visible
  var format = function (value, el) {
    var decimals = parseInt(el.dataset.decimals || '0', 10);
    var sep = el.dataset.thousandSep || '';
    var parts = (decimals > 0 ? value.toFixed(decimals) : String(Math.floor(value))).split('.');
    if (sep) parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, sep);
    return parts.join('.');
  };
  var animate = function (el, duration) {
    var target = parseFloat(el.dataset.target);
    var out = el.querySelector('.rs-num-value') || el;
    if (isNaN(target)) return;
    var start = performance.now();
    var tick = function (now) {
      var p = Math.min((now - start) / duration, 1);
      out.textContent = format(target * (1 - Math.pow(1 - p, 3)), el);
      if (p < 1) requestAnimationFrame(tick); else out.textContent = format(target, el);
    };
    requestAnimationFrame(tick);
  };
  var blocks = document.querySelectorAll('.stats-counter, .reviews-summary, .about-stats');
  if (blocks.length && 'IntersectionObserver' in window && !reducedMotion) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        entry.target.querySelectorAll('.rs-num[data-target]').forEach(function (el, i) {
          window.setTimeout(function () { animate(el, 1600); }, 160 * i + 100);
        });
        cio.unobserve(entry.target);
      });
    }, { threshold: 0.25 });
    blocks.forEach(function (b) { cio.observe(b); });
  }

  // Gentle hero parallax
  var heroInner = document.querySelector('.hero-cine-inner');
  if (heroInner && !reducedMotion) {
    var pTicking = false;
    window.addEventListener('scroll', function () {
      if (pTicking) return;
      pTicking = true;
      requestAnimationFrame(function () {
        var sy = window.scrollY;
        if (sy < window.innerHeight) {
          heroInner.style.transform = 'translateY(' + sy * 0.18 + 'px)';
          heroInner.style.opacity = String(Math.max(0, 1 - sy / (window.innerHeight * 0.7)));
        }
        pTicking = false;
      });
    }, { passive: true });
  }
})();
