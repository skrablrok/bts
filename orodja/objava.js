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
   4. Posodobi robots.txt s potjo do sitemap.xml (in izrecno dovoli AI iskalnike).
   5. Zažene orodja/predrender.js – vsebino iz js/data zapiše v HTML.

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
    urls.push({ loc: url, pr: priority[file] || (isService ? '0.8' : '0.5'), key: file });
  }
  for (const p of B.projects.filter(p => p.published)) {
    urls.push({ loc: `${base}/${dir}projekt.html?id=${encodeURIComponent(p.id)}`, pr: '0.6', key: 'projekt.html?id=' + encodeURIComponent(p.id) });
  }
}

// jezikovne različice iste strani (hreflang) – slovenščina je privzeta (x-default)
const esc = (u) => u.replace(/&/g, '&amp;');
const byKey = {};
for (const u of urls) (byKey[u.key] = byKey[u.key] || []).push(u);
const langOf = (u) => { const m = u.loc.slice(base.length + 1).match(/^(en|bs)\//); return m ? m[1] : 'sl'; };
const alts = (u) => {
  const g = byKey[u.key] || []; if (g.length < 2) return '';
  const sl = g.find(x => langOf(x) === 'sl');
  return g.map(x => `\n    <xhtml:link rel="alternate" hreflang="${langOf(x)}" href="${esc(x.loc)}"/>`).join('') +
    (sl ? `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(sl.loc)}"/>` : '') + '\n  ';
};
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
  urls.map(u => `  <url><loc>${esc(u.loc)}</loc><lastmod>${today}</lastmod><priority>${u.pr}</priority>${alts(u)}</url>`).join('\n') +
  '\n</urlset>\n';
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml);
// robots.txt – vsi pajki smejo vse razen delovnih map; AI iskalniki so navedeni izrecno,
// da je jasno, da jih stran dovoljuje (skupina za posameznega pajka mora ponoviti pravila).
const rules = 'Allow: /\nDisallow: /_*\nDisallow: /orodja/\n';
const aiBots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot'];
fs.writeFileSync(path.join(ROOT, 'robots.txt'),
  `User-agent: *\n${rules}\n# AI iskalniki in asistenti\n` + aiBots.map(b => `User-agent: ${b}\n`).join('') + rules +
  `\nSitemap: ${base}/sitemap.xml\n`);

// llms.txt – kratek povzetek za AI asistente (https://llmstxt.org). Samo podatki, ki so že na strani.
{
  const C = B.company, K = B.contact, svc = B.services.filter(s => s.published !== false);
  const prim = (K.addresses || []).find(a => a.primary) || (K.addresses || [])[0];
  const plain = (h) => String(h || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const L = [];
  L.push(`# ${C.legalName}`, '');
  L.push(`> ${C.shortDescription}`, '');
  if (C.about && C.about.body) C.about.body.forEach(t => L.push(plain(t), ''));
  L.push('## Storitve', '');
  for (const s of svc) L.push(`- [${s.name}](${base}/${s.url}): ${plain((s.seo || {}).description || (s.hero || {}).sub)}`);
  L.push('', '## Podjetje', '');
  L.push(`- Ime: ${C.legalName}${C.name && C.name !== C.legalName ? ` (${C.name})` : ''}`);
  if (C.group) L.push(`- Skupina: ${C.group.name} – ${C.group.url}`);
  if ((C.certifications || []).some(c => c.show)) L.push(`- Certifikati skupine ${C.group ? C.group.shortName : ''}: ${C.certifications.filter(c => c.show).map(c => c.standard).join('; ')} (${plain(C.certificationsNote)})`);
  L.push(`- Jeziki strani: slovenščina, angleščina (${base}/en/), bosanščina (${base}/bs/)`);
  L.push('', '## Kontakt', '');
  if (K.phone && K.phone.display) L.push(`- Telefon: ${K.phone.display}`);
  if (K.email && K.email.value) L.push(`- E-pošta: ${K.email.value}`);
  if (prim) L.push(`- ${prim.label || 'Naslov'}: ${prim.street}, ${prim.postalCode} ${prim.city}${prim.countryName ? ', ' + prim.countryName : ''}`);
  if ((K.hours || []).length) L.push(`- Delovni čas: ${K.hours.map(h => h.label + ' ' + h.time).join(', ')}`);
  L.push(`- Povpraševanje: ${base}/kontakt.html`);
  L.push('', '## Strani', '');
  L.push(`- [Domov](${base}/)`, `- [O nas](${base}/o-nas.html)`, `- [Projekti](${base}/projekti.html)`, `- [Kontakt](${base}/kontakt.html)`);
  const pubs = B.projects.filter(p => p.published);
  if (pubs.length) {
    L.push('', '## Projekti', '');
    for (const p of pubs) L.push(`- [${p.title}](${base}/projekt.html?id=${encodeURIComponent(p.id)})${[p.type, p.location].filter(Boolean).length ? ': ' + [p.type, p.location].filter(Boolean).join(', ') : ''}`);
  }
  fs.writeFileSync(path.join(ROOT, 'llms.txt'), L.join('\n') + '\n');
}

// 5. predizris vsebine v HTML (za AI iskalnike in pajke brez JavaScripta)
const pre = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'predrender.js')], { stdio: 'inherit' });
if (pre.status !== 0) console.warn('\n  POZOR: predizris ni bil narejen (glej sporočilo zgoraj). Stran deluje, AI iskalniki pa ne vidijo celotne vsebine.\n');

console.log(`\n  Domena: ${base}\n  Strani posodobljene: ${pages.length} × ${langs.length} jezik(i)\n  sitemap.xml: ${urls.length} naslovov (od tega projektov: ${B.projects.filter(p => p.published).length})\n  robots.txt, llms.txt: posodobljena\n`);
