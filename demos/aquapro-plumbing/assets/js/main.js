/* AquaPro Plumbing - shared JS */
(function () {
  'use strict';

  // Compact header on scroll
  var siteHeader = document.querySelector('.site-header');
  function updateHeader() {
    if (siteHeader) siteHeader.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  // Active nav link
  var nav = document.body.dataset.activeNav;
  if (nav) {
    document.querySelectorAll('[data-nav="' + nav + '"]').forEach(function (a) { a.classList.add('active'); });
  }

  // Mobile nav
  var navToggle = document.querySelector('[data-nav-toggle]');
  var mobileNav = document.querySelector('[data-mobile-nav]');
  function closeNav() {
    mobileNav.classList.remove('is-open');
    navToggle.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    document.body.style.overflow = '';
  }
  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = mobileNav.classList.toggle('is-open');
      navToggle.classList.toggle('is-open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
    mobileNav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeNav); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });
  }

  // FAQ accordion
  document.querySelectorAll('[data-faq-item]').forEach(function (item) {
    var btn = item.querySelector('[data-faq-question]');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  // Demo forms: validate lightly, send nothing
  document.querySelectorAll('[data-form]').forEach(function (form) {
    var status = form.querySelector('[data-form-status]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (status) { status.className = ''; status.textContent = ''; }
      if (!form.checkValidity()) {
        if (status) {
          status.className = 'alert';
          status.textContent = 'Please complete the required fields (and use a 5-digit ZIP code).';
        }
        var bad = form.querySelector(':invalid');
        if (bad) bad.focus();
        return;
      }
      form.reset();
      if (status) {
        status.className = 'alert';
        status.textContent = 'Thanks — this is a demo, so nothing was sent.';
      }
    });
  });

  // Smooth in-page anchors
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    var id = a.getAttribute('href');
    if (id.length <= 1) return;
    a.addEventListener('click', function (e) {
      var target = document.querySelector(id);
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });

  // Year stamp
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
})();
