/* filters.js — filter buttons (galerija, projekti) + simple lightbox for the gallery */
(function () {
  'use strict';
  var bar = document.querySelector('.filter-bar');
  var grid = document.querySelector('[data-filter-target]');
  if (bar && grid) {
    var key = grid.getAttribute('data-filter-target');          // "category" or "status"
    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-btn'); if (!btn) return;
      bar.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.toggle('active', b === btn); b.setAttribute('aria-pressed', b === btn); });
      var f = btn.getAttribute('data-filter');
      grid.querySelectorAll('[data-' + key + ']').forEach(function (it) {
        var show = f === 'all' || it.getAttribute('data-' + key) === f;
        it.classList.toggle('is-filtered', !show);
      });
    });
  }

  /* lightbox */
  var lbGrid = document.querySelector('[data-lightbox]');
  if (!lbGrid) return;
  var box = document.createElement('div');
  box.className = 'lb'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.hidden = true;
  box.innerHTML = '<button class="lb__close" aria-label="' + (window.BTS_T ? BTS_T('Zapri') : 'Zapri') + '">×</button><button class="lb__prev" aria-label="' + (window.BTS_T ? BTS_T('Prejšnja') : 'Prejšnja') + '">←</button>' +
    '<figure class="lb__fig"><img alt=""><figcaption></figcaption></figure><button class="lb__next" aria-label="' + (window.BTS_T ? BTS_T('Naslednja') : 'Naslednja') + '">→</button>';
  document.body.appendChild(box);
  var img = box.querySelector('img'), cap = box.querySelector('figcaption'), list = [], cur = 0, opener = null;

  function visible() {
    return [].slice.call(lbGrid.querySelectorAll('figure')).filter(function (f) {
      return !f.classList.contains('is-filtered') && !f.classList.contains('is-empty');
    });
  }
  function show(i) {
    cur = (i + list.length) % list.length;
    var f = list[cur], im = f.querySelector('img');
    img.src = im.currentSrc || im.src; img.alt = im.alt;
    cap.textContent = f.querySelector('figcaption') ? f.querySelector('figcaption').textContent : '';
  }
  function open(fig) {
    list = visible(); opener = fig;
    box.hidden = false; document.body.classList.add('menu-open');
    show(list.indexOf(fig)); box.querySelector('.lb__close').focus();
  }
  function close() { box.hidden = true; document.body.classList.remove('menu-open'); if (opener) opener.focus(); }

  lbGrid.querySelectorAll('figure').forEach(function (f) {
    f.tabIndex = 0;
    f.addEventListener('click', function () { open(f); });
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(f); } });
  });
  box.addEventListener('click', function (e) {
    if (e.target.closest('.lb__close') || e.target === box) close();
    else if (e.target.closest('.lb__prev')) show(cur - 1);
    else if (e.target.closest('.lb__next')) show(cur + 1);
  });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
})();
