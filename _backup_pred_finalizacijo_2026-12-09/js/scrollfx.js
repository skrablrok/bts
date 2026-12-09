/* scrollfx.js — BT Inženiring scroll effects
   1. hero: headline drifts up and fades, 3D turntable gets an extra scroll-driven spin
   2. section headings: outline → solid fill, scrubbed by scroll position
   3. service tiles: image wipes in, then a dimension line ("kotirna črta") draws itself
   4. velocity marquee: service names slide with scroll, skew with scroll speed
   5. figures: digits roll in like an odometer
   6. quality block: render settles from zoom, list items stagger
   7. process: a "weld seam" runs across the steps and switches each step on
   8. podstrani: header render parallax
   All effects are off with prefers-reduced-motion. */
(function () {
  'use strict';
  var root = document.documentElement;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (REDUCED) { root.classList.add('fx-off'); return; }
  root.classList.add('fx');

  var vh = innerHeight;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  /* ---------- 2. heading fill ---------- */
  var heads = [].slice.call(document.querySelectorAll('.section-head h2, .feature__body h2, .cta-band h2, .cta-banner h2, .svc-intro__text h2'));
  heads.forEach(function (h) { h.classList.add('fx-fill'); });

  /* ---------- 3. tile dimension lines ---------- */
  document.querySelectorAll('[data-dim]').forEach(function (el) {
    var d = document.createElement('div');
    d.className = 'dim';
    d.innerHTML = '<span class="dim__line"></span><span class="dim__label">' + el.getAttribute('data-dim') + '</span>';
    var img = el.querySelector('.tile__img, .model-card__stage') || el;
    img.insertAdjacentElement('afterend', d);
  });

  /* ---------- 5. odometer digits ---------- */
  document.querySelectorAll('.figure__num').forEach(function (el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    var k = 0;
    nodes.forEach(function (t) {
      var frag = document.createDocumentFragment();
      t.textContent.split('').forEach(function (ch) {
        if (/\d/.test(ch)) {
          var w = document.createElement('span'); w.className = 'odo';
          var col = document.createElement('span'); col.className = 'odo__col';
          col.style.setProperty('--d', ch); col.setAttribute('aria-hidden', 'true');
          col.style.transitionDelay = (k++ * 0.09) + 's';
          col.textContent = '0123456789'.split('').join('\n');
          w.appendChild(col);
          var sr = document.createElement('span'); sr.className = 'odo__sr'; sr.textContent = ch;
          w.appendChild(sr);
          frag.appendChild(w);
        } else frag.appendChild(document.createTextNode(ch));
      });
      t.parentNode.replaceChild(frag, t);
    });
  });

  /* ---------- one-shot "in view" triggers (tiles, figures, checks, steps) ---------- */
  var once = document.querySelectorAll('.tile, .shot, .model-card, .gitem, .pcard__img, .figures, .checks, .clients, .gallery-item, .type-card, .svc-card, .feat-card, .value-card');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    once.forEach(function (el) { io.observe(el); });
  } else once.forEach(function (el) { el.classList.add('in'); });

  /* ---------- scrubbed effects ---------- */
  var hero = document.querySelector('.hero');
  var heroText = hero && hero.querySelector('.hero__text');
  var pageBg = document.querySelector('.page-hero__bg');
  var marquees = [].slice.call(document.querySelectorAll('.marquee__track'));
  var feature = document.querySelector('.feature');
  var featureImg = feature && feature.querySelector('.feature__img img');
  var band = document.querySelector('.photo-band');
  var bandImg = band && band.querySelector('img');
  var stepsList = [].slice.call(document.querySelectorAll('.steps'));

  var lastY = scrollY, vel = 0, mOffset = 0, t0 = performance.now();

  function progress(el, start, span) {          // 0 when el.top hits start*vh, 1 after span*vh more
    var r = el.getBoundingClientRect();
    return clamp((vh * start - r.top) / (vh * span), 0, 1);
  }

  function tick(now) {
    var y = scrollY;
    var dt = Math.max(now - t0, 1); t0 = now;
    var dy = y - lastY; lastY = y;
    vel += ((dy / dt) * 16 - vel) * 0.12;          // smoothed px per frame

    // 1. hero
    if (hero) {
      var hp = clamp(y / (hero.offsetHeight || vh), 0, 1);
      if (heroText) {
        heroText.style.transform = 'translate3d(0,' + (-hp * 90).toFixed(1) + 'px,0)';
        heroText.style.opacity = (1 - hp * 1.4).toFixed(3);
      }
      window.__heroScroll = hp;                   // read by hero3d.js
    }
    // 8. page hero parallax
    if (pageBg && y < vh * 1.2) pageBg.style.transform = 'translate3d(0,' + (y * 0.32).toFixed(1) + 'px,0) scale(1.08)';

    // 2. headings
    for (var i = 0; i < heads.length; i++) {
      var r = heads[i].getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) continue;
      heads[i].style.setProperty('--fill', (clamp((vh * 0.92 - r.top) / (vh * 0.42), 0, 1) * 100).toFixed(1) + '%');
    }

    // 4. marquee
    if (marquees.length) {
      mOffset += 0.35 + Math.abs(vel) * 0.55;
      var skew = clamp(vel * -0.5, -10, 10);
      marquees.forEach(function (m, k) {
        var w = m.scrollWidth / 2 || 1;
        var x = (mOffset * (k % 2 ? -1 : 1)) % w;
        if (k % 2) x -= w;
        m.style.transform = 'translate3d(' + (-x).toFixed(1) + 'px,0,0) skewX(' + skew.toFixed(2) + 'deg)';
      });
    }

    // photo band parallax
    if (band && !band.classList.contains('is-empty')) {
      var bp = progress(band, 1.0, 1.6);
      bandImg.style.transform = 'translate3d(0,' + ((bp - 0.5) * -80).toFixed(1) + 'px,0) scale(1.15)';
    }

    // 6. feature image settle
    if (featureImg) {
      var fp = progress(feature, 1.0, 1.1);
      featureImg.style.transform = 'scale(' + (1.22 - fp * 0.22).toFixed(4) + ') translate3d(0,' + ((1 - fp) * 30).toFixed(1) + 'px,0)';
    }

    // 7. weld seam
    stepsList.forEach(function (s) {
      var p = progress(s, 0.85, 0.55);
      s.style.setProperty('--weld', p.toFixed(4));
      s.style.setProperty('--spark', p > 0.002 && p < 0.998 ? 1 : 0);
      var items = s.querySelectorAll('.step');
      for (var j = 0; j < items.length; j++) {
        items[j].classList.toggle('on', p >= (j / items.length) + 0.02);
      }
    });

    requestAnimationFrame(tick);
  }
  addEventListener('resize', function () { vh = innerHeight; }, { passive: true });
  requestAnimationFrame(tick);
})();
