/* =====================================================================
   site.js — izriše vsebino iz js/data/*.js v strani.

   Pravila:
   - Podatek null / prazen seznam → na javni strani se element ali razdelek
     ne prikaže. Nikoli ni praznih povezav, lorem ipsum ali »TODO« besedila.
   - ?predogled v naslovu strani → prikaže osnutke projektov in označi
     manjkajoče podatke (za sestanek s stranko). Javnost tega ne vidi,
     dokler ne odpre te posebne povezave; iskalniki je ne indeksirajo.

   Teče PRED animations.js / scrollfx.js / filters.js, da ti skripti
   najdejo tudi izrisane elemente. Ne spreminjaj vrstnega reda <script>.
   ===================================================================== */
(function () {
  'use strict';

  var B = window.BTS || {};
  var C = B.company || {}, K = B.contact || {}, S = (B.services || []), P = (B.projects || []);
  var L = B.locations || {}, LBL = B.projectLabels || { status: {}, scope: {} }, SITE = B.site || {};
  var PREVIEW = /[?&]predogled\b/.test(location.search);
  /* jeziki: prevodi besedil iz js/lang/<jezik>.js; ROOT = pot do korena strani (»../« v /en/ in /bs/) */
  var LANG = window.BTS_LANG || 'sl', ROOT = window.BTS_ROOT || '';
  var tx = window.BTS_T || function (x) { return x; };
  var page = document.body.getAttribute('data-page') || '';
  var root = document.documentElement;
  if (PREVIEW) root.classList.add('is-preview');
  /* razdelki, ki jih je skril predizris (orodja/predrender.js), se znova odprejo – spodaj jih site.js skrije, če so še vedno prazni */
  [].slice.call(document.querySelectorAll('[data-pre-hidden]')).forEach(function (el) { el.hidden = false; el.classList.remove('is-hidden-empty'); el.removeAttribute('data-pre-hidden'); });
  /* JSON-LD je že v HTML (predizris) → ne dodajaj ga še enkrat */
  var STATIC_LD = !!document.querySelector('script[type="application/ld+json"][data-ld]');

  /* ---------------- helpers ---------------- */
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function has(v) { return v != null && v !== '' && !(Array.isArray(v) && !v.length); }
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return [].slice.call((ctx || document).querySelectorAll(sel)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function q(name) { var m = new RegExp('[?&]' + name + '=([^&]+)').exec(location.search); return m ? decodeURIComponent(m[1]) : null; }
  /* placeholder shown ONLY in preview; '' on the public site */
  function miss(label, cls) { return PREVIEW ? '<span class="ph-missing' + (cls ? ' ' + cls : '') + '">' + esc(label) + '</span>' : ''; }
  /* "OKVIRNO" flag for provisional copy — preview only */
  function draftFlag(obj) { return PREVIEW && obj && obj.confirmed === false ? '<span class="ph-flag" title="Okvirno besedilo – potrdi s stranko">Okvirno</span>' : ''; }
  /* Vsebina je že predizrisana v HTML (orodja/predrender.js). Če je enaka, je ne gradimo znova:
     brskalnik tako ne ustvari elementov na novo (hitrejši izris, nižji LCP/TBT v PageSpeed). */
  var tplCmp = document.createElement('template');
  function setHTML(el, html) {
    if (!el) return;
    tplCmp.innerHTML = html;
    if (tplCmp.innerHTML === el.innerHTML.replace(/<!--\/?pre-->/g, '')) return;
    el.innerHTML = html;
  }
  function fill(sel, html) { $$(sel).forEach(function (el) { setHTML(el, html); }); }
  function hide(el) { if (el) { el.hidden = true; el.classList.add('is-hidden-empty'); } }
  /* preview link helper: keep ?predogled when navigating internally */
  function link(href) {
    if (!PREVIEW || !href || /^(https?:|tel:|mailto:|#)/.test(href) || /predogled/.test(href)) return href;
    var parts = href.split('#'), base = parts[0];
    return base + (base.indexOf('?') > -1 ? '&' : '?') + 'predogled' + (parts[1] != null ? '#' + parts[1] : '');
  }

  var svcById = {}; S.forEach(function (s) { svcById[s.id] = s; });
  var liveServices = S.filter(function (s) { return s.published !== false; });

  var visibleProjects = P.filter(function (p) { return p.published || PREVIEW; });
  function isComplete(p) { return p.published; }

  /* ---------------- contact strings ---------------- */
  var primary = (K.addresses || []).filter(function (a) { return a.primary; })[0] || (K.addresses || [])[0] || null;
  function addrLine(a) { return a ? esc(a.street) + ', ' + esc(a.postalCode) + ' ' + esc(a.city) + (a.countryName ? ', ' + esc(a.countryName) : '') : ''; }
  function addrLines(a) { return a ? esc(a.street) + '<br>' + esc(a.postalCode) + ' ' + esc(a.city) + (a.countryName ? '<br>' + esc(a.countryName) : '') : ''; }
  var phone = K.phone && K.phone.display ? K.phone : null;
  var email = K.email && K.email.value ? K.email.value : null;
  var hoursText = (K.hours || []).map(function (h) { return esc(h.label) + ' ' + esc(h.time); }).join(', ');

  /* ================================================================
     1. SHARED CHROME (vse strani)
  ================================================================ */
  function bindContact() {
    $$('[data-bind]').forEach(function (el) {
      var k = el.getAttribute('data-bind'), v = null, href = null;
      if (k === 'phone' && phone) { v = esc(phone.display); href = 'tel:' + phone.href; }
      else if (k === 'email' && email) { v = esc(email); href = 'mailto:' + email; }
      else if (k === 'hours' && hoursText) v = hoursText;
      else if (k === 'address' && primary) v = addrLine(primary);
      else if (k === 'address-lines' && primary) v = addrLines(primary);
      else if (k === 'company') v = esc(C.legalName);
      else if (k === 'year') v = esc(SITE.year || new Date().getFullYear());
      else if (k === 'short') v = esc(C.shortDescription);
      if (v == null) {                         // nothing to show → remove the whole item
        var wrap = el.closest('[data-bind-wrap]') || el;
        if (PREVIEW) el.innerHTML = miss('manjka: ' + k); else wrap.remove();
        return;
      }
      setHTML(el, v);
      if (href && el.tagName === 'A') el.setAttribute('href', href);
    });
  }

  function serviceLists() {
    fill('[data-svc-nav]', liveServices.map(function (s) { return '<li><a href="' + link(s.url) + '">' + esc(s.navName || s.name) + '</a></li>'; }).join(''));
    fill('[data-svc-mob]', liveServices.map(function (s) { return '<li><a href="' + link(s.url) + '" class="mob-sublink">' + esc(s.navName || s.name) + '</a></li>'; }).join(''));
    fill('[data-svc-foot]', liveServices.map(function (s) { return '<li><a href="' + link(s.url) + '">' + esc(s.navName || s.name) + '</a></li>'; }).join(''));
    fill('[data-svc-options]', '<option value="" selected>' + tx('Izberite …') + '</option>' + liveServices.map(function (s) {
      var sel = page === 'service' && document.body.getAttribute('data-service') === s.id ? ' selected' : '';
      return '<option' + sel + '>' + esc(s.name) + '</option>';
    }).join('') + '<option>' + tx('Drugo') + '</option>');
    // mark current page in nav
    var here = location.pathname.split('/').pop() || 'index.html';
    $$('.nav__links a, .nav__submenu a, .mob-menu a, .footer a').forEach(function (a) {
      if ((a.getAttribute('href') || '').split('?')[0] === here) a.setAttribute('aria-current', 'page');
    });
    // keep preview flag on internal links
    if (PREVIEW) $$('a[href]').forEach(function (a) { a.setAttribute('href', link(a.getAttribute('href'))); });
  }

  function footer() {
    var soc = K.social || {}, names = { linkedin: 'LinkedIn', facebook: 'Facebook', instagram: 'Instagram', youtube: 'YouTube' };
    fill('[data-social]', Object.keys(names).filter(function (k) { return soc[k]; }).map(function (k) {
      return '<a href="' + esc(soc[k]) + '" target="_blank" rel="noopener" class="footer__linkedin">' + names[k] + '</a>';
    }).join(''));
    var reg = K.registry || {}, bits = [];
    if (reg.registrationNumber) bits.push(tx('Matična št.') + ' ' + esc(reg.registrationNumber));
    if (reg.vatNumber) bits.push('ID za DDV ' + esc(reg.vatNumber));
    fill('[data-registry]', bits.length ? bits.join(' · ') : (PREVIEW ? miss('manjka: matična in davčna številka') : ''));
  }

  /* ================================================================
     2. SHARED BLOCKS
  ================================================================ */
  function statsHTML() {
    var out = [];
    (C.stats || []).forEach(function (s) {
      var v = s.value;
      if (v === 'auto:services') v = String(liveServices.length);
      if (!has(v)) { if (PREVIEW) out.push('<div class="figure figure--missing"><span class="figure__num">—</span><span class="figure__lbl">' + esc(s.label) + miss('vpiši število') + '</span></div>'); return; }
      out.push('<div class="figure"><span class="figure__num">' + esc(v) + (s.suffix ? '<sup>' + esc(s.suffix) + '</sup>' : '') + '</span><span class="figure__lbl">' + esc(s.label) + '</span></div>');
    });
    var max = PREVIEW ? 99 : (C.statsMax || 4);
    // public: confirmed numbers first (they come first in the data), cap at statsMax
    return out.filter(function (h) { return PREVIEW || h.indexOf('figure--missing') < 0; }).slice(0, max).join('');
  }

  function processHTML() {
    var pr = C.process || { steps: [] };
    return pr.steps.map(function (st, i) {
      var t = st.text;
      if (i === 0 && pr.freeSiteVisit) t = t.replace(/^Pridemo/, 'Brezplačno pridemo');
      if (i === 1 && pr.quoteDays) t += ' Ponudbo pošljemo v ' + pr.quoteDays + ' delovnih dneh.';
      if (i === 3 && pr.warrantyYears) t = t.replace('z dokumentacijo', 'z dokumentacijo in ' + pr.warrantyYears + '-letno garancijo');
      return '<li class="step"><div class="step__num">' + pad(i + 1) + '</div><h3>' + esc(st.title) + '</h3><p>' + esc(t) + '</p></li>';
    }).join('');
  }

  /* image for a service: own/stock/AI photo if present, else the 3D render */
  function svcImg(s, big) {
    var ph = s.photo, t = s.tile || {};
    if (ph && ph.src) return { src: big ? ph.src : (ph.small || ph.src), alt: ph.alt || s.name, photo: true, kind: ph.kind };
    return { src: t.image, alt: t.alt || s.name, photo: false };
  }
  function imgTag(kind) { return kind === 'own' ? '' : '<span class="img-tag">' + (kind === 'ai' || !kind ? tx('Ilustracija') : tx('Ilustrativna fotografija')) + '</span>'; }

  function tileHTML(s, i, extra) {
    var t = s.tile || {}, im = svcImg(s, extra && extra.indexOf('feat') > -1);
    var dim = !im.photo && t.dim ? ' data-dim="' + esc(t.dim) + '"' : '';
    return '<a class="tile' + (extra || '') + '" href="' + link(s.url) + '"' + dim + '>' +
      '<div class="tile__img"><img src="' + esc(im.src) + '" alt="' + esc(im.alt) + '" loading="lazy" width="1200" height="800"><span class="tile__no">' + pad(i + 1) + '</span>' + (im.photo ? imgTag(im.kind) : '') + '</div>' +
      '<div class="tile__body"><h3>' + esc(s.name) + '</h3><p>' + esc(t.text) + '</p>' + (t.tags ? '<span class="tile__tags">' + esc(t.tags) + '</span>' : '') +
      '<span class="link-arrow">' + tx('Več o storitvi') + '</span></div></a>';
  }

  function projectCardHTML(p) {
    var s = svcById[p.category] || {}, img = p.cover, render = false;
    if (!img) { img = (s.tile && s.tile.image) || ROOT + '3d/scene/ograja.webp'; render = true; }
    var meta = [p.location, p.year].filter(has).map(esc).join(' · ');
    var draft = !p.published;
    var title = has(p.title) ? esc(p.title) : miss('Naziv projekta', 'ph-missing--title');
    var href = link('projekt.html?id=' + encodeURIComponent(p.id));
    var st = LBL.status[p.status] || '';
    return '<article class="pcard reveal' + (draft ? ' pcard--draft' : '') + '" data-status="' + esc(p.status) + '" data-category="' + esc(p.category) + '">' +
      '<a class="pcard__link" href="' + href + '" aria-label="' + esc(p.title || tx('Projekt')) + '"></a>' +
      '<figure class="pcard__img' + (render ? ' is-render' : '') + '"><img src="' + esc(img) + '" alt="' + esc(p.title || s.name || '') + '" loading="lazy" width="1500" height="1000">' +
      (st ? '<span class="pcard__status pcard__status--' + esc(p.status) + '">' + esc(st) + '</span>' : '') +
      (draft ? '<span class="pcard__draft">Osnutek · ni javno</span>' : '') + '</figure>' +
      '<div class="pcard__body"><span class="pcard__cat">' + esc(s.name || '') + '</span><h3>' + title + '</h3>' +
      (meta ? '<p class="pcard__meta">' + meta + '</p>' : miss('kraj · leto')) +
      (has(p.summary) ? '<p>' + esc(p.summary) + '</p>' : miss('kratek opis projekta')) +
      ((p.scope || []).length ? '<ul class="pcard__tags">' + p.scope.map(function (x) { return '<li>' + esc(LBL.scope[x] || x) + '</li>'; }).join('') + '</ul>' : '') +
      '<span class="link-arrow pcard__more">' + tx('Ogled projekta') + '</span></div></article>';
  }

  /* typical executions — honest fallback when no project is published yet */
  function typicalHTML() {
    return liveServices.map(function (s, i) {
      var t = s.tile || {}, im = svcImg(s, i === 0);
      return '<a class="typ reveal" href="' + link(s.url) + '">' +
        '<figure class="typ__img"><img src="' + esc(im.src) + '" alt="' + esc(im.alt) + '" loading="lazy" width="1500" height="1000"><span class="typ__tag">' + (im.photo ? (im.kind === 'ai' ? tx('Ilustracija') : im.kind === 'own' ? tx('Izvedba') : tx('Ilustrativna fotografija')) : tx('Vizualizacija')) + '</span></figure>' +
        '<div class="typ__body"><span class="typ__no">' + pad(i + 1) + '</span><h3>' + esc(s.name) + '</h3><p>' + esc(t.text) + '</p></div></a>';
    }).join('');
  }

  function shotsHTML(list, max) {
    var classes = ['shot--big', 'shot--wide', '', '', 'shot--wide', 'shot--wide'];
    return list.slice(0, max || 6).map(function (p, i) {
      var img = p.cover;
      var cap = (has(p.title) ? '<b>' + esc(p.title) + '</b>' : '') + ([p.location, p.year].filter(has).length ? '<span>' + [p.location, p.year].filter(has).map(esc).join(', ') + '</span>' : '');
      if (!img) {
        return '<figure class="shot ' + classes[i % 6] + ' shot--ph"><div class="shot__ph"><span>' + esc((svcById[p.category] || {}).name || tx('Projekt')) + '</span>' + miss('fotografija projekta') + '</div>' + (cap ? '<figcaption>' + cap + '</figcaption>' : '') + '</figure>';
      }
      return '<a class="shot ' + classes[i % 6] + '" href="' + link('projekt.html?id=' + encodeURIComponent(p.id)) + '"><img src="' + esc(img) + '" alt="' + esc(p.title || '') + '" loading="lazy">' + (cap ? '<figcaption>' + cap + '</figcaption>' : '') + '</a>';
    }).join('');
  }

  function certsHTML(variant) {
    var list = (C.certifications || []).filter(function (c) { return c.show !== false; });
    if (variant === 'logos') return list.map(function (c) { return '<img src="' + esc(c.image) + '" alt="' + esc(c.standard) + '" loading="lazy">'; }).join('');
    if (variant === 'checks') return '<li>' + list.slice(0, 2).map(function (c) { return esc(c.standard); }).join('</li><li>') + '</li>' + (list.length > 2 ? '<li>' + list.slice(2).map(function (c) { return esc(c.standard.split(':')[0]); }).join(' · ') + '</li>' : '');
    return list.map(function (c) {
      return '<figure class="cert-card reveal"><img src="' + esc(c.image) + '" alt="' + esc(c.name + ' – ' + c.standard) + '" loading="lazy"><figcaption><b>' + esc(c.name) + '</b><span>' + esc(c.standard) + '</span>' + (c.holder ? '<small>' + tx('Imetnik:') + ' ' + esc(c.holder) + '</small>' : '') + '</figcaption></figure>';
    }).join('');
  }

  function cardsHTML(items, cls) {
    return (items || []).map(function (it) { return '<div class="' + (cls || 'feat-card') + '"><h3>' + esc(it.title) + '</h3><p>' + esc(it.text) + '</p></div>'; }).join('');
  }

  function photoBand(sel, ph) {
    var el = $(sel); if (!el) return;
    if (!ph || !ph.src) { hide(el); return; }
    setHTML(el, '<img src="' + esc(ph.src) + '" alt="' + esc(ph.alt) + '" loading="lazy" width="2400" height="1000"><figcaption class="container">' + esc(ph.caption) + (PREVIEW && ph.stock ? ' <span class="ph-flag">Fotografija iz banke slik – zamenjaj</span>' : '') + '</figcaption>');
  }

  function locationsHTML() {
    var cities = (L.cities || []).slice();
    if (L.includeProjectLocations) P.forEach(function (p) { if (p.published && has(p.location) && cities.indexOf(p.location) < 0) cities.push(p.location); });
    var offices = (K.addresses || []).map(function (a) {
      return '<li class="loc__office"><b>' + esc(a.label) + '</b><span>' + addrLine(a) + '</span><a class="link-arrow" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(a.street + ', ' + a.postalCode + ' ' + a.city + (a.countryName ? ', ' + a.countryName : '')) + '">' + tx('Zemljevid') + '</a></li>';
    }).join('');
    var groups = [[tx('Države'), L.countries], [tx('Regije'), L.regions], [tx('Kraji'), cities]].filter(function (g) { return has(g[1]); });
    var coverage = has(L.coverageText) ? '<p class="loc__lead">' + esc(L.coverageText) + '</p>' : miss('Kje delate? (vsa Slovenija / regije / tujina)');
    var list = groups.map(function (g) { return '<div class="loc__group"><span>' + g[0] + '</span><ul>' + g[1].map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></div>'; }).join('');
    if (!list && PREVIEW) list = '<div class="loc__group">' + miss('kraji, regije in države – vpiši v locations.js') + '</div>';
    return { offices: offices, coverage: coverage, list: list };
  }

  function renderLocations() {
    var box = $('[data-locations]'); if (!box) return;
    var l = locationsHTML();
    box.innerHTML = '<div class="loc__intro reveal"><span class="section-tag">' + tx('Lokacije') + '</span><h2 class="display loc__h">' + tx('Kje smo in kje delamo') + '</h2>' + l.coverage + '</div>' +
      '<div class="loc__body reveal"><ul class="loc__offices">' + l.offices + '</ul>' + (l.list ? '<div class="loc__areas">' + l.list + '</div>' : '') + '</div>';
  }

  function faqHTML(list) {
    return list.map(function (f, i) {
      return '<details class="faq__item"' + (i === 0 ? ' open' : '') + '><summary><span class="faq__no">' + pad(i + 1) + '</span>' + esc(f.q) + '</summary><div class="faq__a"><p>' + esc(f.a) + '</p></div></details>';
    }).join('');
  }

  function clients() {
    var gc = C.groupClients || {}, secs = $$('[data-clients-sec]');
    if (!secs.length) return;
    if (!gc.show || !has(gc.names)) { secs.forEach(hide); return; }
    fill('[data-clients]', gc.names.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join(''));
    fill('[data-clients-intro]', esc(gc.intro || '') + draftFlag(gc));
  }

  /* ================================================================
     3. PAGES
  ================================================================ */
  var R = {};

  R.home = function () {
    var a = C.about || {};
    fill('[data-about-lead]', a.lead || '');
    fill('[data-about-body]', (a.body || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + draftFlag(a));
    fill('[data-stats]', statsHTML());
    photoBand('[data-photo="workshop"]', (C.photos || {}).workshop);
    // services: first tile featured (spans 2), CTA tile at the end
    var tiles = liveServices.map(function (s, i) { return tileHTML(s, i, i === 0 ? ' tile--feat' : ''); }).join('');
    tiles += '<a class="tile tile--cta" href="' + link('kontakt.html') + '"><div class="tile--cta__in"><span class="tile__no">' + pad(liveServices.length + 1) + '</span><h3>' + tx('Nekaj drugega?') + '</h3><p>' + tx('Kos po risbi, popravilo ali predelava. Opišite, kaj potrebujete.') + '</p><span class="link-arrow">' + tx('Pošljite povpraševanje') + '</span></div></a>';
    fill('[data-service-tiles]', tiles);
    fill('[data-cert-checks]', certsHTML('checks'));
    fill('[data-cert-logos]', certsHTML('logos'));
    fill('[data-cert-note]', esc(C.certificationsNote || ''));
    // projects
    var feat = visibleProjects.filter(function (p) { return p.featured && (p.cover || PREVIEW); });
    var shotsSec = $('[data-featured-sec]');
    if (feat.length) { fill('[data-featured]', shotsHTML(feat, 6)); }
    else hide(shotsSec);
    // sectors
    var sc = C.sectors || { items: [] };
    fill('[data-sectors]', sc.items.map(function (x, i) {
      return '<div class="sector reveal"><span class="sector__no">' + pad(i + 1) + '</span><h3>' + esc(x.title) + '</h3><p>' + esc(x.text) + '</p><ul>' + (x.list || []).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>';
    }).join(''));
    fill('[data-sectors-also]', esc(sc.also || ''));
    fill('[data-process]', processHTML());
    clients();
    var g = C.group || {};
    fill('[data-group-text]', esc(C.legalName) + ' ' + tx('je') + ' ' + esc(g.relation) + tx(', slovenskega podjetja za izdelke in opremo iz nerjavnega jekla. Skupaj izvajamo ključavničarska dela, jeklene konstrukcije in izdelke iz inoksa – od prve risbe do montaže na objektu.') + draftFlag(g));
  };

  R.about = function () {
    var a = C.about || {};
    fill('[data-about-lead]', a.lead || '');
    fill('[data-about-body]', (a.body || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + draftFlag(a));
    fill('[data-stats]', statsHTML());
    photoBand('[data-photo="team"]', (C.photos || {}).team);

    // history + experience
    var h = C.history || {}, hs = $('[data-history-sec]');
    var hasHist = has(h.text) || has(h.milestones) || has(h.founded) || has((C.experience || {}).text);
    if (!hasHist && !PREVIEW) hide(hs);
    else {
      fill('[data-history-text]', (has(h.founded) ? '<p class="hist__since">Od leta <b>' + esc(h.founded) + '</b></p>' : miss('leto ustanovitve')) +
        (has(h.text) ? '<p>' + esc(h.text) + '</p>' : miss('2–4 stavki o nastanku in razvoju podjetja')) +
        (has((C.experience || {}).text) ? '<p>' + esc(C.experience.text) + '</p>' : miss('izkušnje ekipe')));
      fill('[data-history-list]', has(h.milestones) ? h.milestones.map(function (m) { return '<li class="tl__item reveal"><span class="tl__year">' + esc(m.year) + '</span><div><h3>' + esc(m.title) + '</h3>' + (m.text ? '<p>' + esc(m.text) + '</p>' : '') + '</div></li>'; }).join('')
        : (PREVIEW ? ['Ustanovitev', 'Prva večja investicija', 'Danes'].map(function (t) { return '<li class="tl__item tl__item--ph"><span class="tl__year">—</span><div><h3>' + t + '</h3>' + miss('mejnik – leto in opis') + '</div></li>'; }).join('') : ''));
    }

    // capabilities
    var cap = C.capabilities || { items: [] };
    fill('[data-capabilities]', cap.items.map(function (c, i) { return '<li class="cap reveal"><span class="cap__no">' + pad(i + 1) + '</span><h3>' + esc(c.title) + '</h3><p>' + esc(c.text) + '</p></li>'; }).join(''));
    fill('[data-capabilities-flag]', draftFlag(cap));

    // machinery
    var mach = (C.machinery || {}).items || [], ms = $('[data-machinery-sec]');
    if (!mach.length && !PREVIEW) hide(ms);
    else fill('[data-machinery]', mach.length ? mach.map(function (m) { return '<tr><th scope="row">' + esc(m.name) + '</th><td>' + esc(m.spec || '') + '</td></tr>'; }).join('')
      : ['Razrez', 'Varjenje', 'Upogibanje', 'Površinska obdelava', 'Dvigala in transport'].map(function (n) { return '<tr class="tr--ph"><th scope="row">' + n + '</th><td>' + miss('stroj · zmogljivost') + '</td></tr>'; }).join(''));

    // team
    var t = C.team || {}, ts = $('[data-team-sec]');
    if (!has(t.text) && !has(t.members) && !has(t.size) && !PREVIEW) hide(ts);
    else {
      fill('[data-team-text]', (has(t.size) ? '<p class="team__size"><b>' + esc(t.size) + '</b> sodelavcev v proizvodnji, montaži in pisarni</p>' : miss('število zaposlenih (če ga želijo objaviti)')) + (has(t.text) ? '<p>' + esc(t.text) + '</p>' : miss('kratek opis ekipe')));
      fill('[data-team]', has(t.members) ? t.members.map(function (m) { return '<li class="member reveal">' + (m.photo ? '<img src="' + esc(m.photo) + '" alt="' + esc(m.name) + '" loading="lazy">' : '<div class="member__ph" aria-hidden="true">' + esc((m.name || '?').charAt(0)) + '</div>') + '<b>' + esc(m.name) + '</b><span>' + esc(m.role || '') + '</span></li>'; }).join('')
        : (PREVIEW ? [1, 2, 3].map(function () { return '<li class="member member--ph"><div class="member__ph" aria-hidden="true"></div>' + miss('ime · vloga · foto') + '</li>'; }).join('') : ''));
    }

    fill('[data-values]', cardsHTML((C.values || {}).items));
    fill('[data-values-flag]', draftFlag(C.values));
    fill('[data-advantages]', (C.advantages || { items: [] }).items.map(function (x, i) { return '<li class="adv reveal"><span class="adv__no">' + pad(i + 1) + '</span><h3>' + esc(x.title) + '</h3><p>' + esc(x.text) + '</p></li>'; }).join(''));
    fill('[data-advantages-flag]', draftFlag(C.advantages));
    fill('[data-certs]', certsHTML());
    fill('[data-cert-note]', esc(C.certificationsNote || ''));
    fill('[data-process]', processHTML());
    var g = C.group || {};
    fill('[data-group-relation]', tx('BTINOX d.o.o. je slovensko podjetje za izdelke in opremo iz nerjavnega jekla.') + ' ' + esc(C.legalName) + ' ' + tx('je') + ' ' + esc(g.relation) + tx(' in v skupini skrbi za ključavničarska dela, jeklene konstrukcije in montažo na objektu.') + draftFlag(g));
    clients();
    renderLocations();
    var tm = C.testimonials || [], tsec = $('[data-testimonials-sec]');
    if (!tm.length) hide(tsec); else fill('[data-testimonials]', tm.map(function (x) { return '<figure class="quote reveal"><blockquote>' + esc(x.quote) + '</blockquote><figcaption><b>' + esc(x.name) + '</b>' + (x.company ? '<span>' + esc(x.company) + '</span>' : '') + '</figcaption></figure>'; }).join(''));
  };

  R.service = function () {
    var id = document.body.getAttribute('data-service'), s = svcById[id];
    var main = $('[data-service-page]');
    if (!s || !main) return;
    if (s.published === false && !PREVIEW) { location.replace('index.html'); return; }
    var h = s.hero || {}, m = s.model || {}, v = s.variants || { items: [] }, b = s.benefits || { items: [] };
    var tech = (s.technical || []).filter(function (r) { return has(r.value) || PREVIEW; });
    var projects = visibleProjects.filter(function (p) { return p.category === id; });
    var withPhotos = projects.filter(function (p) { return p.cover || PREVIEW; });
    var faq = (s.faq || []).length ? s.faq : (PREVIEW ? [{ q: 'Pogosto vprašanje strank …', a: '' }] : []);

    var html = '';
    html += '<section class="page-hero page-hero--svc"><div class="page-hero__bg" style="background-image:url(\'' + esc(h.image) + '\')' + (/\/storitve\/[a-z-]+\.webp$/.test(h.image || '') ? ';--bg-sm:url(\'/' + esc(h.image.replace(/^(\.\.\/)+/, '').replace(/\.webp$/, '-800.webp')) + '\')' : '') + '"></div><div class="page-hero__overlay"></div>' +
      '<div class="page-hero__content container">' +
      '<h1 class="page-hero__title">' + (h.title || esc(s.name)) + '</h1><p class="page-hero__sub">' + esc(h.sub) + draftFlag(s) + '</p>' +
      '<div class="page-hero__btns"><a href="' + link('kontakt.html?storitev=' + encodeURIComponent(s.id)) + '" class="btn btn-primary">' + tx('Zahtevajte ponudbo') + '</a>' + (phone ? '<a href="tel:' + esc(phone.href) + '" class="btn btn-ghost">' + esc(phone.display) + '</a>' : '') + '</div></div>' +
      '<div class="spec-bar"><ul class="container">' + (s.spec || []).map(function (x, i) { return '<li><span>' + pad(i + 1) + '</span>' + esc(x) + '</li>'; }).join('') + '</ul></div></section>';

    html += '<section class="sec sv-intro"><div class="container sv-intro__grid"><div class="sv-intro__text reveal"><span class="section-tag">' + esc(s.intro.tag) + '</span><h2>' + esc(s.intro.title) + '</h2>' +
      s.intro.paragraphs.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
      '<div class="sv-intro__actions"><a href="' + link('kontakt.html?storitev=' + encodeURIComponent(s.id)) + '" class="btn btn-dark">' + tx('Pošljite povpraševanje') + '</a><a href="#tehnicno" class="link-arrow">' + tx('Tehnični podatki') + '</a></div></div>' +
      '<figure class="model-card"' + (m.dim ? ' data-dim="' + esc(m.dim) + '"' : '') + '><div class="model-card__stage"><img src="' + esc(m.image) + '" alt="' + esc(m.alt) + '" loading="lazy" width="1200" height="1200"></div><figcaption><b>' + tx('Vizualizacija') + '</b>' + esc(m.caption) + '</figcaption></figure></div></section>';

    // applications + technical
    html += '<section class="sec sec--tint sv-tech" id="tehnicno"><div class="container sv-tech__grid">' +
      '<div class="sv-apps reveal"><span class="section-tag">' + tx('Uporaba') + '</span><h2 class="display sv-tech__h">' + tx('Kje se uporablja') + '</h2><ul class="sv-apps__list">' +
      (s.applications || []).map(function (a, i) { return '<li><span>' + pad(i + 1) + '</span>' + esc(a) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="sv-spec reveal"><span class="section-tag">' + tx('Tehnični podatki') + '</span><table class="spec-table"><caption class="sr-only">' + tx('Tehnični podatki') + ' – ' + esc(s.name) + '</caption><tbody>' +
      tech.map(function (r) { return '<tr' + (has(r.value) ? '' : ' class="tr--ph"') + '><th scope="row">' + esc(r.label) + '</th><td>' + (has(r.value) ? esc(r.value) : miss('potrdi s stranko')) + '</td></tr>'; }).join('') +
      '</tbody></table><p class="spec-note">' + tx('Podatki veljajo za tipične izvedbe. Mere, material in obdelavo določimo za vsak objekt posebej.') + '</p></div></div></section>';

    html += '<section class="sec" id="izvedbe"><div class="container"><div class="section-head reveal"><span class="section-tag">' + esc(v.tag) + '</span><h2>' + esc(v.title) + '</h2><p>' + esc(v.lead) + '</p></div><ol class="variants">' +
      v.items.map(function (x, i) { return '<li class="variant reveal"><span class="variant__no">' + pad(i + 1) + '</span><h3>' + esc(x.title) + '</h3><p>' + esc(x.text) + '</p><a href="' + link('kontakt.html?storitev=' + encodeURIComponent(s.id)) + '" class="variant__go" aria-label="' + tx('Povpraševanje:') + ' ' + esc(x.title) + '">→</a></li>'; }).join('') + '</ol></div></section>';

    html += '<section class="features-section"><div class="container"><div class="section-head section-head--light reveal"><span class="section-tag section-tag--light">' + esc(b.tag) + '</span><h2>' + esc(b.title) + '</h2></div><div class="features-grid">' + cardsHTML(b.items) + '</div></div></section>';

    if (withPhotos.length) {
      html += '<section class="sec sv-photos"><div class="container"><div class="section-head reveal"><span class="section-tag">' + tx('Izvedeno') + '</span><h2>' + tx('Iz delavnice na objekt') + '</h2><p>' + esc(s.photosLead) + '</p></div><div class="pgrid">' + withPhotos.map(projectCardHTML).join('') + '</div></div></section>';
    }

    if (faq.length) {
      html += '<section class="sec sec--tint faq"><div class="container faq__grid"><div class="reveal"><span class="section-tag">' + tx('Vprašanja') + '</span><h2 class="display faq__h">' + tx('Pogosta vprašanja') + '</h2></div><div class="faq__list reveal">' + faqHTML(faq) + '</div></div></section>';
    }

    html += '<section class="proces"><div class="container"><div class="section-head reveal"><span class="section-tag">' + tx('Potek dela') + '</span><h2>' + tx('Od izmere do predaje') + '</h2><p>' + tx('Ena kontaktna oseba od prvega klica do zadnjega vijaka.') + '</p></div><ol class="steps">' + processHTML() + '</ol></div></section>';

    html += '<section class="cta-band"><div class="container cta-band__inner"><div class="reveal"><h2>' + esc(s.cta.title) + '</h2><p>' + esc(s.cta.text) + '</p></div><div class="cta-band__side reveal">' +
      (phone ? '<a class="cta-band__phone" href="tel:' + esc(phone.href) + '">' + esc(phone.display) + '</a>' : '') +
      '<a href="' + link('kontakt.html?storitev=' + encodeURIComponent(s.id)) + '" class="btn">' + tx('Pošljite povpraševanje') + '</a>' + (email ? '<small>' + tx('ali pišite na') + ' ' + esc(email) + '</small>' : '') + '</div></div></section>';

    var rel = (s.related || []).map(function (r) { return svcById[r]; }).filter(function (x) { return x && x.published !== false; });
    if (rel.length) html += '<section class="sec sec--tint"><div class="container"><div class="section-head reveal"><span class="section-tag">' + tx('Več storitev') + '</span><h2>' + tx('Odkrijte tudi') + '</h2></div><div class="tiles">' + rel.map(function (r, i) { return tileHTML(r, i); }).join('') + '</div></div></section>';

    setHTML(main, html);
    var tl = $('title'); if (tl && s.seo && s.seo.title && PREVIEW) tl.textContent = '[predogled] ' + s.seo.title;
    jsonLd({ '@context': 'https://schema.org', '@type': 'Service', '@id': abs(s.url) + '#storitev', name: s.name, serviceType: s.name, url: abs(s.url), description: (s.seo || {}).description, inLanguage: LANG, image: s.hero && s.hero.image ? abs(s.hero.image) : undefined, provider: { '@type': 'LocalBusiness', '@id': orgId(), name: C.legalName, url: SITE.url || undefined }, areaServed: has(L.countries) ? L.countries : { '@type': 'Country', name: 'SI' } });
    if ((s.faq || []).length) jsonLd({ '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: LANG, mainEntity: s.faq.filter(function (f) { return f.q && f.a; }).map(function (f) { return { '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }; }) });
    breadcrumbLd([[tx('Domov'), 'index.html'], [s.name, s.url]]);
  };

  /* text-only project row (Projekti page) */
  function projectRowHTML(p, i) {
    var s = svcById[p.category] || null;
    var detail = has(p.description) || !!p.cover || has(p.gallery) || has(p.scopeText);
    var meta = [p.type, p.location, p.year].filter(has).map(esc).join('<i>·</i>');
    var tags = (p.scope || []).map(function (x) { return '<li>' + esc(LBL.scope[x] || x) + '</li>'; }).join('');
    if (s) tags = '<li class="plist__svc">' + esc(s.name) + '</li>' + tags;
    var st = LBL.status[p.status];
    var inner = '<span class="plist__no">' + pad(i + 1) + '</span>' +
      '<div class="plist__main"><h3 class="plist__title">' + (has(p.title) ? esc(p.title) : miss('Naziv projekta', 'ph-missing--title')) + '</h3>' +
      (meta ? '<p class="plist__meta">' + meta + '</p>' : '') +
      (has(p.summary) ? '<p class="plist__sum">' + esc(p.summary) + '</p>' : '') +
      (has(p.scopeText) ? '<p class="plist__scope">' + esc(p.scopeText) + '</p>' : miss('obseg del BT Inženiring')) +
      (tags ? '<ul class="plist__tags">' + tags + '</ul>' : '') + '</div>' +
      '<div class="plist__side">' + (st ? '<span class="plist__status plist__status--' + esc(p.status) + '">' + esc(st) + '</span>' : '') +
      (detail ? '<span class="plist__go" aria-hidden="true">→</span>' : '') + '</div>';
    return detail
      ? '<li class="plist__item reveal' + (p.published ? '' : ' plist__item--draft') + '"><a class="plist__row" href="' + link('projekt.html?id=' + encodeURIComponent(p.id)) + '">' + inner + '</a></li>'
      : '<li class="plist__item reveal' + (p.published ? '' : ' plist__item--draft') + '"><div class="plist__row">' + inner + '</div></li>';
  }

  R.projects = function () {
    var list = $('[data-projects]'), sec = $('[data-projects-sec]');
    if (!visibleProjects.length) { hide(sec); return; }
    setHTML(list, visibleProjects.map(projectRowHTML).join(''));
    var n = P.filter(isComplete).length, m100 = n % 100;
    fill('[data-projects-count]', pad(n));
    var word = LANG === 'en' ? (n === 1 ? 'project' : 'projects')
      : LANG === 'bs' ? ((n % 10 === 1 && n % 100 !== 11) ? 'projekat' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) ? 'projekta' : 'projekata')
      : (m100 === 1 ? 'projekt' : m100 === 2 ? 'projekta' : (m100 === 3 || m100 === 4) ? 'projekti' : 'projektov');
    fill('[data-projects-label]', word + '<br>' + tx('na seznamu'));
  };

  R.project = function () {
    var id = q('id'), p = P.filter(function (x) { return x.id === id; })[0];
    var main = $('[data-project-page]'); if (!main) return;
    if (!p || (!p.published && !PREVIEW)) {
      main.innerHTML = '<section class="page-hero page-hero--short"><div class="page-hero__bg" style="background-image:url(\'' + ROOT + 'slike/foto/hero-gradnja.webp\')"></div><div class="page-hero__overlay"></div><div class="page-hero__content container"><h1 class="page-hero__title">' + tx('Projekt ni') + ' <span>' + tx('na voljo') + '</span></h1><p class="page-hero__sub">' + tx('Projekt je bil umaknjen ali povezava ni pravilna.') + '</p><div class="page-hero__btns"><a class="btn btn-primary" href="projekti.html">' + tx('Vsi projekti') + '</a></div></div></section>';
      var r = document.createElement('meta'); r.name = 'robots'; r.content = 'noindex'; document.head.appendChild(r);
      return;
    }
    var s = svcById[p.category] || {}, cover = p.cover || (s.tile && s.tile.image), render = !p.cover;
    var title = p.title || (PREVIEW ? 'Naziv projekta' : s.name);
    document.title = (PREVIEW ? '[predogled] ' : '') + title + ' | Projekti | ' + C.name;
    var md = $('meta[name="description"]'); if (md && p.summary) md.setAttribute('content', p.summary);
    if (SITE.url && p.published) { var cl = document.createElement('link'); cl.rel = 'canonical'; cl.href = abs('projekt.html?id=' + encodeURIComponent(p.id)); document.head.appendChild(cl); }
    var facts = [[tx('Kategorija'), s.name ? '<a href="' + link(s.url) + '">' + esc(s.name) + '</a>' : null], [tx('Lokacija'), has(p.location) ? esc(p.location) : null], [tx('Leto'), has(p.year) ? esc(p.year) : null], [tx('Status'), LBL.status[p.status] ? esc(LBL.status[p.status]) : null], [tx('Naročnik'), p.showClient && has(p.client) ? esc(p.client) : null]];
    var factsHTML = facts.map(function (f) { return f[1] ? '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>' : (PREVIEW && f[0] !== tx('Naročnik') ? '<div><dt>' + f[0] + '</dt><dd>' + miss('vpiši') + '</dd></div>' : ''); }).join('');
    var scope = (p.scope || []).map(function (x) { return '<li>' + esc(LBL.scope[x] || x) + '</li>'; }).join('');
    var gal = (p.gallery || []);
    var html = '<section class="page-hero pj-hero"><div class="page-hero__bg" style="background-image:url(\'' + esc(cover) + '\')"></div><div class="page-hero__overlay"></div><div class="page-hero__content container">' +
      '' + 
      '<span class="pj-hero__cat">' + esc(s.name || '') + '</span><h1 class="page-hero__title pj-hero__title">' + (has(p.title) ? esc(p.title) : miss('Naziv projekta', 'ph-missing--title')) + '</h1>' +
      (render ? '<span class="pj-hero__render">' + tx('Vizualizacija tipične izvedbe – fotografija projekta sledi') + '</span>' : '') + (!p.published ? '<span class="pcard__draft pcard__draft--hero">Osnutek · ni javno</span>' : '') + '</div></section>';
    html += '<section class="sec pj-body"><div class="container pj-grid"><aside class="pj-facts reveal"><dl>' + factsHTML + '</dl><a class="btn btn-primary btn-full" href="' + link('kontakt.html?storitev=' + encodeURIComponent(p.category || '')) + '">' + tx('Podoben projekt?') + '</a></aside>' +
      '<div class="pj-main">' +
      '<div class="reveal"><span class="section-tag">' + tx('O projektu') + '</span>' + (has(p.description) ? p.description.map(function (d, i) { return '<p' + (i === 0 ? ' class="pj-lead"' : '') + '>' + esc(d) + '</p>'; }).join('') : (has(p.summary) ? '<p class="pj-lead">' + esc(p.summary) + '</p>' : miss('opis projekta – 1 do 3 odstavki'))) + '</div>' +
      '<div class="pj-block reveal"><span class="section-tag">' + tx('Obseg del BT Inženiring') + '</span>' + (scope ? '<ul class="pj-scope">' + scope + '</ul>' : miss('projektiranje / izdelava / montaža?')) + (has(p.scopeText) ? '<p>' + esc(p.scopeText) + '</p>' : miss('natančno: kaj je izvedel BT Inženiring')) + '</div>' +
      ((p.technical || []).length ? '<div class="pj-block reveal"><span class="section-tag">' + tx('Tehnični podatki') + '</span><table class="spec-table"><tbody>' + p.technical.map(function (r) { return '<tr><th scope="row">' + esc(r.label) + '</th><td>' + esc(r.value) + '</td></tr>'; }).join('') + '</tbody></table></div>' : (PREVIEW ? '<div class="pj-block"><span class="section-tag">Tehnični podatki</span>' + miss('material · obdelava · mere') + '</div>' : '')) +
      '</div></div></section>';
    if (gal.length) html += '<section class="sec sec--tint"><div class="container"><div class="section-head reveal"><span class="section-tag">' + tx('Fotografije') + '</span><h2>' + tx('Galerija projekta') + '</h2></div><div class="ggrid" data-lightbox>' + gal.map(function (g) { return '<figure class="gitem"><img src="' + esc(g.src) + '" alt="' + esc(g.alt || title) + '" loading="lazy"><figcaption>' + esc(g.alt || title) + '</figcaption></figure>'; }).join('') + '</div></div></section>';
    else if (PREVIEW) html += '<section class="sec sec--tint"><div class="container"><div class="section-head"><span class="section-tag">Fotografije</span><h2>Galerija projekta</h2></div><div class="pj-galph">' + [1, 2, 3].map(function (i) { return '<div class="shot__ph">' + miss('slike/projekti/' + p.id + '/0' + i + '.jpg') + '</div>'; }).join('') + '</div></div></section>';
    // next project
    var pub = visibleProjects, idx = pub.indexOf(p), next = pub[(idx + 1) % pub.length];
    if (next && next !== p) html += '<a class="pj-next" href="' + link('projekt.html?id=' + encodeURIComponent(next.id)) + '"><span class="container"><small>' + tx('Naslednji projekt') + '</small><b>' + esc(next.title || (svcById[next.category] || {}).name || tx('Projekt')) + '</b></span></a>';
    setHTML(main, html);
    jsonLd({ '@context': 'https://schema.org', '@type': 'CreativeWork', name: title, about: s.name, locationCreated: p.location || undefined, dateCreated: p.year || undefined, creator: { '@type': 'Organization', name: C.legalName }, image: p.cover || undefined });
    breadcrumbLd([[tx('Domov'), 'index.html'], [tx('Projekti'), 'projekti.html'], [title, 'projekt.html?id=' + p.id]]);
  };

  R.gallery = function () {
    var grid = $('[data-gallery]'), bar = $('[data-gallery-filter]'); if (!grid) return;
    var items = [];
    P.filter(function (p) { return p.published; }).forEach(function (p) {
      var s = svcById[p.category] || {};
      if (p.cover) items.push({ src: p.cover, alt: p.title, cap: p.title, sub: [p.location, p.year].filter(has).join(', '), cat: p.category, photo: true });
      (p.gallery || []).forEach(function (g) { items.push({ src: g.src, alt: g.alt || p.title, cap: p.title, sub: s.name, cat: p.category, photo: true }); });
    });
    liveServices.forEach(function (s) {
      if (s.tile && s.tile.image) items.push({ src: s.tile.image, alt: s.tile.alt, cap: s.name, sub: tx('Vizualizacija'), cat: s.id });
      if (s.model && s.model.image && s.model.image !== s.tile.image) items.push({ src: s.model.image, alt: s.model.alt, cap: s.model.caption, sub: tx('Vizualizacija') + ' · ' + tx('3D model'), cat: s.id, model: true });
    });
    grid.innerHTML = items.map(function (it) {
      return '<figure class="gitem' + (it.model ? ' gitem--model' : '') + '" data-category="' + esc(it.cat) + '"><img src="' + esc(it.src) + '" alt="' + esc(it.alt || it.cap) + '" loading="lazy"><figcaption>' + esc(it.cap) + (it.sub ? '<em>' + esc(it.sub) + '</em>' : '') + '</figcaption></figure>';
    }).join('');
    var cats = []; items.forEach(function (i) { if (cats.indexOf(i.cat) < 0) cats.push(i.cat); });
    if (bar) setHTML(bar, '<button class="filter-btn active" data-filter="all" aria-pressed="true">' + tx('Vse') + '</button>' + cats.map(function (c) { return '<button class="filter-btn" data-filter="' + esc(c) + '" aria-pressed="false">' + esc((svcById[c] || {}).name || c) + '</button>'; }).join(''));
    var nPhotos = items.filter(function (i) { return i.photo; }).length;
    fill('[data-gallery-note]', nPhotos ? '' : tx('Prikazane so vizualizacije tipičnih izvedb. Fotografije izvedenih projektov dodajamo sproti.'));
  };

  R.contact = function () {
    fill('[data-contact-items]', (K.addresses || []).map(function (a) { return '<div class="c-item"><strong>' + esc(a.label) + '</strong><p>' + addrLine(a) + '</p></div>'; }).join('') +
      (phone ? '<div class="c-item"><strong>' + tx('Telefon') + '</strong><a href="tel:' + esc(phone.href) + '">' + esc(phone.display) + '</a></div>' : '') +
      (email ? '<div class="c-item"><strong>' + tx('E-pošta') + '</strong><a href="mailto:' + esc(email) + '">' + esc(email) + '</a></div>' : '') +
      (hoursText ? '<div class="c-item"><strong>' + tx('Delovni čas') + '</strong><p>' + hoursText + '</p></div>' : '') +
      (C.group && C.group.url ? '<div class="c-item"><strong>' + tx('Del skupine') + '</strong><a href="' + esc(C.group.url) + '" target="_blank" rel="noopener">' + esc(C.group.name) + '</a></div>' : ''));
    var mapBox = $('[data-map]');
    if (mapBox && primary) {
      var qy = K.mapQuery || (primary.street + ', ' + primary.postalCode + ' ' + primary.city + (primary.countryName ? ', ' + primary.countryName : ''));
      mapBox.innerHTML = '<div class="map-sec__frame"><iframe title="' + tx('Zemljevid') + ' – ' + esc(qy) + '" src="https://www.google.com/maps?q=' + encodeURIComponent(qy) + '&amp;output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>' +
        '<div class="map-sec__card"><b>' + esc(C.legalName) + '</b><span>' + addrLine(primary) + '</span><a class="link-arrow" href="https://www.google.com/maps/dir/?api=1&amp;destination=' + encodeURIComponent(qy) + '" target="_blank" rel="noopener">' + tx('Navodila za pot') + '</a></div>';
    } else hide(mapBox);
    renderLocations();
    var faq = C.faq || [], fs = $('[data-faq-sec]');
    if (!faq.length && !PREVIEW) hide(fs); else fill('[data-faq]', faqHTML(faq.length ? faq : [{ q: 'Pogosto vprašanje strank …', a: '' }]));
  };

  R.notfound = function () { fill('[data-nf-tiles]', liveServices.slice(0, 3).map(function (s, i) { return tileHTML(s, i); }).join('')); };

  /* index also has a contact block */
  function contactBlockOnHome() {
    if ($('[data-contact-items]') && page !== 'contact') R.contact.call(null);
  }

  /* ================================================================
     4. STRUCTURED DATA (Google)
  ================================================================ */
  function abs(u) {
    if (!SITE.url) return u;
    u = String(u); var isPage = /\.html/.test(u);
    u = u.replace(/^(\.\.\/)+/, '').replace(/^\//, '');
    return SITE.url.replace(/\/$/, '') + '/' + (isPage && LANG !== 'sl' ? LANG + '/' : '') + u;
  }
  function jsonLd(obj) {
    if (STATIC_LD) return;
    var s = document.createElement('script'); s.type = 'application/ld+json';
    s.textContent = JSON.stringify(obj, function (k, v) { return v === undefined || v === null ? undefined : v; });
    document.head.appendChild(s);
  }
  function breadcrumbLd(items) {
    jsonLd({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(function (it, i) { return { '@type': 'ListItem', position: i + 1, name: it[0], item: abs(it[1]) }; }) });
  }
  function orgId() { return (SITE.url ? SITE.url.replace(/\/$/, '') : '') + '/#podjetje'; }
  function orgLd() {
    if (page !== 'home' && page !== 'contact' && page !== 'about') return;
    var o = { '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': orgId(), name: C.legalName, alternateName: C.name, legalName: C.legalName, description: C.shortDescription, logo: abs(C.logo), image: abs(C.logo), url: SITE.url || undefined, knowsAbout: liveServices.map(function (s) { return s.name; }) };
    if (phone) o.telephone = phone.href;
    if (email) o.email = email;
    if (primary) o.address = { '@type': 'PostalAddress', streetAddress: primary.street, postalCode: primary.postalCode, addressLocality: primary.city, addressCountry: primary.country };
    if ((K.hours || []).length) o.openingHoursSpecification = K.hours.map(function (h) { return { '@type': 'OpeningHoursSpecification', dayOfWeek: h.days, opens: h.opens, closes: h.closes }; });
    if (C.group) o.parentOrganization = { '@type': 'Organization', '@id': C.group.url.replace(/\/$/, '') + '/#organization', name: C.group.name, url: C.group.url };
    var soc = K.social || {}; var gKey = (C.group && C.group.shortName || '').toLowerCase(), allSoc = Object.keys(soc).map(function (k) { return soc[k]; }).filter(Boolean);
    /* profili skupine (npr. LinkedIn BTINOX) sodijo k skupini, ne k BT Inženiringu – tako AI in Google ne pomešata podjetij */
    o.sameAs = allSoc.filter(function (u) { return !gKey || u.toLowerCase().indexOf(gKey) < 0; }); if (!o.sameAs.length) delete o.sameAs;
    if (o.parentOrganization && gKey) { var gs = allSoc.filter(function (u) { return u.toLowerCase().indexOf(gKey) > -1; }); if (gs.length) o.parentOrganization.sameAs = gs; }
    o.areaServed = has(L.countries) ? L.countries : { '@type': 'Country', name: 'SI' };
    o.makesOffer = liveServices.map(function (s) { return { '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, url: abs(s.url) } }; });
    jsonLd(o);
    if (page === 'home' && SITE.url) jsonLd({ '@context': 'https://schema.org', '@type': 'WebSite', '@id': SITE.url.replace(/\/$/, '') + '/#splet', name: C.name, url: abs('index.html').replace(/index\.html$/, ''), inLanguage: LANG, publisher: { '@id': orgId() } });
  }

  /* ================================================================
     5. PREVIEW BAR
  ================================================================ */
  function previewBar() {
    if (!PREVIEW) return;
    var drafts = P.filter(function (p) { return !p.published; }).length;
    var bar = document.createElement('div');
    bar.className = 'pv-bar';
    bar.innerHTML = '<b>Predogled za stranko</b><span>Črtkane oznake = podatki, ki jih še potrebujemo. Osnutkov projektov: ' + drafts + '. Javna stran teh oznak ne prikazuje.</span><a href="' + (location.pathname.split('/').pop() || 'index.html') + location.search.replace(/[?&]predogled\b/, '').replace(/^&/, '?') + location.hash + '">Javni pogled</a>';
    document.body.appendChild(bar);
    var r = document.createElement('meta'); r.name = 'robots'; r.content = 'noindex'; document.head.appendChild(r);
  }

  /* ---------------- run ---------------- */
  bindContact();
  if (R[page]) R[page]();
  if (page === 'home') contactBlockOnHome();
  serviceLists();
  footer();
  orgLd();
  previewBar();
  root.classList.add('is-rendered');

  /* ---------- MERJENJE POVPRAŠEVANJ ----------
     Klik na telefon / e-pošto in uspešno oddan obrazec se pošljeta orodju za analitiko, če je na strani
     (Google Analytics 4 → gtag, Plausible → plausible). Brez orodja se ne zgodi nič in nič se ne shrani. */
  function track(name, params) {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
      if (typeof window.plausible === 'function') window.plausible(name, { props: params || {} });
    } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="tel:"], a[href^="mailto:"]') : null;
    if (!a) return;
    track(a.getAttribute('href').indexOf('tel:') === 0 ? 'klik_telefon' : 'klik_email', { stran: location.pathname });
  });
  document.addEventListener('bts:lead', function (e) { track('povprasevanje', { stran: location.pathname, storitev: (e.detail && e.detail.service) || '' }); });
})();
