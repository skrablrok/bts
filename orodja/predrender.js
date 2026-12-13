#!/usr/bin/env node
/* =====================================================================
   orodja/predrender.js — vnaprej izriše vsebino iz js/data/*.js v HTML.

   ZAKAJ
   Vsebino strani (storitve, projekti, O nas …) izriše js/site.js v brskalniku.
   Google JavaScript izvede, večina AI iskalnikov (ChatGPT, Claude, Perplexity)
   in nekateri drugi pajki pa ne – vidijo samo prazno ogrodje strani.
   Ta skript isti site.js zažene na strežniku in rezultat zapiše v .html
   datoteke. Obiskovalec vidi enako kot prej (site.js ob nalaganju vsebino
   izriše znova), iskalniki in AI pa dobijo celotno besedilo in
   strukturirane podatke (JSON-LD) že v HTML.

   ZAGON (v mapi projekta)
       npm install --prefix orodja      (samo prvič – namesti jsdom)
       node orodja/predrender.js
   Običajno ga ni treba klicati posebej: zažene ga  node orodja/objava.js .

   Vrstni red po spremembi besedil ali podatkov:
       node orodja/prevodi/prevedi.js   →   node orodja/objava.js

   Varno za večkratni zagon.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');

let JSDOM;
try { ({ JSDOM } = require('jsdom')); }
catch (e) {
  try { ({ JSDOM } = require(path.join(__dirname, 'node_modules', 'jsdom'))); }
  catch (e2) {
    console.error('\n  Manjka paket jsdom. Enkrat zaženi:\n      npm install --prefix orodja\n');
    process.exit(2);
  }
}

const SKIP = new Set(['projekt.html']);           // en predložek za vse projekte – izriše se v brskalniku
const LANG_DIRS = [''].concat(['en', 'bs'].filter(l => fs.existsSync(path.join(ROOT, l))));
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

function scriptSrcs(doc) {
  // samo skripte, ki pripravijo vsebino (brez animacij, 3D, obrazca, navigacije)
  return [...doc.querySelectorAll('script[src]')].map(s => s.getAttribute('src'))
    .filter(s => /js\/(i18n|lang\/[a-z]+|data\/(?:[a-z]+\/)?[a-z]+|site)\.js$/.test(s));
}

function render(dir, file) {
  const rel = path.join(dir, file);
  // prejšnji predizris (med <!--pre--> in <!--/pre-->) odstrani – site.js ga izriše znova
  const src = read(rel).replace(/<!--pre-->[\s\S]*?<!--\/pre-->/g, '');
  const dom = new JSDOM(src, { runScripts: 'outside-only', url: 'https://www.btinzeniring.si/' + (dir ? dir + '/' : '') + file, pretendToBeVisual: false });
  const { window } = dom, doc = window.document;

  // 1) počisti prejšnji predizris
  doc.querySelectorAll('script[type="application/ld+json"][data-ld]').forEach(s => s.remove());
  doc.querySelectorAll('[data-pre-hidden]').forEach(el => { el.hidden = false; el.classList.remove('is-hidden-empty'); el.removeAttribute('data-pre-hidden'); if (!el.getAttribute('class')) el.removeAttribute('class'); });

  // 2) beleži spremembe atributov, da jih lahko povrnemo (razen skritih razdelkov)
  const attrLog = [];
  const filled = new Set();
  const take = recs => { for (const r of recs) { if (r.type === 'attributes') attrLog.push(r); else if (r.type === 'childList') filled.add(r.target); } };
  const mo = new window.MutationObserver(take);
  mo.observe(doc.documentElement, { attributes: true, attributeOldValue: true, childList: true, subtree: true });
  const headBefore = new Set(doc.head.children);
  window.scrollTo = () => {};

  // 3) zaženi podatkovne skripte in site.js
  for (const s of scriptSrcs(doc)) {
    const p = path.join(ROOT, dir, s);
    window.eval(fs.readFileSync(p, 'utf8') + '\n//# sourceURL=' + s);
  }
  take(mo.takeRecords()); mo.disconnect();

  // izrisana vsebina: označi samo najvišje vsebnike (brez gnezdenja), <head> izpusti
  const inHead = el => el === doc.head || doc.head.contains(el);
  const tops = [...filled].filter(el => el.isConnected && !inHead(el) && el !== doc.documentElement && el !== doc.body && !el.closest('script')).filter(el => {
    for (let p = el.parentElement; p; p = p.parentElement) if (filled.has(p) && !inHead(p) && p !== doc.body && p !== doc.documentElement) return false;
    return true;
  });

  // 4) povrni atribute (classList na <html>, …); skrite prazne razdelke označi
  const hiddenNow = new Set([...doc.querySelectorAll('[hidden]')]);
  for (let i = attrLog.length - 1; i >= 0; i--) {
    const r = attrLog[i], el = r.target;
    if (r.attributeName === 'hidden' || (r.attributeName === 'class' && hiddenNow.has(el))) continue;
    if (r.oldValue === null) el.removeAttribute(r.attributeName); else el.setAttribute(r.attributeName, r.oldValue);
  }
  hiddenNow.forEach(el => { if (el.classList.contains('is-hidden-empty')) el.setAttribute('data-pre-hidden', ''); });

  // 5) JSON-LD, ki ga je dodal site.js, ostane v <head> kot statičen; ostale dodatke v <head> odstrani
  [...doc.head.children].forEach(el => {
    if (headBefore.has(el)) return;
    if (el.tagName === 'SCRIPT' && el.type === 'application/ld+json') el.setAttribute('data-ld', '');
    else el.remove();
  });
  // lepši zapis: vsak JSON-LD v svoji vrstici pred </head>
  const lds = [...doc.head.querySelectorAll('script[data-ld]')];
  lds.forEach(s => { s.remove(); });

  tops.forEach(el => { el.insertBefore(doc.createComment('pre'), el.firstChild); el.appendChild(doc.createComment('/pre')); });
  let out = dom.serialize().replace(/^<!DOCTYPE html><html([^>]*)><head>/i, '<!DOCTYPE html>\n<html$1>\n<head>');
  if (lds.length) {
    const block = lds.map(s => '    <script type="application/ld+json" data-ld>' + s.textContent.replace(/</g, '\\u003c') + '</script>').join('\n');
    out = out.replace(/(\n?\s*)<\/head>/, '\n' + block + '\n</head>');
  }
  window.close();
  fs.writeFileSync(path.join(ROOT, rel), out);
  return lds.length;
}

let n = 0, ld = 0;
for (const dir of LANG_DIRS) {
  for (const file of fs.readdirSync(path.join(ROOT, dir || '.')).filter(f => f.endsWith('.html') && !SKIP.has(f))) {
    ld += render(dir, file); n++;
  }
}
console.log(`  Predizris: ${n} strani, ${ld} blokov JSON-LD`);
