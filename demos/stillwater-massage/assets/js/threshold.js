/* The Threshold band: one-time reveal, video that plays only while visible */
(function () {
  'use strict';

  var REVEAL_RATIO = 0.35;
  var VIDEO_RATIO = 0.1;
  var section = document.querySelector('.threshold');
  if (!section) return;

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var video = section.querySelector('.threshold-video');
  var hasObserver = 'IntersectionObserver' in window;

  function reveal() { section.classList.add('is-in'); }

  function watchReveal() {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        reveal();
        io.disconnect();
      });
    }, { threshold: REVEAL_RATIO });
    io.observe(section);
  }

  function freezeVideo() {
    video.removeAttribute('autoplay');
    video.pause();
    video.preload = 'metadata';
    video.load();
  }

  function playWhenVisible() {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var attempt = video.play();
          if (attempt && attempt.catch) attempt.catch(function () { /* autoplay refused: the dark panel stays */ });
        } else {
          video.pause();
        }
      });
    }, { threshold: VIDEO_RATIO });
    vio.observe(section);
  }

  if (reducedMotion || !hasObserver) reveal(); else watchReveal();

  if (!video) return;
  if (reducedMotion) freezeVideo();
  else if (hasObserver) playWhenVisible();
})();
