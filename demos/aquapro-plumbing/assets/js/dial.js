/* AquaPro Plumbing - hero "Arrival dial" */
(function () {
  'use strict';

  var DEG_PER_MIN = 6;
  var FULL_TURN_DEG = 360;
  var TYPICAL_MIN = 60;
  var HAND_MS = 1100;
  var SWEEP_MS = 1300;
  var SWEEP_START_MS = 250;
  var HAND_EASE = 'cubic-bezier(.16,1,.3,1)';
  var ZIP_PATTERN = /^\d{5}$/;

  var ZONES = {
    '80202': { name: 'LoDo', min: 25 },
    '80211': { name: 'Highlands', min: 30 },
    '80206': { name: 'Cherry Creek', min: 35 },
    '80226': { name: 'Lakewood', min: 45 },
    '80003': { name: 'Arvada', min: 50 },
    '80012': { name: 'Aurora', min: 50 },
    '80120': { name: 'Littleton', min: 55 },
    '80129': { name: 'Highlands Ranch', min: 60 }
  };

  var form = document.querySelector('[data-arrival-form]');
  var hand = document.querySelector('[data-dial-hand]');
  var msg = document.querySelector('[data-arrival-msg]');
  var minutesEl = document.querySelector('[data-dial-minutes]');
  var captionEl = document.querySelector('[data-dial-caption]');
  if (!form || !hand || !msg) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var timer = null;

  function setHand(deg, ms, easing) {
    hand.style.transition = ms ? 'transform ' + ms + 'ms ' + easing : 'none';
    hand.style.transform = 'rotate(' + deg + 'deg)';
  }

  function showMessage(text) {
    msg.classList.remove('is-in');
    msg.textContent = text;
    window.clearTimeout(timer);
    timer = window.setTimeout(function () { msg.classList.add('is-in'); }, reduceMotion ? 0 : HAND_MS);
  }

  function setReadout(minutes, caption) {
    minutesEl.textContent = String(minutes);
    captionEl.textContent = caption;
  }

  function lookup(zip) {
    var zone = ZONES[zip];
    if (!zone) {
      setHand(FULL_TURN_DEG, reduceMotion ? 0 : HAND_MS, HAND_EASE);
      setReadout(TYPICAL_MIN, 'min');
      showMessage("Outside our quick-response map. Call and we'll confirm.");
      return;
    }
    setHand(zone.min * DEG_PER_MIN, reduceMotion ? 0 : HAND_MS, HAND_EASE);
    setReadout(zone.min, 'min');
    showMessage('A plumber can be in ' + zone.name + ' in about ' + zone.min + ' min.');
  }

  function onSubmit(event) {
    event.preventDefault();
    var input = form.elements.zip;
    var zip = input.value.trim();
    if (!ZIP_PATTERN.test(zip)) {
      input.setAttribute('aria-invalid', 'true');
      showMessage('Please enter a 5-digit ZIP code.');
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');
    lookup(zip);
  }

  function startSweep() {
    if (reduceMotion) {
      setHand(FULL_TURN_DEG, 0);
      msg.classList.add('is-in');
      return;
    }
    setHand(0, 0);
    window.setTimeout(function () {
      setHand(FULL_TURN_DEG, SWEEP_MS, HAND_EASE);
      msg.classList.add('is-in');
    }, SWEEP_START_MS);
  }

  form.addEventListener('submit', onSubmit);
  startSweep();
})();
