/* Maison Ondé extras: live opening status, wave motif, gallery counter. */
(function () {
  'use strict';

  var TZ = 'America/New_York';
  var DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  /* Published hours, minutes from midnight, indexed by weekday (0 = Sunday). null = closed. */
  var HOURS = [
    [11 * 60, 17 * 60], null, [10 * 60, 20 * 60], [10 * 60, 20 * 60],
    [10 * 60, 20 * 60], [10 * 60, 20 * 60], [9 * 60, 18 * 60]
  ];

  function nowInStudioZone() {
    var parts = new Intl.DateTimeFormat('en-US', {
      timeZone: TZ, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
    }).formatToParts(new Date());
    var out = {};
    parts.forEach(function (p) { out[p.type] = p.value; });
    return { day: DAY_NAMES.indexOf(out.weekday), minutes: parseInt(out.hour, 10) * 60 + parseInt(out.minute, 10) };
  }

  function clock(mins) {
    var h = Math.floor(mins / 60), suffix = h >= 12 ? 'PM' : 'AM';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    var m = mins % 60;
    return h12 + (m ? ':' + (m < 10 ? '0' : '') + m : '') + ' ' + suffix;
  }

  /* Returns { open: boolean, text: string } for the given studio-local moment. */
  function statusAt(now) {
    var today = HOURS[now.day];
    if (today && now.minutes >= today[0] && now.minutes < today[1]) {
      return { open: true, text: 'Open now · until ' + clock(today[1]) };
    }
    if (today && now.minutes < today[0]) {
      return { open: false, text: 'Opens today at ' + clock(today[0]) };
    }
    for (var i = 1; i <= 7; i++) {
      var d = (now.day + i) % 7;
      if (HOURS[d]) {
        var label = i === 1 ? 'tomorrow' : DAY_NAMES[d];
        return { open: false, text: 'Opens ' + label + ' at ' + clock(HOURS[d][0]) };
      }
    }
    return { open: false, text: 'Closed' };
  }

  function initStatus() {
    var el = document.getElementById('liveStatus');
    if (!el || !window.Intl || !Intl.DateTimeFormat) return;
    var now = nowInStudioZone();
    var status = statusAt(now);
    el.textContent = status.text;
    var dot = document.querySelector('.hero__status-dot');
    if (dot) dot.classList.toggle('is-closed', !status.open);
    var rows = document.querySelectorAll('.hours__row');
    Array.prototype.forEach.call(rows, function (row) {
      row.classList.toggle('is-today', parseInt(row.dataset.day, 10) === now.day);
    });
  }

  /* Wave under each section kicker, revealed on intersection */
  var WAVE = '<svg class="wave" viewBox="0 0 120 12" width="120" height="12" fill="none" aria-hidden="true">' +
    '<path d="M1 6c5.9-7 11.8-7 17.7 0s11.8 7 17.7 0 11.8-7 17.7 0 11.8 7 17.7 0 11.8-7 17.7 0 11.8 7 17.7 0" ' +
    'stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

  function initWaves() {
    var kickers = document.querySelectorAll('.salon__text > .kicker, .services__head > .kicker, ' +
      '.gallery__head > .kicker, .team__head > .kicker, .testi > .kicker, .cta-final__inner > .kicker, #contact-heading');
    var waves = [];
    Array.prototype.forEach.call(kickers, function (k) {
      k.insertAdjacentHTML('afterend', WAVE);
      waves.push(k.nextElementSibling);
    });
    if (!('IntersectionObserver' in window)) {
      waves.forEach(function (w) { w.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    waves.forEach(function (w) { io.observe(w); });
  }

  /* "03 / 09" counter for the phone rail */
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function initGalleryCount() {
    var rail = document.getElementById('masonry');
    var out = document.getElementById('galleryCount');
    if (!rail || !out || !('IntersectionObserver' in window)) return;
    function visibleCards() {
      return Array.prototype.filter.call(rail.children, function (c) { return !c.classList.contains('is-hidden'); });
    }
    function update() {
      var cards = visibleCards();
      var railLeft = rail.getBoundingClientRect().left;
      var best = 0, bestDist = Infinity;
      cards.forEach(function (c, i) {
        var dist = Math.abs(c.getBoundingClientRect().left - railLeft);
        if (dist < bestDist) { bestDist = dist; best = i; }
      });
      out.textContent = pad(best + 1) + ' / ' + pad(cards.length);
    }
    var io = new IntersectionObserver(update, { root: rail, threshold: [0.5, 0.9] });
    Array.prototype.forEach.call(rail.children, function (c) { io.observe(c); });
    rail.addEventListener('scroll', update, { passive: true });
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.filter')) setTimeout(update, 60);
    });
    update();
  }

  initStatus();
  initWaves();
  initGalleryCount();
})();
