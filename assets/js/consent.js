/* ============================================================
   Clicboost — Bandeau de consentement (cookies & mesure d'audience)
   Autonome : fonctionne sur toutes les pages (home + mentions).
   - Mémoire du choix : localStorage « cb-consent » (accepted | refused)
   - Google Analytics en Consent Mode v2 : « denied » par défaut ; sur les pages
     anglaises le script Google n'est téléchargé qu'après acceptation, et un refus
     ultérieur efface les cookies _ga
   - Les préférences fonctionnelles (thème, langue) restent exemptées
   - Réouvrable via tout élément [data-cb-open-consent]
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'cb-consent';
  var GA_ID = 'G-4MEBVWBRNJ';
  var GA_HOST = 'googletagmanager.com/gtag/js';
  // On a first visit the banner waits for the page's own entrance to finish.
  var FIRST_SHOW_DELAY_MS = 1200;

  var T = {
    fr: {
      title: 'Votre vie privée',
      body: 'Ce site utilise des cookies de mesure d’audience (Google Analytics) pour améliorer votre expérience, et conserve vos préférences (thème, langue). Vous pouvez accepter ou refuser ces cookies.',
      accept: 'Tout accepter',
      refuse: 'Refuser',
      more: 'En savoir plus',
      aria: 'Bandeau de consentement aux cookies'
    },
    en: {
      title: 'Your privacy',
      body: 'Google Analytics cookies help us see which pages are useful. They load only if you accept.',
      accept: 'Accept',
      refuse: 'Decline',
      more: 'Learn more',
      aria: 'Cookie consent banner'
    }
  };

  // La langue de la page (<html lang>) décide : le site principal est en anglais,
  // seules les anciennes pages privées (paiement) restent en français.
  function lang() {
    var l = document.documentElement.lang || 'en';
    return String(l).slice(0, 2) === 'fr' ? 'fr' : 'en';
  }

  function read() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function write(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }

  // Télécharge le script Google Analytics s'il n'est pas déjà dans la page
  // (les anciennes pages françaises l'ont encore dans leur <head>).
  function loadAnalytics() {
    try {
      if (document.querySelector('script[src*="' + GA_HOST + '"]')) return;
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.' + GA_HOST + '?id=' + GA_ID;
      document.head.appendChild(s);
    } catch (e) {}
  }

  // Un refus après une acceptation doit aussi retirer les cookies déjà posés.
  function clearAnalyticsCookies() {
    try {
      var parts = location.hostname.split('.');
      var domains = [''];
      for (var i = 0; i < parts.length - 1; i++) domains.push('.' + parts.slice(i).join('.'));
      document.cookie.split(';').forEach(function (pair) {
        var name = pair.split('=')[0].trim();
        if (name.indexOf('_ga') !== 0) return;
        domains.forEach(function (domain) {
          document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (domain ? '; domain=' + domain : '');
        });
      });
    } catch (e) {}
  }

  // gtag est initialisé dans le <head> (Consent Mode, « denied » par défaut).
  // Ici on met à jour l'état du consentement, puis on charge ou on nettoie.
  function updateConsent(granted) {
    // Interrupteur officiel de GA : un refus après une acceptation arrête aussi
    // le script déjà chargé dans la page (plus aucun envoi), pas seulement les cookies.
    try { window['ga-disable-' + GA_ID] = !granted; } catch (e) {}
    try {
      if (window.gtag) window.gtag('consent', 'update', {
        analytics_storage: granted ? 'granted' : 'denied'
      });
    } catch (e) {}
    if (granted) loadAnalytics();
    else clearAnalyticsCookies();
  }
  // Les clics instrumentés (data-event) sont transmis à GA
  window.plausible = function (name) { try { if (window.gtag) window.gtag('event', name); } catch (e) {} };

  var bannerEl = null;
  var lastFocus = null;

  function removeBanner() {
    if (!bannerEl) return;
    bannerEl.classList.remove('is-visible');
    var el = bannerEl;
    bannerEl = null;
    window.setTimeout(function () { if (el && el.parentNode) el.parentNode.removeChild(el); }, 350);
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }

  function decide(choice) {
    write(choice);
    updateConsent(choice === 'accepted');
    removeBanner();
  }

  function buildBanner(delayMs) {
    if (bannerEl) return;
    var t = T[lang()];
    lastFocus = document.activeElement;

    var wrap = document.createElement('div');
    wrap.className = 'cookie-consent';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-live', 'polite');
    wrap.setAttribute('aria-label', t.aria);

    var text = document.createElement('div');
    text.className = 'cookie-consent-text';
    var h = document.createElement('p');
    h.className = 'cookie-consent-title';
    h.textContent = t.title;
    var p = document.createElement('p');
    p.className = 'cookie-consent-body';
    p.textContent = t.body + ' ';
    var a = document.createElement('a');
    a.className = 'cookie-consent-link';
    a.href = lang() === 'fr' ? 'mentions-legales.html#cookies' : 'privacy.html#cookies';
    a.textContent = t.more;
    p.appendChild(a);
    text.appendChild(h);
    text.appendChild(p);

    var actions = document.createElement('div');
    actions.className = 'cookie-consent-actions';

    var refuse = document.createElement('button');
    refuse.type = 'button';
    refuse.className = 'cookie-consent-btn cookie-consent-refuse';
    refuse.textContent = t.refuse;
    refuse.addEventListener('click', function () { decide('refused'); });

    var accept = document.createElement('button');
    accept.type = 'button';
    accept.className = 'cookie-consent-btn cookie-consent-accept';
    accept.textContent = t.accept;
    accept.addEventListener('click', function () { decide('accepted'); });

    actions.appendChild(refuse);
    actions.appendChild(accept);

    wrap.appendChild(text);
    wrap.appendChild(actions);
    document.body.appendChild(wrap);
    bannerEl = wrap;

    // Fermeture au clavier (Échap = refuser, choix explicite requis mais on respecte l'utilisateur)
    wrap.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { decide('refused'); }
    });

    window.setTimeout(function () {
      requestAnimationFrame(function () {
        if (bannerEl !== wrap) return;
        wrap.classList.add('is-visible');
        // Premier affichage automatique : ne pas voler le focus (un Entrée en cours
        // vaudrait consentement). Focus seulement quand le visiteur rouvre le bandeau.
        if (!delayMs) { try { accept.focus(); } catch (e) {} }
      });
    }, delayMs || 0);
  }

  // Réouverture depuis le footer / n'importe quel [data-cb-open-consent]
  window.cbOpenConsent = function () { buildBanner(); };
  document.addEventListener('click', function (e) {
    var trigger = e.target.closest ? e.target.closest('[data-cb-open-consent]') : null;
    if (trigger) { e.preventDefault(); buildBanner(); }
  });

  // Décision initiale
  var choice = read();
  if (choice === 'accepted') { updateConsent(true); return; }
  if (choice === 'refused') { updateConsent(false); return; }
  buildBanner(FIRST_SHOW_DELAY_MS);
})();
