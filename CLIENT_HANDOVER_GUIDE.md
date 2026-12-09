# BT Inženiring – navodila za urejanje strani

Navodila za posodobitev strani po sestanku, **brez poznavanja celotne kode**.
Vse besedilo, podatki in fotografije so v **petih datotekah** v mapi `js/data/`.
HTML, CSS in ostalega JavaScripta za vsebinske spremembe ni treba odpirati.

---

## 1. Kako je stran zgrajena (v eni minuti)

```
js/data/company.js    → podjetje: opis, zgodovina, ekipa, stroji, certifikati, številke, prednosti, FAQ
js/data/contact.js    → telefon, e-pošta, naslovi, delovni čas, omrežja, obrazec
js/data/services.js   → 7 storitev: vsa besedila podstrani, meniji, ploščice, obrazec
js/data/projects.js   → projekti in reference (+ predloga za nove)
js/data/locations.js  → kje podjetje dela
js/site.js            → izriše podatke v strani (ne spreminjaj)
js/form.js            → preverjanje in pošiljanje obrazca (ne spreminjaj)
```

Pravila, ki veljajo povsod:

| Vrednost v datoteki | Kaj se zgodi na strani |
|---|---|
| `null` ali `[]` | Element / razdelek se **ne prikaže** (ni praznih vrstic ali okvirjev). |
| `confirmed: false` | Besedilo je okvirno. Javno je vidno, v predogledu ima rumeno oznako »OKVIRNO«. |
| `published: false` | Projekt / storitev je skrit javnosti, viden samo v predogledu. |
| `// TODO(stranka): …` | Komentar za tebe. Na strani se nikoli ne prikaže. |

### Predogled za stranko
Dodaj `?predogled` na konec naslova katerekoli strani, npr. `index.html?predogled` ali `projekti.html?predogled`.
Prikaže osnutke projektov in modre črtkane oznake za vse manjkajoče podatke. Spodaj je temna vrstica s povezavo »Javni pogled«.
Predogled ima `noindex`, zato ga Google ne indeksira. Javna stran oznak nikoli ne prikazuje.

### Lokalni zagon
Odpri mapo v VS Code → desni klik `index.html` → **Open with Live Server**.
(Dvoklik na datoteko deluje za vse razen 3D modela v glavi domače strani – brskalniki ne naložijo modulov z `file://`. Takrat se prikaže statična slika.)

---

## 2. Po sestanku – vrstni red dela (cca. 30–60 min)

1. **contact.js** – telefon, e-pošta, naslovi, delovni čas, omrežja. Potrjenim nastavi `confirmed: true`.
2. **company.js** – `name`, `group.relation`, `history`, `team`, `machinery`, `stats`, `advantages`, `process` (brezplačen ogled / garancija / rok ponudbe), `groupClients.show`, `faq`.
3. **services.js** – odstrani ali skrij storitve, ki jih ne izvajajo (`published: false`), dopolni vrstice `technical` z `value: null`, dodaj `faq`.
4. **projects.js** – vpiši projekte, nastavi `published: true` samo za potrjene.
5. Fotografije v `slike/projekti/<id>/`.
6. Preveri `?predogled` – ne sme ostati nobena modra oznaka, ki bi jo želel zapolniti.
7. Objava (poglavje 8).

---

## 3. Posodobitev podatkov o podjetju

Odpri `js/data/company.js`. Primeri:

**Številke na domači strani** (prikaže se največ 4; prednost imajo zgornje v seznamu):
```js
stats: [
  { value: '18',  suffix: '+', label: 'let izkušenj v kovinarstvu' },
  { value: '350', suffix: '+', label: 'izvedenih projektov' },
  { value: null,  suffix: '',  label: 'zaposlenih …' },   // null = ne prikaži
  …
]
```

**Zgodovina** (razdelek na O nas se prikaže sam, ko je kaj vpisano):
```js
history: {
  founded: '2012',
  text: 'Podjetje je nastalo kot …',
  milestones: [
    { year: '2012', title: 'Ustanovitev', text: 'Prva delavnica v …' },
    { year: '2019', title: 'Certifikat EN 1090-2', text: '…' }
  ]
},
```

**Stroji:** `machinery: { items: [ { name: 'CNC plazemski razrez', spec: 'miza 3000 × 1500 mm' } ] }`

**Ekipa:** `team: { size: 12, text: '…', members: [ { name: 'Ime Priimek', role: 'Vodja proizvodnje', photo: 'slike/ekipa/ime.jpg' } ] }`

**Potek dela – obljube** (dodajo se v besedilo samo, če so vpisane):
```js
process: { …, freeSiteVisit: true, warrantyYears: 2, quoteDays: 3 }
```

**Reference skupine** (KRKA, GSK …): če jih ne smemo navesti → `groupClients: { show: false, … }`.

**Fotografiji delavnice/ekipe**: zamenjaj datoteki `slike/delavnica.jpg` in `slike/ekipa.jpg` in nastavi `stock: false`.

## 4. Posodobitev kontaktnih podatkov

`js/data/contact.js` – ena sprememba se prenese na **vse** strani (zgornja vrstica, meni, noga, kontakt, CTA, obrazec, zemljevid, podatki za Google).

```js
phone: { display: '+386 1 234 56 78', href: '+38612345678', confirmed: true },
email: { value: 'info@bt-inzeniring.si', confirmed: true },
```
Če podatka ni (npr. `email: { value: null }`), povezava izgine povsod – ne ostane prazna.

## 5. Dodajanje novega projekta

1. V `js/data/projects.js` kopiraj **PREDLOGO** iz komentarja na vrhu datoteke (ali uporabi enega od osnutkov `referenca-01` … `06`).
2. Izpolni polja:
   ```js
   {
     id: 'ograja-kamnik-2025',          // brez šumnikov in presledkov – postane del naslova strani
     published: true,                    // šele ko stranka potrdi!
     featured: true,                     // pokaži na domači strani
     title: 'Inox stopniščna ograja, večstanovanjski objekt',
     category: 'ograje',                 // id storitve iz services.js
     location: 'Kamnik',
     year: '2025',
     status: 'zakljuceno',               // 'zakljuceno' | 'v-teku' | 'v-pripravi'
     client: 'Investitor d.o.o.',
     showClient: true,                   // false = ime naročnika ostane skrito
     summary: 'En stavek za kartico projekta.',
     description: ['Prvi odstavek.', 'Drugi odstavek.'],
     scope: ['izdelava', 'montaza'],     // 'projektiranje' | 'izdelava' | 'montaza' | 'dobava' | 'servis'
     scopeText: 'Natančno, kaj je izvedel BT Inženiring.',
     technical: [ { label: 'Material', value: 'Inox AISI 316' } ],
     cover: 'slike/projekti/ograja-kamnik-2025/01.jpg',
     gallery: [ { src: 'slike/projekti/ograja-kamnik-2025/02.jpg', alt: 'Detajl pritrditve' } ]
   },
   ```
3. Projekt se samodejno pojavi na: **Projekti**, **lastni podstrani** (`projekt.html?id=ograja-kamnik-2025`), **Galeriji**, **domači strani** (če `featured: true`), **strani storitve** (iste kategorije), seznamu **krajev** na O nas/Kontakt.
4. Vrstni red projektov = vrstni red v datoteki.
5. Ko so objavljeni vsaj 3 projekti, razdelek »Tipične izvedbe« na strani Projekti izgine sam.

## 6. Dodajanje fotografij

```
slike/projekti/<id-projekta>/01.jpg   ← naslovna (cover)
slike/projekti/<id-projekta>/02.jpg   ← galerija
…
```
- 2000 px po daljši stranici, JPG ~80 %, največ ~400 KB (squoosh.app ali `npx @squoosh/cli`).
- **Vsako fotografijo je treba vpisati** v `cover` ali `gallery` – stran ne išče datotek sama (zato ni napak v konzoli).
- `alt` opis vpiši kot kratek opis vsebine (pomaga pri Googlu in dostopnosti).

### Galerija (»Prihaja kmalu«)
Galerija trenutno prikazuje velik napis »Prihaja kmalu – fotografije so v obdelavi«. Ko objaviš projekte s fotografijami,
v `galerija.html` zamenjaj celoten `<section class="soon">…</section>` z:
```html
<section class="sec"><div class="container">
  <p class="gallery-note" data-gallery-note></p>
  <div class="filter-bar" role="toolbar" aria-label="Filter galerije" data-gallery-filter></div>
  <div class="ggrid" data-filter-target="category" data-lightbox data-gallery></div>
</div></section>
```
in na `<body>` nastavi `data-page="gallery"` ter pred `</body>` dodaj `<script src="js/filters.js"></script>`. Galerija se nato izriše iz `projects.js`.

### Fotografije storitev
`slike/storitve/<id>.jpg` + `<id>-1200.jpg`, vpis v `services.js → photo`. `kind: 'own'` za lastne fotografije (odstrani oznako »Ilustracija«).

## 7. Storitve

- Besedila podstrani: `js/data/services.js` → blok storitve (hero, spec, intro, variants, benefits, applications, technical, faq, cta).
- Skrij storitev: `published: false` (izgine iz menijev, nog, ploščic, obrazca; podstran preusmeri na domačo).
- **Nova storitev:** kopiraj blok v `services.js` → kopiraj npr. `ograje.html` v `nova-storitev.html` → v njem spremeni `data-service="ograje"`, `<title>` in `<meta name="description">` → zaženi `node orodja/objava.js`.
- Predlagani, še nepotrjeni storitvi sta v `BTS.servicesPending` (montaža, izdelki iz inoksa).

## 8. Kontaktni obrazec – kaj je treba povezati pred objavo

**Trenutno (`form.active: false`):** obrazec preveri vnos in nato **odpre e-poštni program obiskovalca** s pripravljenim sporočilom. Obiskovalcu jasno piše, da mora sporočilo poslati sam. Stran nikoli ne trdi, da je bilo sporočilo poslano.

**Za pravo pošiljanje (FormSubmit, brezplačno):**
1. V `contact.js` vpiši končni naslov: `endpoint: 'https://formsubmit.co/ajax/<e-naslov>'`, `recipient: '<e-naslov>'`.
2. Nastavi `active: true`.
3. Objavi stran in pošlji eno testno povpraševanje.
4. FormSubmit pošlje na ta naslov **aktivacijsko e-pošto** – stranka mora klikniti »Activate«. Šele nato sporočila prihajajo.
5. Pošlji še eno testno sporočilo in preveri prejem (tudi mapo za neželeno pošto).
6. (Priporočeno) FormSubmit v aktivacijski pošti ponudi skrivni naslov namesto e-naslova – vpiši ga v `endpoint`, da e-naslov ni viden v kodi.

Alternativa: Formspree, Web3Forms ali lasten PHP skript na gostovanju – `endpoint` mora sprejeti JSON in vrniti status 200.

Obrazec že vsebuje: obvezna polja, preverjanje e-naslova in telefona, soglasje (GDPR) s povezavo na `zasebnost.html`, skrito polje proti botom, sporočila o napakah ob polju, predizbiro storitve iz povezave `kontakt.html?storitev=<id>`.

## 9. Objava in SEO

1. Vpiši domeno v `js/data/company.js` → `BTS.site.url = 'https://www.domena.si'`.
2. V mapi projekta zaženi:
   ```
   node orodja/objava.js
   ```
   To zapiše canonical in `og:url` v vse strani, pretvori `og:image` v polne naslove, ustvari **sitemap.xml** (vse strani + objavljeni projekti) in posodobi **robots.txt**.
3. Zaženi znova vsakič, ko objaviš nov projekt ali storitev.
4. GitHub Pages: `404.html` se uporabi samodejno.
5. Po objavi: Google Search Console → dodaj domeno → oddaj `sitemap.xml`. Google Business profil povezi s stranjo.

Kar že deluje: unikatni `<title>` in opisi, Open Graph, en `<h1>` na stran, semantični `main/nav/footer`, alt besedila, strukturirani podatki (LocalBusiness, Service, BreadcrumbList, CreativeWork – iz podatkovnih datotek), favicon, `noindex` za predogled in 404.

## 10. Jeziki (angleščina / nemščina)

Struktura je pripravljena (`BTS.site.languages`), prevodi še niso narejeni. Priporočen postopek, ko stranka potrdi:
1. Kopiraj mapo `js/data/` v `js/data/en/` in prevedi besedila.
2. Ustvari mapo `en/` s kopijami HTML strani; v vsaki zamenjaj poti do `js/data/en/*.js`, `lang="en"` in naslove.
3. V `<head>` vseh strani dodaj `<link rel="alternate" hreflang="…">`.
4. Preklopnik jezika v meniju se doda, ko je prvi prevod pripravljen (postavka `active: true`).

## 11. Česa ne spreminjaj brez razloga

- Vrstnega reda `<script>` na dnu strani (podatki → `site.js` → ostalo).
- Atributov `data-…` v HTML – nanje se veže izris.
- Mape `js/vendor/` (Three.js za 3D glavo).
- `3d/` – modeli in renderji iz Blenderja (`3d/blender/*.py` jih ponovno ustvari).
