(function () {
  'use strict';

  var IN_VIEW_THRESHOLD = 0.2;
  var SAFETY_NET_MS = 3500;
  var DEFAULT_VEHICLE = 'suv';

  /* Interlude: image settles and the line rises when the band comes into view */
  function initInterlude() {
    var band = document.querySelector('.interlude');
    if (!band) return;
    var reveal = function () { band.classList.add('is-in'); };
    if (!('IntersectionObserver' in window)) { reveal(); return; }
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) {
        reveal();
        io.disconnect();
      }
    }, { threshold: IN_VIEW_THRESHOLD });
    io.observe(band);
    window.setTimeout(reveal, SAFETY_NET_MS);
  }

  /* Rates: phone vehicle switch (CSS only uses it on narrow screens) */
  function initRateSwitch() {
    var group = document.getElementById('rateSwitch');
    var wrap = document.getElementById('ratesWrap');
    if (!group || !wrap) return;
    var buttons = Array.prototype.slice.call(group.querySelectorAll('.rate-btn'));

    function select(vehicle) {
      wrap.setAttribute('data-vehicle', vehicle);
      buttons.forEach(function (btn) {
        var on = btn.getAttribute('data-vehicle') === vehicle;
        btn.classList.toggle('is-on', on);
        btn.setAttribute('aria-pressed', String(on));
      });
    }

    group.addEventListener('click', function (event) {
      var btn = event.target.closest('.rate-btn');
      if (btn) select(btn.getAttribute('data-vehicle'));
    });
    group.hidden = false;
    select(DEFAULT_VEHICLE);
  }

  initInterlude();
  initRateSwitch();
})();
