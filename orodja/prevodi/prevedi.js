#!/usr/bin/env node
/* =====================================================================
   orodja/prevodi/prevedi.js — izdela angleško (/en/) in bosansko (/bs/)
   različico strani iz slovenskih izvirnikov.

   Zaženi v mapi projekta (potrebuje samo Node.js):
       node orodja/prevodi/prevedi.js

   KAKO DELUJE
   - Slovenske strani (*.html v korenu) in js/data/*.js so IZVIRNIK.
     Urejaj samo njih, nato zaženi ta skript.
   - Prevodi so v orodja/prevodi/en.json in bs.json:
       "slovensko besedilo": "prevod"
     Ključ mora biti natanko enak besedilu na slovenski strani / v podatkih.
   - Skript ustvari:
       en/*.html, bs/*.html            prevedene strani (ne urejaj ročno)
       js/data/en/*.js, js/data/bs/*.js prevedeni podatki (ne urejaj ročno)
       js/lang/en.js, js/lang/bs.js     prevodi besedil v skriptah (obrazec, galerija …)
     in na vse strani doda preklopnik jezika SL · EN · BS.
   - Besedila brez prevoda ostanejo slovenska in se izpišejo v
     orodja/prevodi/manjka-en.txt / manjka-bs.txt → dodaj jih v en.json / bs.json.

   - Po prevodih VEDNO zaženi še  node orodja/objava.js  (izriše vsebino
     iz prevedenih podatkov v HTML – glej orodja/predrender.js).

   Varno za večkratni zagon.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..', '..');
const DIR = __dirname;

const LANGS = [
  { code: 'sl', label: 'SL', locale: 'sl_SI', name: 'Slovenščina' },
  { code: 'en', label: 'EN', locale: 'en_GB', name: 'English' },
  { code: 'bs', label: 'BS', locale: 'bs_BA', name: 'Bosanski' },
];
const LANG_ARIA = { sl: 'Jezik', en: 'Language', bs: 'Jezik' };
const ASSET = /^(slike|3d|index|ikone|logo|fonts|css|js)\//;
const DATA_FILES = ['company', 'contact', 'services', 'projects', 'locations'];
const SKIP_KEYS = new Set(['id', 'url', 'related', 'category', 'status', 'href', 'endpoint', 'recipient', 'privacyUrl', 'provider', 'subject']);

/* ---------- helpers ---------- */
const dec = (s) => s.replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const encText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/ /g, '&nbsp;');
const encAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const sloLike = (s) => /[a-zčšžČŠŽ]{3,}/.test(s) && !/^(https?:|mailto:|tel:)/.test(s);

function loadDict(code) {
  const f = path.join(DIR, code + '.json');
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
}

/* ---------- language switcher, hreflang, i18n script (also on SL pages) ---------- */
function hrefFor(page, from, to) {
  const up = from === 'sl' ? '' : '../';
  return to === 'sl' ? up + page : (from === to ? page : up + to + '/' + page);
}
function applyLangUI(html, page, lang) {
  // remove previous versions
  html = html.replace(/\s*<li class="lang-switch"[\s\S]*?<\/li>/g, '')
             .replace(/\s*<div class="mob-lang"[\s\S]*?<\/div>/g, '')
             .replace(/\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*">/g, '');
  const links = LANGS.map((l) => `<a href="${hrefFor(page, lang, l.code)}" hreflang="${l.code}" lang="${l.code}" title="${l.name}"${l.code === lang ? ' aria-current="page"' : ''}>${l.label}</a>`).join('');
  // desktop: right side of the top bar
  html = html.replace(/(<ul class="topbar__list">[\s\S]*?)(\n\s*<\/ul>)/, `$1\n                <li class="lang-switch" aria-label="${LANG_ARIA[lang]}">${links}</li>$2`);
  // mobile menu: under the phone / e-mail
  html = html.replace(/(<div class="mob-contact">[\s\S]*?<\/div>)/, `$1\n        <div class="mob-lang" aria-label="${LANG_ARIA[lang]}">${links}</div>`);
  // hreflang
  const alt = LANGS.map((l) => `\n    <link rel="alternate" hreflang="${l.code}" href="${hrefFor(page, lang, l.code)}">`).join('') +
    `\n    <link rel="alternate" hreflang="x-default" href="${hrefFor(page, lang, 'sl')}">`;
  html = html.replace(/(\n\s*<\/head>)/, alt + '$1');
  return html;
}
function ensureI18nScript(html, prefix, lang) {
  html = html.replace(/\s*<script src="(\.\.\/)?js\/lang\/[a-z]+\.js"><\/script>/g, '').replace(/\s*<script src="(\.\.\/)?js\/i18n\.js"><\/script>/g, '');
  const tag = (lang === 'sl' ? '' : `<script src="${prefix}js/lang/${lang}.js"></script>\n    `) + `<script src="${prefix}js/i18n.js"></script>\n    `;
  return html.replace(/(<script src="(?:\.\.\/)?js\/data\/)/, tag + '$1');
}

/* ---------- translate one HTML page ---------- */
function translateHTML(src, dict, lang, missing) {
  const parts = src.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->)/);
  const tr = (raw, attr) => {
    const t = dec(raw).trim();
    if (!t) return raw;
    if (Object.prototype.hasOwnProperty.call(dict, t)) {
      const lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
      return lead + (attr ? encAttr(dict[t]) : encText(dict[t])) + trail;
    }
    if (sloLike(t)) missing.add(t);
    return raw;
  };
  for (let i = 0; i < parts.length; i += 2) {
    let p = parts[i];
    p = p.replace(/>([^<>]+)</g, (m, txt) => '>' + tr(txt) + '<');
    p = p.replace(/\s(alt|title|placeholder|aria-label)="([^"]*)"/g, (m, a, v) => ` ${a}="${tr(v, true)}"`);
    p = p.replace(/(<meta (?:name="description"|property="og:(?:title|description)") content=")([^"]*)(")/g, (m, a, v, b) => a + tr(v, true) + b);
    parts[i] = p;
  }
  return parts.join('');
}
function rebase(html) {
  const fix = (u) => (ASSET.test(u) ? '../' + u : u);
  html = html.replace(/\s(src|href)="([^"]+)"/g, (m, a, u) => {
    if (/^(https?:|\/\/|#|mailto:|tel:|data:|javascript:)/.test(u) || /\.html([?#].*)?$/.test(u) || /^\.\.\//.test(u)) return m;
    if (/^js\/data\/[a-z]+\.js$/.test(u)) return m;               // handled separately
    return ` ${a}="${ASSET.test(u) || /^favicon\.ico$/.test(u) ? '../' + u : u}"`;
  });
  html = html.replace(/\s(srcset|imagesrcset)="([^"]+)"/g, (m, a, v) =>          // več slik: "pot 800w, pot 1500w"
    ` ${a}="${v.split(',').map((part) => { const t = part.trim().split(/\s+/); if (!/^(https?:|\/\/|data:|\.\.\/)/.test(t[0])) t[0] = fix(t[0]); return t.join(' '); }).join(', ')}"`);
  html = html.replace(/url\((['"]?)([^'")]+)\1\)/g, (m, q, u) => `url(${q}${fix(u)}${q})`);
  html = html.replace(/(<meta property="og:image" content=")(?!https?:)([^"]+)"/, (m, a, u) => a + fix(u) + '"');
  html = html.replace(/"\.\/js\//g, '"../js/');                    // importmap
  return html;
}

/* ---------- data files ---------- */
function translateValue(v, dict, key, missing, prefixAssets) {
  if (typeof v === 'string') {
    if (SKIP_KEYS.has(key)) return v;
    if (prefixAssets && ASSET.test(v)) return '../' + v;
    if (Object.prototype.hasOwnProperty.call(dict, v)) return dict[v];
    if (sloLike(v) && !/^[\w-]+$/.test(v) && !/@/.test(v)) missing.add(v);
    return v;
  }
  if (Array.isArray(v)) return v.map((x) => translateValue(x, dict, key, missing, prefixAssets));
  if (v && typeof v === 'object') {
    const o = {};
    for (const k of Object.keys(v)) o[k] = translateValue(v[k], dict, k, missing, prefixAssets);
    return o;
  }
  return v;
}
function translateData(lang, dict, missing) {
  const out = path.join(ROOT, 'js/data', lang);
  fs.mkdirSync(out, { recursive: true });
  for (const f of DATA_FILES) {
    const ctx = { BTS: {} }; ctx.window = ctx; vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/data', f + '.js'), 'utf8'), ctx);
    let js = `/* SAMODEJNO USTVARJENO z orodja/prevodi/prevedi.js (${lang}) – NE UREJAJ.\n   Uredi js/data/${f}.js (slovenski izvirnik) in prevode v orodja/prevodi/${lang}.json, nato znova zaženi skript. */\nwindow.BTS = window.BTS || {};\n`;
    for (const k of Object.keys(ctx.BTS)) {
      const v = k === 'servicesPending' ? ctx.BTS[k] : translateValue(ctx.BTS[k], dict, k, missing, true);
      js += `\nBTS.${k} = ${JSON.stringify(v, null, 2)};\n`;
    }
    if (f === 'company' && ctx.BTS.site) js += `\nBTS.site.language = '${lang}';\n`;
    fs.writeFileSync(path.join(out, f + '.js'), js);
  }
}

/* ---------- script strings (tx('…') / BTS_T('…')) ---------- */
function scriptKeys() {
  const keys = new Set();
  for (const f of fs.readdirSync(path.join(ROOT, 'js')).filter((x) => x.endsWith('.js'))) {
    const s = fs.readFileSync(path.join(ROOT, 'js', f), 'utf8');
    for (const m of s.matchAll(/(?:\btx|BTS_T)\('((?:[^'\\]|\\.)*)'\)/g)) keys.add(m[1]);
  }
  return [...keys];
}

/* ---------- run ---------- */
const pages = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html'));
const keys = scriptKeys();

// 1) SL pages: switcher, hreflang, i18n.js
for (const page of pages) {
  const fp = path.join(ROOT, page);
  let html = fs.readFileSync(fp, 'utf8');
  html = ensureI18nScript(applyLangUI(html, page, 'sl'), '', 'sl');
  fs.writeFileSync(fp, html);
}

// 2) other languages
const report = [];
for (const L of LANGS.filter((l) => l.code !== 'sl')) {
  const dict = loadDict(L.code), missing = new Set();
  fs.mkdirSync(path.join(ROOT, L.code), { recursive: true });
  for (const page of pages) {
    let html = fs.readFileSync(path.join(ROOT, page), 'utf8');
    // vsebino, ki jo je izrisal orodja/predrender.js, izpusti – objava.js jo izriše znova v tem jeziku
    html = html.replace(/<!--pre-->[\s\S]*?<!--\/pre-->/g, '<!--pre--><!--/pre-->');
    html = translateHTML(html, dict, L.code, missing);
    html = html.replace(/<html lang="[^"]*"[^>]*>/, `<html lang="${L.code}" data-root="../">`);
    html = html.replace(/(<meta property="og:locale" content=")[^"]*"/, `$1${L.locale}"`);
    html = rebase(html);
    html = html.replace(/<script src="js\/data\/([a-z]+)\.js"><\/script>/g, `<script src="../js/data/${L.code}/$1.js"></script>`);
    html = ensureI18nScript(applyLangUI(html, page, L.code), '../', L.code);
    // canonical / og:url written by objava.js for SL root pages are not valid here
    html = html.replace(/\s*<link rel="canonical"[^>]*>/g, '').replace(/\s*<meta property="og:url"[^>]*>/g, '');
    fs.writeFileSync(path.join(ROOT, L.code, page), html);
  }
  translateData(L.code, dict, missing);
  // strings used inside scripts
  const lj = {};
  for (const k of keys) if (Object.prototype.hasOwnProperty.call(dict, k)) lj[k] = dict[k]; else missing.add(k);
  fs.mkdirSync(path.join(ROOT, 'js/lang'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'js/lang', L.code + '.js'),
    `/* SAMODEJNO USTVARJENO z orodja/prevodi/prevedi.js – prevodi besedil v skriptah (${L.name}). Ne urejaj; uredi orodja/prevodi/${L.code}.json. */\nwindow.BTS_I18N = ${JSON.stringify(lj, null, 1)};\n`);
  const mf = path.join(DIR, 'manjka-' + L.code + '.txt');
  if (missing.size) fs.writeFileSync(mf, [...missing].sort().join('\n') + '\n'); else if (fs.existsSync(mf)) fs.writeFileSync(mf, '');
  report.push(`  ${L.label}: ${pages.length} strani, manjka prevodov: ${missing.size}${missing.size ? ' → orodja/prevodi/manjka-' + L.code + '.txt' : ''}`);
}
console.log('\n  Prevodi pripravljeni.\n' + report.join('\n') + '\n');
