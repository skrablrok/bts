#!/usr/bin/env node
/* =====================================================================
   orodja/objava.js — priprava strani za objavo (SEO).

   Zaženi v mapi projekta:
       node orodja/objava.js
   ali z domeno neposredno:
       node orodja/objava.js https://www.bt-inzeniring.si

   Kaj naredi:
   1. Prebere domeno iz js/data/company.js (BTS.site.url) ali iz argumenta.
   2. V vsako .html stran zapiše <link rel="canonical"> in <meta property="og:url">
      ter pretvori og:image v polni naslov (Facebook/LinkedIn to zahtevata).
   3. Ustvari sitemap.xml z vsemi stranmi IN objavljenimi projekti
      (projekt.html?id=… iz js/data/projects.js, samo published: true).
   4. Posodobi robots.txt s potjo do sitemap.xml.

   Varno za večkratni zagon — prejšnje vrednosti zamenja.
   Potrebuje samo Node.js (brez dodatnih paketov).
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');

// --- load data files the same way the browser does ---
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['company', 'contact', 'services', 'projects', 'locations']) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/data', f + '.js'), 'utf8'), ctx, { filename: f + '.js' });
}
const B = ctx.BTS;
let base = (process.argv[2] || B.site.url || '').trim().replace(/\/+$/, '');
if (!/^https?:\/\/[^/]+/.test(base)) {
  console.error('\n  Manjka domena.\n  Vpiši jo v js/data/company.js → BTS.site.url  ali zaženi:\n  node orodja/objava.js https://www.domena.si\n');
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const skip = new Set(['404.html']);
const pages = fs.readdirSync(ROOT).filter(f => f.endsWith('.html'));
const live = new Set(B.services.filter(s => s.published !== false).map(s => s.url));
const priority = { 'index.html': '1.0', 'kontakt.html': '0.9', 'projekti.html': '0.8', 'o-nas.html': '0.7', 'galerija.html': '0.6', 'zasebnost.html': '0.2' };
const urls = [];
// jezikovne različice (ustvari jih orodja/prevodi/prevedi.js): koren = slovenščina, en/, bs/
const langs = [''].concat(['en', 'bs'].filter(l => fs.existsSync(path.join(ROOT, l))).map(l => l + '/'));
const pageUrl = (dir, file) => base + '/' + dir + (file === 'index.html' ? '' : file);

for (const dir of langs) {
  for (const file of pages) {
    const fp = path.join(ROOT, dir, file);
    if (!fs.existsSync(fp)) continue;
    let html = fs.readFileSync(fp, 'utf8');
    const url = pageUrl(dir, file);

    // canonical (project.html gets a canonical per ?id at runtime → leave the template generic)
    html = html.replace(/\s*<link rel="canonical"[^>]*>/g, '').replace(/\s*<meta property="og:url"[^>]*>/g, '');
    if (file !== 'projekt.html' && !skip.has(file)) {
      html = html.replace(/(<meta property="og:type"[^>]*>)/, `<link rel="canonical" href="${url}">\n    <meta property="og:url" content="${url}">\n    $1`);
    }
    // absolute og:image
    html = html.replace(/<meta property="og:image" content="(?!https?:)([^"]+)">/, (m, p) => `<meta property="og:image" content="${base}/${p.replace(/^(\.\.\/)+/, '').replace(/^\//, '')}">`);
    // absolute hreflang links
    html = html.replace(/<link rel="alternate" hreflang="([^"]+)" href="(?!https?:)([^"]*)">/g, (m, hl, h) => {
      const code = hl === 'x-default' ? '' : hl;
      return `<link rel="alternate" hreflang="${hl}" href="${pageUrl(code && code !== 'sl' ? code + '/' : '', file)}">`;
    });
    fs.writeFileSync(fp, html);

    const isService = B.services.some(s => s.url === file);
    if (skip.has(file) || file === 'projekt.html' || (isService && !live.has(file))) continue;
    urls.push({ loc: url, pr: priority[file] || (isService ? '0.8' : '0.5') });
  }
  for (const p of B.projects.filter(p => p.published)) {
    urls.push({ loc: `${base}/${dir}projekt.html?id=${encodeURIComponent(p.id)}`, pr: '0.6' });
  }
}

const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(u => `  <url><loc>${u.loc.replace(/&/g, '&amp;')}</loc><lastmod>${today}</lastmod><priority>${u.pr}</priority></url>`).join('\n') +
  '\n</urlset>\n';
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /_*\nDisallow: /orodja/\n\nSitemap: ${base}/sitemap.xml\n`);

console.log(`\n  Domena: ${base}\n  Strani posodobljene: ${pages.length} × ${langs.length} jezik(i)\n  sitemap.xml: ${urls.length} naslovov (od tega projektov: ${B.projects.filter(p => p.published).length})\n  robots.txt: posodobljen\n`);
