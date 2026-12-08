/* Stillwater Massage Studio: demo forms. Validates lightly and sends nothing. */
(function () {
  'use strict';

  document.querySelectorAll('form[data-demo-form]').forEach(function (form) {
    var status = form.querySelector('.form-status');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      form.querySelectorAll('[required]').forEach(function (f) {
        var v = f.value.trim();
        var bad = !v || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
        f.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (bad && !firstBad) firstBad = f;
      });
      if (!status) return;
      if (firstBad) {
        status.className = 'form-status is-error';
        status.textContent = 'Please check the highlighted fields and try again.';
        firstBad.focus();
        return;
      }
      status.className = 'form-status is-ok';
      status.textContent = 'Thanks — this is a demo, so nothing was sent.';
    });
  });
})();
