(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };

  /* Navigation: solid background after scrolling */
  var nav = $('#navbar');
  var backToTop = $('#backToTop');
  function onScroll() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
    if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* Mobile menu */
  var hamburger = $('#hamburger');
  var mobileMenu = $('#mobileMenu');
  function setMenu(open) {
    if (!hamburger || !mobileMenu) return;
    hamburger.classList.toggle('open', open);
    mobileMenu.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', function () {
      setMenu(!mobileMenu.classList.contains('open'));
    });
    mobileMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        setMenu(false);
        hamburger.focus();
      }
    });
  }

  /* Scroll reveal (content is visible by default; this only adds the effect) */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    document.documentElement.classList.add('js');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
    // Safety net: never leave content hidden if the observer is slow
    setTimeout(function () {
      reveals.forEach(function (el) { el.classList.add('visible'); });
    }, 2500);
  }

  /* Footer year */
  var yearEl = $('#currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* Booking form: demo only, nothing is sent anywhere */
  var form = $('#bookingForm');
  var successBox = $('#successBox');
  var errorBox = $('#errorBox');
  var progressBar = $('#formProgressBar');

  function showMessage(box, text) {
    if (successBox) successBox.classList.remove('show');
    if (errorBox) errorBox.classList.remove('show');
    if (box) {
      box.textContent = text;
      box.classList.add('show');
    }
  }

  if (form) {
    var required = form.querySelectorAll('[required]');
    var updateProgress = function () {
      if (!progressBar) return;
      var filled = 0;
      required.forEach(function (f) { if (f.value && f.value.trim() !== '') filled++; });
      progressBar.style.width = (required.length ? (filled / required.length) * 100 : 0) + '%';
    };
    required.forEach(function (f) {
      f.addEventListener('input', updateProgress);
      f.addEventListener('change', updateProgress);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var val = function (name) {
        var el = form.querySelector('[name="' + name + '"]');
        return el ? el.value.trim() : '';
      };
      if (!val('name') || !val('phone') || !val('email') || !val('service') || !val('datetime') || !val('pickup')) {
        showMessage(errorBox, 'Please fill in all required fields.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email'))) {
        showMessage(errorBox, 'Please enter a valid email address.');
        return;
      }
      if (val('phone').replace(/\D/g, '').length < 10) {
        showMessage(errorBox, 'Please enter a 10-digit phone number.');
        return;
      }
      showMessage(successBox, 'Thanks. This is a demo, so nothing was sent.');
      form.reset();
      if (progressBar) progressBar.style.width = '100%';
    });
  }
})();
