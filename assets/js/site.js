/* ==========================================================================
   Clicboost — U.S. site behaviour (no dependencies)
   ========================================================================== */
(function () {
  'use strict';

  /**
   * The founding offer. `spotsTaken` is the ONLY number to change when a
   * founding client signs. It must always reflect reality.
   *
   * When it reaches 10 the page switches by itself to an honest "spots are
   * taken, sites are now $490" notice (see `renderSpots`), but the copy still
   * has to be rewritten by hand soon after: title and meta description, the
   * hero line, "Why $144?", the price card, the FAQ, the JSON-LD offer in
   * index.html and the share image (assets/images/og-us.png).
   */
  var OFFER = Object.freeze({
    foundingSpots: 10,
    spotsTaken: 0
  });

  // Web3Forms forwards the request to the Clicboost mailbox. Its access key is
  // meant to sit in public page code: it can only send mail to that one inbox.
  var FORM_ENDPOINT = 'https://api.web3forms.com/submit';
  var FORM_ACCESS_KEY = '2147c5ae-40b9-4668-80dd-26c29244c1f4';
  var FORM_TIMEOUT_MS = 15000;
  var CONTACT_EMAIL = 'contact@getclicboost.com';
  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var doc = document;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function all(selector, root) {
    return Array.prototype.slice.call((root || doc).querySelectorAll(selector));
  }

  /* ---------- Founding spots ---------- */
  function renderSpots() {
    var taken = Math.min(Math.max(OFFER.spotsTaken, 0), OFFER.foundingSpots);
    var left = OFFER.foundingSpots - taken;
    all('[data-spots-left]').forEach(function (el) { el.textContent = String(left); });
    all('[data-meter]').forEach(function (meter) {
      all('i', meter).forEach(function (seg, index) {
        seg.classList.toggle('is-taken', index < taken);
      });
    });
    // Never advertise $144 with no spot left: swap in the sold-out wording.
    var soldOut = left === 0;
    doc.documentElement.classList.toggle('is-sold-out', soldOut);
    all('[data-founding]').forEach(function (el) { el.hidden = soldOut; });
    all('[data-soldout]').forEach(function (el) { el.hidden = !soldOut; });
  }

  /* ---------- Navigation ---------- */
  function initNav() {
    var nav = doc.getElementById('nav');
    var menu = doc.getElementById('menu');
    var toggle = doc.querySelector('.nav-toggle');

    // Pages that hard-code `is-stuck` (legal, privacy) keep their border at all times.
    if (nav && !nav.classList.contains('is-stuck')) {
      var onScroll = function () { nav.classList.toggle('is-stuck', window.scrollY > 8); };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }
    if (!menu || !toggle) return;

    var behindMenu = all('main, footer');

    function setOpen(open) {
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      doc.body.classList.toggle('menu-open', open);
      // Keep keyboard and screen-reader focus out of the page hidden behind the menu.
      behindMenu.forEach(function (el) { el.inert = open; });
    }

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });
    // The brand and the header button stay clickable above the open menu.
    if (nav) {
      nav.addEventListener('click', function (event) {
        if (event.target.closest('a')) setOpen(false);
      });
    }
    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 960) setOpen(false);
    });
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    var items = all('[data-reveal]');
    if (!items.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    items.forEach(function (el) { observer.observe(el); });
    // Safety net: never leave content hidden if the observer misfires.
    window.setTimeout(function () {
      items.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight) el.classList.add('is-in');
      });
    }, 2500);
  }

  /* ---------- Filmstrip (seamless loop) ---------- */
  function initStrip() {
    var strip = doc.querySelector('[data-strip]');
    if (!strip || reduceMotion) return;
    var track = strip.querySelector('.strip-track');
    if (!track) return;
    all('.frame', track).forEach(function (frame) {
      var clone = frame.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.setAttribute('tabindex', '-1');
      all('img', clone).forEach(function (img) { img.setAttribute('alt', ''); });
      track.appendChild(clone);
    });
    strip.classList.add('is-live');
  }

  /* ---------- The eight demos, shown on devices ---------- */
  var WORK_DIR = 'assets/images/work/';
  var STAGE_INTERVAL_MS = 3800;
  var STAGE_THRESHOLD = 0.35;
  var FAN_INTERVAL_MS = 5000;
  var FAN_SIDE_LAG_MS = 120;
  var FAN_THRESHOLD = 0.4;

  function readScenes() {
    return all('.work-card').map(function (card) {
      var match = /demos\/([^/]+)\//.exec(card.getAttribute('href') || '');
      var name = card.querySelector('h3');
      var place = card.querySelector('.work-meta .label');
      var trade = card.querySelector('p');
      if (!match || !name) return null;
      return Object.freeze({
        slug: match[1],
        name: name.textContent.trim(),
        caption: [name, trade, place].filter(Boolean).map(function (el) { return el.textContent.trim(); }).join(' · ')
      });
    }).filter(Boolean);
  }

  function sceneIndex(scenes, slug) {
    return scenes.map(function (scene) { return scene.slug; }).indexOf(slug);
  }

  // Cross-fade: load the next picture in a second <img>, then swap which one is shown.
  function crossfade(screen, src) {
    var current = screen.querySelector('img.is-on');
    var next = all('img', screen).filter(function (img) { return img !== current; })[0];
    if (!next) {
      next = doc.createElement('img');
      next.alt = '';
      next.decoding = 'async';
      screen.appendChild(next);
    }
    next.onload = function () {
      next.classList.add('is-on');
      if (!current) return;
      // The description follows the picture that is shown; the hidden one goes silent.
      next.alt = current.alt || next.alt;
      current.alt = '';
      current.classList.remove('is-on');
    };
    next.src = src;
  }

  // Call `tick` every `interval` ms, but only while `el` is on screen and the tab is in front.
  function runWhileVisible(el, interval, threshold, tick) {
    var timer = 0;
    var visible = false;
    var paused = false;

    function sync() {
      var shouldRun = visible && !paused && !doc.hidden;
      if (shouldRun && !timer) {
        timer = window.setInterval(tick, interval);
      } else if (!shouldRun && timer) {
        window.clearInterval(timer);
        timer = 0;
      }
    }

    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      sync();
    }, { threshold: threshold }).observe(el);
    doc.addEventListener('visibilitychange', sync);
    return Object.freeze({ setPaused: function (state) { paused = state; sync(); } });
  }

  /* Studio section: a browser and a phone that walk through the demos. */
  function initStage() {
    var stage = doc.querySelector('[data-stage]');
    if (!stage || reduceMotion || !('IntersectionObserver' in window)) return;
    var scenes = readScenes();
    var wide = stage.querySelector('[data-stage-wide]');
    var tall = stage.querySelector('[data-stage-tall]');
    if (scenes.length < 2 || !wide || !tall) return;

    var nameEl = stage.querySelector('[data-stage-name]');
    var captionEl = stage.querySelector('[data-stage-caption]');
    var indexEl = stage.querySelector('[data-stage-index]');
    var index = Math.max(sceneIndex(scenes, stage.getAttribute('data-stage-start')), 0);

    function showNext() {
      index = (index + 1) % scenes.length;
      var scene = scenes[index];
      crossfade(wide.parentNode, WORK_DIR + scene.slug + '-hero.webp');
      crossfade(tall.parentNode, WORK_DIR + scene.slug + '-phone.webp');
      if (nameEl) nameEl.textContent = scene.name;
      if (captionEl) captionEl.textContent = scene.caption;
      if (indexEl) indexEl.textContent = (index < 9 ? '0' : '') + (index + 1);
    }

    var ticker = runWhileVisible(stage, STAGE_INTERVAL_MS, STAGE_THRESHOLD, showNext);
    // Pause under a real mouse only: on touch, "enter" fires on tap and "leave" may never come.
    function pauseOnMouse(state) {
      return function (event) { if (event.pointerType === 'mouse') ticker.setPaused(state); };
    }
    stage.addEventListener('pointerenter', pauseOnMouse(true));
    stage.addEventListener('pointerleave', pauseOnMouse(false));
    stage.classList.add('is-live');
  }

  /* Hero: three phones. Each keeps its own place in the list, so two never show the same demo. */
  function initFan() {
    var fan = doc.querySelector('[data-fan]');
    if (!fan || reduceMotion || !('IntersectionObserver' in window)) return;
    var scenes = readScenes();
    var screens = ['.fan-mid', '.fan-left', '.fan-right'].map(function (selector) {
      return fan.querySelector(selector + ' .stage-screen');
    });
    if (scenes.length <= screens.length || screens.some(function (screen) { return !screen; })) return;

    var starts = screens.map(function (screen) {
      var match = /([^/]+)-phone\.webp/.exec(screen.querySelector('img').getAttribute('src') || '');
      return match ? sceneIndex(scenes, match[1]) : -1;
    });
    if (starts.indexOf(-1) !== -1) return;

    var step = 0;

    function show(position, offset) {
      var scene = scenes[(starts[position] + offset) % scenes.length];
      crossfade(screens[position], WORK_DIR + scene.slug + '-phone.webp');
    }

    runWhileVisible(fan, FAN_INTERVAL_MS, FAN_THRESHOLD, function () {
      step += 1;
      var offset = step;
      show(0, offset);
      window.setTimeout(function () { show(1, offset); show(2, offset); }, FAN_SIDE_LAG_MS);
    });
  }

  /* Work grid on touch screens: there is no hover, so each tall preview scrolls once by itself. */
  var TOUR_DOWN_MS = 6000;
  var TOUR_HOLD_MS = 700;
  var TOUR_BACK_MS = 1200;
  var TOUR_THRESHOLD = 0.6;

  function isOnScreen(el) {
    var rect = el.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < window.innerHeight;
  }

  function initWorkTour() {
    var touchOnly = window.matchMedia && window.matchMedia('(hover: none)').matches;
    if (!touchOnly || reduceMotion || !('IntersectionObserver' in window)) return;
    var waiting = [];
    var busy = false;
    var observer = null;

    function runNext() {
      var card = waiting[0];
      waiting = waiting.slice(1);
      if (!card) { busy = false; return; }
      if (!isOnScreen(card)) {
        // Scrolled away before its turn: give it another chance later.
        observer.observe(card.querySelector('.work-shot'));
        runNext();
        return;
      }
      busy = true;
      card.classList.add('is-touring');
      window.setTimeout(function () {
        card.classList.remove('is-touring');
        window.setTimeout(runNext, TOUR_BACK_MS);
      }, TOUR_DOWN_MS + TOUR_HOLD_MS);
    }

    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        waiting = waiting.concat(entry.target.closest('.work-card'));
      });
      if (!busy) runNext();
    }, { threshold: TOUR_THRESHOLD });
    all('.work-card .work-shot').forEach(function (shot) { observer.observe(shot); });
  }

  /* ---------- Analytics events ----------
     Google Analytics is only downloaded after the visitor accepts (see consent.js);
     until then these calls just sit in a local queue and nothing leaves the browser. */
  function initEvents() {
    doc.addEventListener('click', function (event) {
      var el = event.target.closest ? event.target.closest('[data-event]') : null;
      if (!el || typeof window.gtag !== 'function') return;
      try { window.gtag('event', el.getAttribute('data-event')); } catch (err) { /* analytics must never break the page */ }
    });
  }

  /* ---------- Claim form ---------- */
  var MESSAGES = Object.freeze({
    name: 'Please tell us your name.',
    email: 'Please enter a valid email address.',
    business: 'Please tell us the name of your business.',
    trade: 'Please tell us what your business does.',
    location: 'Please tell us your city and state.'
  });

  function readForm(form) {
    var data = {};
    all('input, textarea', form).forEach(function (field) {
      if (field.name) data[field.name] = field.value.trim();
    });
    return data;
  }

  function validate(data) {
    var errors = {};
    ['name', 'business', 'trade', 'location'].forEach(function (key) {
      if (!data[key] || data[key].length < 2) errors[key] = MESSAGES[key];
    });
    if (!data.email || !EMAIL_PATTERN.test(data.email)) errors.email = MESSAGES.email;
    return errors;
  }

  function showErrors(form, errors) {
    var firstInvalid = null;
    all('.field', form).forEach(function (wrap) {
      var input = wrap.querySelector('input, textarea');
      var slot = wrap.querySelector('.err');
      if (!input || !slot) return;
      var message = errors[input.name] || '';
      slot.textContent = message;
      wrap.classList.toggle('has-error', Boolean(message));
      if (message) {
        input.setAttribute('aria-invalid', 'true');
        if (!firstInvalid) firstInvalid = input;
      } else {
        input.removeAttribute('aria-invalid');
      }
    });
    if (firstInvalid) firstInvalid.focus();
  }

  function setStatus(statusEl, html, isError) {
    statusEl.innerHTML = html;
    statusEl.classList.toggle('is-error', Boolean(isError));
  }

  function initForm() {
    var form = doc.getElementById('claimForm');
    var done = doc.getElementById('claimDone');
    var statusEl = doc.getElementById('claimStatus');
    if (!form || !done || !statusEl) return;
    var button = form.querySelector('button[type="submit"]');
    var fallback = 'Sorry — the form could not be sent. Please email us at <a href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + '</a> and we will reply within one business day.';

    form.addEventListener('input', function (event) {
      var wrap = event.target.closest('.field.has-error');
      if (!wrap) return;
      wrap.classList.remove('has-error');
      var slot = wrap.querySelector('.err');
      if (slot) slot.textContent = '';
      event.target.removeAttribute('aria-invalid');
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var data = readForm(form);

      // Honeypot: bots fill it, people never see it. Pretend it worked.
      if (data.botcheck) { form.hidden = true; done.hidden = false; return; }

      var errors = validate(data);
      showErrors(form, errors);
      if (Object.keys(errors).length) {
        setStatus(statusEl, 'Please check the highlighted fields.', true);
        return;
      }

      setStatus(statusEl, 'Sending…', false);
      button.disabled = true;

      var payload = {
        access_key: FORM_ACCESS_KEY,
        subject: 'Founding spot request — ' + data.business + ' (' + data.location + ')',
        from_name: 'getclicboost.com',
        name: data.name,
        email: data.email,
        business: data.business,
        trade: data.trade,
        location: data.location,
        current_site: data.current_site || '—',
        message: data.message || '—'
      };

      // Whatever goes wrong, the visitor gets the email address instead of a dead form.
      var fail = function () {
        setStatus(statusEl, fallback, true);
        button.disabled = false;
      };
      var controller = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = controller ? window.setTimeout(function () { controller.abort(); }, FORM_TIMEOUT_MS) : 0;
      var settle = function () { if (timer) window.clearTimeout(timer); };

      try {
        fetch(FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
          signal: controller ? controller.signal : undefined
        })
          .then(function (response) {
            if (!response.ok) throw new Error('Form service answered ' + response.status);
            return response.json();
          })
          .then(function (result) {
            settle();
            if (String(result && result.success) !== 'true') throw new Error('Form service refused the request');
            form.hidden = true;
            done.hidden = false;
            done.focus();
            if (typeof window.gtag === 'function') {
              try { window.gtag('event', 'claim_sent'); } catch (err) { /* ignore analytics failures */ }
            }
          })
          .catch(function () { settle(); fail(); });
      } catch (err) {
        settle();
        fail();
      }
    });
  }

  /* ---------- Boot ---------- */
  function safely(step) {
    try { step(); } catch (err) { /* one broken part must not take the rest of the page down */ }
  }

  function boot() {
    // Reveal first: if it fails, the head script un-hides the content (window.cbReady stays unset).
    safely(function () { initReveal(); window.cbReady = true; });
    [renderSpots, initNav, initStrip, initStage, initFan, initWorkTour, initEvents, initForm].forEach(safely);
    safely(function () {
      all('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
    });
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
