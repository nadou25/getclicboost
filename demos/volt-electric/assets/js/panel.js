(function () {
  'use strict';
  var FLIP_STEP_MS = 70;
  var FLIP_DURATION_MS = 420;
  var panel = document.querySelector('.panel');
  if (!panel) return;

  var buttons = Array.prototype.slice.call(panel.querySelectorAll('.brk'));
  var details = Array.prototype.slice.call(document.querySelectorAll('.pd'));
  var handles = Array.prototype.slice.call(panel.querySelectorAll('.brk__handle, .panel__handle'));
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function select(index) {
    buttons.forEach(function (btn, i) {
      btn.setAttribute('aria-pressed', String(i === index));
    });
    details.forEach(function (pd, i) {
      pd.classList.toggle('is-active', i === index);
    });
  }

  function flipAll() {
    handles.forEach(function (h, i) {
      h.style.transitionDelay = i * FLIP_STEP_MS + 'ms';
    });
    panel.classList.add('is-on');
    var total = handles.length * FLIP_STEP_MS + FLIP_DURATION_MS;
    window.setTimeout(function () {
      handles.forEach(function (h) { h.style.transitionDelay = ''; });
      select(0);
    }, total);
  }

  panel.addEventListener('click', function (e) {
    var btn = e.target.closest('.brk');
    if (btn) select(buttons.indexOf(btn));
  });

  if (reduced || !('IntersectionObserver' in window)) {
    panel.classList.add('is-on');
    select(0);
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    if (entries.some(function (en) { return en.isIntersecting; })) {
      io.disconnect();
      flipAll();
    }
  }, { threshold: 0.35 });
  io.observe(panel);
  window.setTimeout(function () {
    if (!panel.classList.contains('is-on')) { io.disconnect(); flipAll(); }
  }, 6000);
})();
