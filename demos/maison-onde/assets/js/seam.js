/* The Seam: draggable her / him split hero.
   Only transform is animated (the seam position is the CSS variable --x, a percentage). */
(function () {
  'use strict';

  var hero = document.querySelector('[data-seam]');
  if (!hero) return;
  var stage = hero.querySelector('.seam__stage');
  var handle = hero.querySelector('.seam__handle');
  if (!stage || !handle) return;

  var CFG = {
    REST: 50, START: 100,
    DRAG_MIN: 8, DRAG_MAX: 92,
    HOVER_MIN: 20, HOVER_MAX: 80,
    INTRO_DELAY_MS: 400, INTRO_MS: 1600,
    SWEEP_DELAY_MS: 500, SWEEP_MS: 1200, SWEEP_DEPTH: 12,
    LERP: 0.08, EPSILON: 0.05,
    STEP: 5, STEP_BIG: 10,
    PHONE_QUERY: '(max-width: 760px)'
  };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var state = { pos: CFG.START, target: CFG.REST, dragging: false, introDone: false, token: 0, follow: 0 };

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function easeOut(t) { return 1 - Math.pow(1 - t, 4); }

  function render(p) {
    state.pos = p;
    hero.style.setProperty('--x', p.toFixed(3) + '%');
    handle.setAttribute('aria-valuenow', String(Math.round(p)));
  }

  /* Run a time-based animation; returns false from the callback token check when cancelled. */
  function tween(ms, positionAt, done) {
    var token = ++state.token;
    var start = performance.now();
    function step(now) {
      if (token !== state.token) return;
      var t = Math.min(1, (now - start) / ms);
      render(positionAt(t));
      if (t < 1) { requestAnimationFrame(step); } else if (done) { done(); }
    }
    requestAnimationFrame(step);
  }

  function cancelMotion() {
    state.token += 1;
    cancelAnimationFrame(state.follow);
    state.follow = 0;
  }

  function percentFromX(clientX) {
    var rect = stage.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * 100;
  }

  /* Pointer ease toward the cursor (desktop only) */
  function followLoop() {
    var diff = state.target - state.pos;
    if (Math.abs(diff) < CFG.EPSILON) { state.follow = 0; return; }
    render(state.pos + diff * CFG.LERP);
    state.follow = requestAnimationFrame(followLoop);
  }
  function onHover(e) {
    if (e.pointerType !== 'mouse' || state.dragging || !state.introDone) return;
    state.target = clamp(percentFromX(e.clientX), CFG.HOVER_MIN, CFG.HOVER_MAX);
    if (!state.follow) state.follow = requestAnimationFrame(followLoop);
  }

  /* Dragging (mouse, touch, pen) */
  function onDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    cancelMotion();
    state.dragging = true;
    state.introDone = true;
    hero.classList.add('is-dragging');
    try { stage.setPointerCapture(e.pointerId); } catch (err) { /* capture is optional */ }
    render(clamp(percentFromX(e.clientX), CFG.DRAG_MIN, CFG.DRAG_MAX));
  }
  function onMove(e) {
    if (!state.dragging) return;
    render(clamp(percentFromX(e.clientX), CFG.DRAG_MIN, CFG.DRAG_MAX));
  }
  function onUp() {
    state.dragging = false;
    state.target = state.pos;
    hero.classList.remove('is-dragging');
  }

  /* Keyboard on the focusable handle */
  function onKey(e) {
    var step = e.shiftKey ? CFG.STEP_BIG : CFG.STEP;
    var next = null;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = state.pos - step;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = state.pos + step;
    if (e.key === 'Home') next = CFG.DRAG_MIN;
    if (e.key === 'End') next = CFG.DRAG_MAX;
    if (next === null) return;
    e.preventDefault();
    cancelMotion();
    state.introDone = true;
    render(clamp(next, CFG.DRAG_MIN, CFG.DRAG_MAX));
    state.target = state.pos;
  }

  /* Intro glide 100 -> 50, then on phones one slow sweep 50 -> 38 -> 50 */
  function sweep() {
    var depth = CFG.SWEEP_DEPTH;
    tween(CFG.SWEEP_MS, function (t) { return CFG.REST - depth * Math.sin(Math.PI * t); }, function () {
      state.introDone = true;
    });
  }
  function intro() {
    var from = CFG.START, span = CFG.START - CFG.REST;
    var phone = window.matchMedia(CFG.PHONE_QUERY).matches;
    setTimeout(function () {
      tween(CFG.INTRO_MS, function (t) { return from - span * easeOut(t); }, function () {
        state.introDone = true;
        if (phone) setTimeout(function () { if (!state.dragging && state.token) sweep(); }, CFG.SWEEP_DELAY_MS);
      });
    }, CFG.INTRO_DELAY_MS);
  }

  function init() {
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onUp);
    handle.addEventListener('keydown', onKey);
    if (reduceMotion) {
      render(CFG.REST);
      hero.classList.add('is-ready');
      state.introDone = true;
      return;
    }
    render(CFG.START);
    hero.classList.add('is-ready');
    if (canHover) hero.addEventListener('pointermove', onHover);
    intro();
  }

  init();
})();
