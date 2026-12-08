/* Paws & Feathers - hero "Who's the patient?" switcher and quote reveal. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const PETS = ['dog', 'cat'];
  const FORM_VALUE = { dog: 'Dog', cat: 'Cat' };
  const AUTO_MS = 5000;
  const FALLBACK_MS = 4000;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function applyToItem(el, pet) {
    const on = el.dataset.pet === pet;
    if (el.classList.contains('pet-btn')) {
      el.setAttribute('aria-pressed', String(on));
      return;
    }
    const wasActive = el.classList.contains('is-active');
    el.classList.toggle('is-active', on);
    el.classList.toggle('is-out', !on && wasActive);
    if (on) el.classList.remove('is-out');
    else if (!wasActive) el.classList.remove('is-out');
    if (on) el.removeAttribute('aria-hidden');
    else el.setAttribute('aria-hidden', 'true');
  }

  function checkFormRadio(pet) {
    const radios = document.querySelectorAll('#petPicker input[type=radio]');
    radios.forEach((r) => {
      if (r.value === FORM_VALUE[pet] && !r.checked) {
        r.checked = true;
        r.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  }

  function initSwitcher() {
    const root = document.getElementById('heroSwitcher');
    const hero = document.getElementById('hero');
    const control = root && root.querySelector('.pet-switch');
    if (!root || !hero || !control) return;

    const items = hero.querySelectorAll('[data-pet]');
    let current = 'dog';
    let timer = null;
    let userTookOver = false;

    root.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });

    function show(pet) {
      current = pet;
      control.style.setProperty('--i', String(PETS.indexOf(pet)));
      items.forEach((el) => applyToItem(el, pet));
    }
    function stopAuto() { if (timer) { clearInterval(timer); timer = null; } }
    function startAuto() {
      if (reduceMotion || userTookOver || timer) return;
      timer = setInterval(() => show(PETS[(PETS.indexOf(current) + 1) % PETS.length]), AUTO_MS);
    }
    function choose(pet) {
      userTookOver = true;
      stopAuto();
      show(pet);
      checkFormRadio(pet);
    }

    control.addEventListener('click', (e) => {
      const btn = e.target.closest('.pet-btn');
      if (btn) choose(btn.dataset.pet);
    });
    control.addEventListener('keydown', (e) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      const next = PETS[(PETS.indexOf(current) + step + PETS.length) % PETS.length];
      choose(next);
      control.querySelector('.pet-btn[data-pet="' + next + '"]').focus();
    });

    if ('IntersectionObserver' in window && !reduceMotion) {
      new IntersectionObserver((entries) => {
        entries.forEach((en) => (en.isIntersecting ? startAuto() : stopAuto()));
      }, { threshold: 0.35 }).observe(hero);
    }
  }

  function initQuoteReveal() {
    const quote = document.querySelector('.fq');
    if (!quote) return;
    const reveal = () => quote.classList.add('in');
    if (reduceMotion || !('IntersectionObserver' in window)) { reveal(); return; }
    const obs = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) { reveal(); obs.disconnect(); }
    }, { threshold: 0.3 });
    obs.observe(quote);
    setTimeout(() => { if (!quote.classList.contains('in') && quote.getBoundingClientRect().top < innerHeight) reveal(); }, FALLBACK_MS);
  }

  initSwitcher();
  initQuoteReveal();
});
