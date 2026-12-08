(function () {
  'use strict';

  /* Arrival card: the status line cross-fades once through four steps, then stays on the last. */
  var STEP_MS = 2800;
  var START_DELAY_MS = 1500;
  var LEAVE_MS = 500;

  var card = document.getElementById('arrival');
  if (!card) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var lines = Array.prototype.slice.call(card.querySelectorAll('.arrival-line'));
  var last = lines.length - 1;
  if (last < 1) return;

  function show(index) {
    lines.forEach(function (line, i) {
      line.classList.toggle('is-active', i === index);
      line.classList.remove('is-leaving');
    });
    card.classList.toggle('is-final', index === last);
  }

  function advance(from) {
    var next = from + 1;
    var current = lines[from];
    current.classList.remove('is-active');
    current.classList.add('is-leaving');
    lines[next].classList.add('is-active');
    window.setTimeout(function () { current.classList.remove('is-leaving'); }, LEAVE_MS);
    card.classList.toggle('is-final', next === last);
    if (next < last) window.setTimeout(function () { advance(next); }, STEP_MS);
  }

  card.classList.add('is-live');
  show(0);
  window.setTimeout(function () { advance(0); }, START_DELAY_MS + STEP_MS);
})();
