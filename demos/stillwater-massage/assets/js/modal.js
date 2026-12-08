/* Stillwater Massage Studio: accessible modal (focus trap, Escape, backdrop click) */
(function () {
  'use strict';

  var lastFocused = null;
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function trapFocus(e, modal) {
    if (e.key !== 'Tab') return;
    var items = Array.prototype.filter.call(modal.querySelectorAll(FOCUSABLE), function (el) {
      return el.offsetParent !== null;
    });
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  window.openModal = function (id) {
    var modal = document.getElementById(id);
    if (!modal) return;
    lastFocused = document.activeElement;
    modal.classList.add('on');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    window.setTimeout(function () {
      var items = modal.querySelectorAll(FOCUSABLE);
      if (items.length) items[0].focus();
    }, 50);
    modal._trap = function (e) { trapFocus(e, modal); };
    document.addEventListener('keydown', modal._trap);
  };

  window.closeModal = function (id) {
    var modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove('on');
    modal.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.modal-backdrop.on')) document.body.style.overflow = '';
    if (modal._trap) { document.removeEventListener('keydown', modal._trap); modal._trap = null; }
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  };

  document.addEventListener('click', function (e) {
    if (e.target.classList && e.target.classList.contains('modal-backdrop') && e.target.id) {
      window.closeModal(e.target.id);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var open = document.querySelector('.modal-backdrop.on');
      if (open && open.id) window.closeModal(open.id);
    }
  });
})();
