/* slots.js — photo slots for real project photos.
   Drop a file with the expected name into /slike and it appears.
   Missing photos are hidden on the live site; open the page with ?slike
   to see every empty slot with its file name and recommended size. */
(function () {
  'use strict';
  var SHOW = /[?&]slike\b/.test(location.search);
  if (SHOW) document.documentElement.classList.add('show-slots');

  function empty(fig, img) {
    var fb = img.getAttribute('data-fallback');
    if (fb && img.getAttribute('src') !== fb) {           // no photo yet → show the visualisation instead
      img.setAttribute('data-photo', img.getAttribute('src'));
      img.src = fb;
      fig.classList.add('is-render');
      return;
    }
    fig.classList.add('is-empty');
    var src = img.getAttribute('data-photo') || img.getAttribute('src');
    fig.setAttribute('data-file', src + (img.dataset.size ? '  ·  ' + img.dataset.size + ' px' : ''));
    var group = fig.closest('[data-slot-group]');
    if (group && !group.querySelector('[data-slot]:not(.is-empty)')) group.classList.add('is-empty-group');
  }
  function filled(fig) {
    if (fig.classList.contains('is-render')) { return; }
    fig.classList.remove('is-empty');
    var group = fig.closest('[data-slot-group]');
    if (group) group.classList.remove('is-empty-group');
    // hide empty caption parts
    var cap = fig.querySelector('figcaption'), any = false;
    if (cap) {
      cap.querySelectorAll('b, span').forEach(function (el) {
        if (!el.textContent.trim()) el.style.display = 'none'; else any = true;
      });
      if (!any && cap.children.length) cap.style.display = 'none';
    }
  }

  document.querySelectorAll('[data-slot]').forEach(function (fig) {
    var img = fig.querySelector('img');
    if (!img) return;
    img.loading = 'eager';                       // so we learn early whether the file exists
    if (img.complete) { img.naturalWidth ? filled(fig) : empty(fig, img); }
    img.addEventListener('load', function () { filled(fig); });
    img.addEventListener('error', function () { empty(fig, img); });
  });
})();
