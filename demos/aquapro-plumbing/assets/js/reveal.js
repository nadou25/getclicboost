/* AquaPro Plumbing - scroll reveal, floating call chip, process pipe */
(function () {
  'use strict';

  var STAGGER_MS = 80;
  var MAX_STAGGER_STEPS = 5;
  var REVEAL_MS = 700;
  var REVEAL_THRESHOLD = 0.15;
  var RAIL_THRESHOLD = 0.3;
  var HERO_SELECTOR = '.hero-cinema, .page-hero-editorial';

  var hasObserver = 'IntersectionObserver' in window;

  function staggerIndex(el) {
    var siblings = Array.prototype.filter.call(el.parentElement.children, function (n) {
      return n.hasAttribute('data-reveal');
    });
    return Math.min(siblings.indexOf(el), MAX_STAGGER_STEPS);
  }

  function finishReveal(el, delay) {
    window.setTimeout(function () {
      el.removeAttribute('data-reveal');
      el.classList.remove('is-revealed');
      el.style.removeProperty('--reveal-delay');
    }, REVEAL_MS + delay + 80);
  }

  function initReveal() {
    var items = document.querySelectorAll('[data-reveal]');
    if (!hasObserver) {
      items.forEach(function (el) { el.classList.add('is-revealed'); });
      return;
    }
    items.forEach(function (el) {
      el.style.setProperty('--reveal-delay', staggerIndex(el) * STAGGER_MS + 'ms');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        io.unobserve(el);
        el.classList.add('is-revealed');
        finishReveal(el, staggerIndex(el) * STAGGER_MS);
      });
    }, { threshold: REVEAL_THRESHOLD });
    items.forEach(function (el) { io.observe(el); });
  }

  function initChip() {
    var chip = document.querySelector('.float-chip-call');
    if (!chip) return;
    var hero = document.querySelector(HERO_SELECTOR);
    if (!hero || !hasObserver) {
      chip.classList.add('is-shown');
      return;
    }
    new IntersectionObserver(function (entries) {
      chip.classList.toggle('is-shown', !entries[0].isIntersecting);
    }).observe(hero);
  }

  function initRail() {
    var rail = document.querySelector('[data-rail]');
    if (!rail) return;
    if (!hasObserver) {
      rail.classList.add('is-drawn');
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      rail.classList.add('is-drawn');
      io.disconnect();
    }, { threshold: RAIL_THRESHOLD });
    io.observe(rail);
  }

  initReveal();
  initChip();
  initRail();
})();
