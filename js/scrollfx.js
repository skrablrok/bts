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
  var heroH = hero ? (hero.offsetHeight || vh) : vh;
  var stepItems = stepsList.map(function (s) { return [].slice.call(s.querySelectorAll('.step')); });

  /* Hitrost: brskalnik ne sme v vsaki sličici znova računati postavitve strani.
     - najprej se vse izmeri, nato se vse zapiše (brez »layout thrashinga«),
     - učinki, vezani na drsenje, se računajo samo, ko se položaj res spremeni,
     - trak z imeni storitev se premika samo, ko je viden,
     - širine trakov in višina uvoda se izmerijo samo ob spremembi velikosti okna. */
  var mWidths = [], mVisible = marquees.map(function () { return false; }), headNear = heads.map(function () { return true; });
  function measure() {
    vh = innerHeight;
    heroH = hero ? (hero.offsetHeight || vh) : vh;
    mWidths = marquees.map(function (m) { return m.scrollWidth / 2 || 1; });
  }
  measure();
  if ('IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var k = marquees.indexOf(e.target); if (k > -1) mVisible[k] = e.isIntersecting;
        var h = heads.indexOf(e.target); if (h > -1) headNear[h] = e.isIntersecting;
      });
    }, { rootMargin: '50px 0px 50px 0px' });
    marquees.forEach(function (m) { vio.observe(m); });
    heads.forEach(function (h) { vio.observe(h); });
  } else mVisible = marquees.map(function () { return true; });

  function progressFromRect(r, start, span) {     // 0 when top hits start*vh, 1 after span*vh more
    return clamp((vh * start - r.top) / (vh * span), 0, 1);
  }

  var doneY = null, dirty = true, prevSkew = null;
  function tick(now) {
    var y = scrollY;
    var dt = Math.max(now - t0, 1); t0 = now;
    var dy = y - lastY; lastY = y;
    vel += ((dy / dt) * 16 - vel) * 0.12;          // smoothed px per frame
    var moving = Math.abs(vel) > 0.05;
    var scrolled = dirty || y !== doneY;

    /* ---- 1) MERITVE (samo branje) ---- */
    var headRects = null, bandRect = null, featRect = null, stepRects = null;
    if (scrolled) {
      headRects = heads.map(function (h, i) { return headNear[i] ? h.getBoundingClientRect() : null; });
      if (band && !band.classList.contains('is-empty')) bandRect = band.getBoundingClientRect();
      if (featureImg) featRect = feature.getBoundingClientRect();
      stepRects = stepsList.map(function (s) { return s.getBoundingClientRect(); });
    }

    /* ---- 2) ZAPISI ---- */
    if (scrolled) {
      // 1. hero
      if (hero) {
        var hp = clamp(y / heroH, 0, 1);
        if (heroText) {
          heroText.style.transform = 'translate3d(0,' + (-hp * 90).toFixed(1) + 'px,0)';
          heroText.style.opacity = (1 - hp * 1.4).toFixed(3);
        }
        window.__heroScroll = hp;                 // read by hero3d.js
      }
      // 8. page hero parallax
      if (pageBg && y < vh * 1.2) pageBg.style.transform = 'translate3d(0,' + (y * 0.32).toFixed(1) + 'px,0) scale(1.08)';
      // 2. headings
      for (var i = 0; i < heads.length; i++) {
        var r = headRects[i];
        if (!r || r.bottom < -50 || r.top > vh + 50) continue;
        heads[i].style.setProperty('--fill', (clamp((vh * 0.92 - r.top) / (vh * 0.42), 0, 1) * 100).toFixed(1) + '%');
      }
      // photo band parallax
      if (bandRect) bandImg.style.transform = 'translate3d(0,' + ((progressFromRect(bandRect, 1.0, 1.6) - 0.5) * -80).toFixed(1) + 'px,0) scale(1.15)';
      // 6. feature image settle
      if (featRect) {
        var fp = progressFromRect(featRect, 1.0, 1.1);
        featureImg.style.transform = 'scale(' + (1.22 - fp * 0.22).toFixed(4) + ') translate3d(0,' + ((1 - fp) * 30).toFixed(1) + 'px,0)';
      }
      // 7. weld seam
      stepsList.forEach(function (s, k) {
        var p = progressFromRect(stepRects[k], 0.85, 0.55);
        s.style.setProperty('--weld', p.toFixed(4));
        s.style.setProperty('--spark', p > 0.002 && p < 0.998 ? 1 : 0);
        var items = stepItems[k];
        for (var j = 0; j < items.length; j++) items[j].classList.toggle('on', p >= (j / items.length) + 0.02);
      });
      doneY = y; dirty = false;
    }

    // 4. marquee – samo vidni trakovi
    if (marquees.length) {
      mOffset += 0.35 + Math.abs(vel) * 0.55;
      var skew = moving ? clamp(vel * -0.5, -10, 10) : 0;
      marquees.forEach(function (m, k) {
        if (!mVisible[k]) return;
        var w = mWidths[k] || 1;
        var x = (mOffset * (k % 2 ? -1 : 1)) % w;
        if (k % 2) x -= w;
        m.style.transform = 'translate3d(' + (-x).toFixed(1) + 'px,0,0) skewX(' + skew.toFixed(2) + 'deg)';
      });
    }

    requestAnimationFrame(tick);
  }
  addEventListener('resize', function () { measure(); dirty = true; }, { passive: true });
  addEventListener('load', function () { measure(); dirty = true; });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); dirty = true; });
  requestAnimationFrame(tick);
})();
