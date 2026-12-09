/* animations.js — one quiet fade-in for blocks marked .reveal.
   Everything else that used to live here (custom cursor, magnetic buttons,
   particle network, card tilt, spotlight, word-by-word headings, counters,
   scroll progress bar) was removed on purpose. */
(function () {
  'use strict';
  var els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  if (!('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('visible'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('visible');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  els.forEach(function (el) { io.observe(el); });
})();
