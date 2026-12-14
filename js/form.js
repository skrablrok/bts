/* =====================================================================
   form.js — kontaktni obrazec: preverjanje vnosa in pošiljanje.

   Obnašanje je odvisno od  BTS.contact.form.active  (js/data/contact.js):
   - false (privzeto): po preverjanju se odpre e-poštni program obiskovalca
     z že sestavljenim sporočilom. Obiskovalcu jasno povemo, da mora sporočilo
     še poslati sam. Stran NE trdi, da je bilo karkoli poslano.
   - true: sporočilo se pošlje na form.endpoint (FormSubmit AJAX ali drug ponudnik,
     ki sprejme JSON). Obiskovalec vidi potrditev ali napako z rezervnim kontaktom.
   ===================================================================== */
(function () {
  'use strict';
  var K = (window.BTS && BTS.contact) || {}, F = K.form || {};
  var tx = window.BTS_T || function (x) { return x; };
  var forms = document.querySelectorAll('form[data-inquiry]');
  if (!forms.length) return;

  var MSG = {
    required: tx('To polje je obvezno.'),
    email: tx('Vpišite veljaven e-naslov, npr. ime@podjetje.si.'),
    phone: tx('Vpišite veljavno telefonsko številko (samo številke, presledki, +).'),
    short: tx('Opišite projekt v vsaj nekaj besedah (najmanj 15 znakov).'),
    consent: tx('Za pošiljanje potrebujemo vaše soglasje.')
  };

  function errEl(field) {
    var id = field.id + '-err', e = document.getElementById(id);
    if (!e) {
      e = document.createElement('p'); e.id = id; e.className = 'field-err'; e.setAttribute('aria-live', 'polite');
      (field.closest('.form-group, .consent') || field.parentNode).appendChild(e);
      var d = field.getAttribute('aria-describedby'); field.setAttribute('aria-describedby', (d ? d + ' ' : '') + id);
    }
    return e;
  }
  function check(field) {
    var v = (field.value || '').trim(), msg = '';
    if (field.type === 'checkbox') { if (field.required && !field.checked) msg = MSG.consent; }
    else if (field.required && !v) msg = MSG.required;
    else if (v && field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = MSG.email;
    else if (v && field.type === 'tel' && !/^[+()\d\s\/-]{6,20}$/.test(v)) msg = MSG.phone;
    else if (v && field.name === 'message' && v.length < 15) msg = MSG.short;
    var e = errEl(field);
    e.textContent = msg;
    field.setAttribute('aria-invalid', msg ? 'true' : 'false');
    (field.closest('.form-group, .consent') || field).classList.toggle('has-error', !!msg);
    return !msg;
  }

  function payload(form) {
    var data = {}, fd = new FormData(form);
    fd.forEach(function (v, k) { if (k.charAt(0) !== '_' && k !== 'website') data[k] = String(v).trim(); });
    return data;
  }
  function mailtoBody(d) {
    var lines = ['Ime in priimek: ' + (d.name || ''), d.company ? 'Podjetje: ' + d.company : '', 'E-pošta: ' + (d.email || ''), d.phone ? 'Telefon: ' + d.phone : '',
      d.service ? 'Vrsta del: ' + d.service : '', d.location ? 'Lokacija objekta: ' + d.location : '', '', d.message || ''];
    return lines.filter(function (l, i) { return l !== '' || i === 6; }).join('\n');
  }

  function notice(form, kind, html, noFocus) {
    var n = form.querySelector('.form-notice');
    if (!n) { n = document.createElement('div'); n.className = 'form-notice'; n.setAttribute('role', 'status'); n.setAttribute('tabindex', '-1'); form.appendChild(n); }
    n.className = 'form-notice form-notice--' + kind;
    n.innerHTML = html;
    if (!noFocus) { n.focus({ preventScroll: true }); n.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
  }

  var fallback = (K.phone ? '<a href="tel:' + K.phone.href + '">' + K.phone.display + '</a>' : '') + (K.phone && K.email ? ' ' + tx('ali') + ' ' : '') + (K.email ? '<a href="mailto:' + K.email.value + '">' + K.email.value + '</a>' : '');

  forms.forEach(function (form) {
    form.setAttribute('novalidate', '');
    form.removeAttribute('action');
    var fields = [].slice.call(form.querySelectorAll('input:not([type=hidden]):not([name=website]), select, textarea'));

    // preselect service from ?storitev=<id>
    var m = /[?&]storitev=([^&]+)/.exec(location.search), sel = form.querySelector('select[name=service]');
    if (m && sel && window.BTS && BTS.services) {
      var s = BTS.services.filter(function (x) { return x.id === decodeURIComponent(m[1]); })[0];
      if (s) [].forEach.call(sel.options, function (o) { if (o.text === s.name) o.selected = true; });
    }

    fields.forEach(function (f) {
      f.addEventListener('blur', function () { if (f.value || f.getAttribute('aria-invalid')) check(f); });
      f.addEventListener('input', function () { if (f.getAttribute('aria-invalid') === 'true') check(f); });
      f.addEventListener('change', function () { if (f.type === 'checkbox') check(f); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, first = null;
      fields.forEach(function (f) { if (!check(f)) { ok = false; first = first || f; } });
      if (!ok) { notice(form, 'error', '<b>' + tx('Preverite označena polja.') + '</b>', true); first.focus(); return; }
      var hp = form.querySelector('[name=website]');
      if (hp && hp.value) return;                       // bot

      var d = payload(form), btn = form.querySelector('[type=submit]');

      if (!F.active || !F.endpoint) {
        // Honest fallback: open the visitor's e-mail program with the message prepared.
        var href = 'mailto:' + (F.recipient || (K.email && K.email.value) || '') + '?subject=' + encodeURIComponent(F.subject || 'Povpraševanje') + '&body=' + encodeURIComponent(mailtoBody(d));
        notice(form, 'info', '<b>' + tx('Sporočilo je pripravljeno.') + '</b> ' + tx('Odprl se bo vaš e-poštni program – sporočilo pošljite od tam. Če se ne odpre, nas pokličite ali pišite:') + ' ' + fallback + '.<br><a class="link-arrow" href="' + href + '">' + tx('Odpri e-pošto znova') + '</a>');
        window.location.href = href;
        return;
      }

      btn.disabled = true; btn.classList.add('is-loading');
      var body = Object.assign({ _subject: F.subject || 'Povpraševanje', _template: 'table', _captcha: 'false' }, d);
      fetch(F.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (!res.ok || (res.j && String(res.j.success) === 'false')) throw new Error('send');
          try { document.dispatchEvent(new CustomEvent('bts:lead', { detail: { type: 'form', service: (form.querySelector('[name=service]') || {}).value || '' } })); } catch (e) {}
          form.reset();
          fields.forEach(function (f) { f.removeAttribute('aria-invalid'); });
          notice(form, 'ok', '<b>' + tx('Hvala, povpraševanje smo prejeli.') + '</b> ' + tx('Odgovorili vam bomo na') + ' ' + (d.email ? d.email.replace(/</g, '') : tx('vaš e-naslov')) + '.');
        })
        .catch(function () {
          notice(form, 'error', '<b>' + tx('Sporočila ni bilo mogoče poslati.') + '</b> ' + tx('Prosimo, pokličite ali pišite:') + ' ' + fallback + '.');
        })
        .then(function () { btn.disabled = false; btn.classList.remove('is-loading'); });
    });
  });
})();
