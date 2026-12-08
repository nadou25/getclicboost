/* Stillwater Massage Studio: booking form (demo only, nothing is sent) */
(function () {
  'use strict';

  var form = document.getElementById('booking-form');
  if (!form) return;

  var MESSAGES = {
    required: 'Please fill in this field.',
    email: 'Please enter a valid email address.',
    phone: 'Please enter a valid phone number.',
    checkbox: 'Please confirm to continue.'
  };

  function isoDate(d) {
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  // Default date: two days from now
  var dateField = document.getElementById('f-date');
  if (dateField) {
    var d = new Date();
    dateField.min = isoDate(d);
    d.setDate(d.getDate() + 2);
    dateField.value = isoDate(d);
  }

  // Selected massage summary
  var select = document.getElementById('f-service');
  function selectedParts() {
    var opt = select.options[select.selectedIndex];
    var parts = opt.value.split('|');
    return { label: opt.textContent.split(' — ')[0].trim(), price: parts[1], length: parts[2] };
  }
  function updateRecap() {
    var s = selectedParts();
    var svc = document.getElementById('recap-service');
    var price = document.getElementById('recap-price');
    if (svc) svc.textContent = s.label + ' · ' + s.length;
    if (price) price.textContent = '$' + s.price;
  }
  if (select) {
    select.addEventListener('change', updateRecap);
    var preset = new URLSearchParams(window.location.search).get('service');
    if (preset) {
      for (var i = 0; i < select.options.length; i++) {
        if (select.options[i].value.indexOf(preset + '|') === 0) { select.selectedIndex = i; break; }
      }
    }
    updateRecap();
  }

  function showError(field, key) {
    var wrap = field.closest('.field') || field.closest('.field-check');
    if (!wrap) return;
    wrap.classList.add('error');
    field.setAttribute('aria-invalid', 'true');
    var err = wrap.querySelector('.field-error');
    if (!err) {
      err = document.createElement('div');
      err.className = 'field-error';
      err.id = field.id + '-error';
      field.setAttribute('aria-describedby', err.id);
      wrap.appendChild(err);
    }
    err.textContent = MESSAGES[key];
  }

  function clearError(field) {
    var wrap = field.closest('.field') || field.closest('.field-check');
    if (!wrap) return;
    wrap.classList.remove('error');
    field.removeAttribute('aria-invalid');
    var err = wrap.querySelector('.field-error');
    if (err) err.textContent = '';
  }

  function validate(field) {
    var value = field.value.trim();
    if (field.type === 'checkbox') {
      if (field.required && !field.checked) { showError(field, 'checkbox'); return false; }
    } else if (field.required && !value) {
      showError(field, 'required'); return false;
    } else if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      showError(field, 'email'); return false;
    } else if (field.type === 'tel' && value && !/^[\d\s+().-]{10,}$/.test(value)) {
      showError(field, 'phone'); return false;
    }
    clearError(field);
    return true;
  }

  form.querySelectorAll('input, select, textarea').forEach(function (field) {
    field.addEventListener('blur', function () { validate(field); });
    field.addEventListener('input', function () {
      var wrap = field.closest('.field') || field.closest('.field-check');
      if (wrap && wrap.classList.contains('error')) validate(field);
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    form.querySelectorAll('[required]').forEach(function (f) { if (!validate(f)) ok = false; });
    if (!ok) {
      var bad = form.querySelector('.error input, .error select, .error textarea');
      if (bad) bad.focus();
      return;
    }
    var s = selectedParts();
    var dateValue = document.getElementById('f-date').value;
    var timeSel = document.getElementById('f-time');
    var timeLabel = timeSel.options[timeSel.selectedIndex].textContent;
    var when = dateValue;
    if (dateValue) {
      var p = dateValue.split('-');
      when = new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }
    var detail = document.getElementById('success-detail');
    if (detail) {
      detail.textContent = s.label + ' · ' + s.length + ' · $' + s.price + ' — ' + when + ', ' + timeLabel;
    }
    if (window.openModal) window.openModal('success-modal');
  });
})();
