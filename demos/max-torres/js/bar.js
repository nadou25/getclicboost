/* The 12-Week Bar: play the growth once when the chart scrolls into view. */
document.addEventListener('DOMContentLoaded', () => {
  const REVEAL_THRESHOLD = 0.4;
  const bar = document.getElementById('bar12');
  if (!bar) return;

  const show = () => bar.classList.add('is-in');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    show();
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      show();
      observer.disconnect();
    }
  }, { threshold: REVEAL_THRESHOLD });
  observer.observe(bar);
});
