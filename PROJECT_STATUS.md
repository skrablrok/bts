# BT Inženiring – stanje projekta, manjkajoči podatki in tehnični pregled

Stanje: **9. 12. 2026**, pred sestankom s stranko. Pripravil SKRABLWEB.

---

## 1. Povzetek

Stran je oblikovno in funkcionalno dokončana. Vsa vsebina, ki je odvisna od stranke, je v `js/data/*.js`.
Kar ni potrjeno, je na javni strani **skrito** (ni praznih razdelkov, lorem ipsum ali »TODO«);
v načinu `?predogled` je vsak manjkajoč podatek označen z modro črtkano oznako.

**Kaj je bilo narejeno**
- Centraliziran vsebinski sistem (5 podatkovnih datotek) + izrisovalnik `js/site.js`.
- Vseh 7 podstrani storitev izrisanih iz `services.js`; nova podstran **Nadstreški** (nadstrešnice za avto, vhodni nadstreški).
- Na vsaki storitvi nova razdelka **Uporaba** in **Tehnični podatki** (vrstice brez potrjene vrednosti so skrite).
- Portfelj: stran Projekti je **seznam samo z besedilom** (Emonika, Stanovanjski bloki Bežigrad); vrstica postane povezava na podstran, ko projekt dobi opis ali fotografije. Pripravljena tudi **predloga podstrani projekta** (`projekt.html?id=…`) s podatki, obsegom del, tehničnimi podatki, galerijo z lightboxom in povezavo na naslednji projekt; 6 osnutkov za vpis na sestanku.
- O nas: zgodovina s časovnico, zmogljivosti proizvodnje, stroji, prednosti, vrednote, ekipa, skupina BTINOX, certifikati (z imetnikom), potek dela, lokacije, priporočila, reference skupine.
- Kontakt: obrazec s preverjanjem, soglasjem GDPR, zaščito pred boti in poštenim nadomestnim pošiljanjem; lokacije; FAQ (pripravljeno); zemljevid iz podatkov.
- Nove strani: `zasebnost.html` (osnutek izjave), `404.html`.
- SEO: unikatni naslovi in opisi, Open Graph, favicon, strukturirani podatki iz podatkov, `robots.txt`, orodje `orodja/objava.js` za canonical in `sitemap.xml`.
- Dostopnost: povezava »Preskoči na vsebino«, `aria-expanded` na meniju, zapiranje menija z Esc, napake obrazca ob poljih z `aria-invalid`, fokus na prvo napačno polje, `prefers-reduced-motion`.
- Odstranjeno sondiranje fotografij po imenih (povzročalo je napake 404 v konzoli).

---

## 2. Manjkajoči podatki (potrebujemo od stranke)

| # | Podatek | Kje se vpiše | Kaj se zgodi do takrat |
|---|---|---|---|
| 1 | Obseg del, leto in naročnik za **Emonika** in **Stanovanjski bloki Bežigrad**; nadaljnji projekti | `projects.js` | Na strani Projekti sta oba projekta kot besedilo (naziv, vrsta, kraj, kratek opis) |
| 2 | Fotografije projektov (15–30) | `slike/projekti/<id>/` | Razdelek »Izvedeno« skrit; stran Galerija prikazuje »Prihaja kmalu« |
| 3 | Lastna fotografija delavnice in ekipe | `slike/delavnica.jpg`, `slike/ekipa.jpg` | Prikazani fotografiji iz banke slik (nevtralen napis) |
| 4 | Telefon in e-pošta BT Inženiringa (zdaj BTINOX-ova) | `contact.js` | Prikazana obstoječa |
| 5 | E-naslov za povpraševanja + aktivacija FormSubmit | `contact.js → form` | Obrazec odpre e-poštni program obiskovalca |
| 6 | Potrditev naslovov sedeža in delavnice | `contact.js` | Prikazana obstoječa |
| 7 | Matična in davčna številka | `contact.js → registry` | Skrito |
| 8 | Leto ustanovitve, zgodovina, mejniki | `company.js → history` | Razdelek Zgodovina skrit |
| 9 | Število zaposlenih, opis ekipe, člani | `company.js → team` | Razdelek Ekipa skrit |
| 10 | Seznam strojev | `company.js → machinery` | Razdelek Stroji skrit |
| 11 | Številke (leta izkušenj, projekti, zaposleni) | `company.js → stats` | Prikazane samo preverljive (EXC2, 3 ISO, 7 storitev, 1 sogovornik) |
| 12 | Brezplačen ogled? Garancija? Rok za ponudbo? | `company.js → process` | Obljube niso navedene |
| 13 | Tri resnične prednosti pred konkurenco | `company.js → advantages` | Okvirno besedilo |
| 14 | Pokritost (Slovenija / regije / tujina) | `locations.js` | Prikazana samo sedež in delavnica |
| 15 | Pogosta vprašanja strank | `company.js → faq`, `services.js → faq` | Razdelek skrit |
| 16 | Tehnični podatki po storitvah (največje mere, pogoni, statika, soglasja, garancija) | `services.js → technical` | Vrstice z `null` skrite |
| 17 | Priporočila strank | `company.js → testimonials` | Razdelek skrit |
| 18 | Domena | `company.js → site.url` | Ni canonical / sitemap (zaženi `orodja/objava.js`) |
| 19 | Logotip v vektorski obliki | `index/` | Uporabljen obstoječi PNG |
| 20 | Pregled izjave o zasebnosti (pravnik) | `zasebnost.html` | Objavljen splošen osnutek |
| 21 | Potrditev / prevod EN, DE | — | Samo slovenščina |

Podroben vprašalnik: **`CLIENT_MEETING_CHECKLIST.md`**.

---

## 3. Nepreverjene predpostavke (na strani vidne, a NE potrjene)

Vse so v podatkih označene s `confirmed: false` in v predogledu z oznako »OKVIRNO«.

1. **Razmerje z BTINOX** – »inženirski in proizvodni partner podjetja BTINOX d.o.o.« (iz prejšnje strani).
2. **Certifikati** (EN 1090-2 EXC 2, EN ISO 3834-2, ISO 9001/14001/45001) so izdani **BTINOX d.o.o.**; na strani je to jasno navedeno (»Imetnik: BTINOX d.o.o.«). Ali jih sme BTS prikazovati, mora potrditi stranka.
3. **Reference skupine** (KRKA, GSK, Novo Nordisk, Lek, Novartis, Pfizer, Takeda, Lonza, Dana, Lactalis) – navedene kot reference **skupine BTINOX**, ne BTS. Izklop: `groupClients.show = false`.
4. **Nabor 7 storitev** in besedila storitev – iz prejšnje strani in javno znanih podatkov skupine; nova podstran Nadstreški je napisana na novo.
5. **Tehnični podatki storitev** (materiali, obdelave, izvedbe) – izpeljani iz prejšnjega besedila strani, ne od stranke.
6. **Zmogljivosti proizvodnje** (razrez, varjenje, upogibanje, površinska obdelava, montaža) – iz prejšnjega opisa delavnice.
7. **»Lastna delavnica«, »lastna montažna ekipa«** – iz prejšnje strani.
8. **Kontaktni podatki** (telefon in e-pošta sta BTINOX-ova) in delovni čas. **Sedež** je na željo SKRABLWEB (9. 12. 2026) zamenjan z naslovom iz registra BiH: Maršala Tita 15, 72220 Zavidovići – pravna oseba v registru je »BTS Steel inženjering vl. Tursić Besim«, na strani pa je ime »BT Inženiring d.o.o.«. **Neskladje imena in naslova je treba razrešiti pred objavo** (noga, izjava o zasebnosti, podatki za Google).
9. **LinkedIn** v nogi je profil BTINOX-a.
10. **Potek dela** v 4 korakih.
11. **Vrednote** (natančnost, roki, varnost, partnerstvo) in **prednosti** (en sogovornik, certificirano varjenje skupine, inox in jeklo pod eno streho).
12. **Področja** (stanovanjska gradnja, industrija, poslovni in javni objekti).
13. **3D vizualizacije** prikazujejo tipične izvedbe in so povsod označene »Vizualizacija«.
14. **Fotografije storitev** (`slike/storitve/`, 9. 12. 2026): ograje, drsna vrata, nadstreški, stopnice in požarne stopnice so **ilustracije, ustvarjene v Canvi (AI)**; jeklene konstrukcije in ključavničarska dela sta **brezplačni fotografiji s Pexels** (Ryan Lansdown, Jafar Gidado; licenca Pexels – komercialna raba dovoljena, navedba ni obvezna). Nobena ne prikazuje dela podjetja; na strani so označene »Ilustracija« / »Ilustrativna fotografija«. V `services.js → photo.kind`. Zamenjaj z lastnimi, ko bodo na voljo. Razdelek »Kakovost« na domači strani: `slike/kakovost-varjenje.jpg` (Pexels, ubozdogan) namesto 3D renderja stopnic.
15. **Fotografije v glavah podstrani** (`slike/foto/hero-*.jpg`) in pasova delavnica/ekipa so iz bank slik (Unsplash/Pexels, licenca dovoljuje komercialno rabo). Ne prikazujejo podjetja in jih napisi ne predstavljajo kot lastne.

### Odstranjeno, ker ni bilo resnično ali preverljivo
- Vseh 6 izmišljenih projektov (Fužine 32 balkonov, Kranj, Maribor, BTC 40 mest, Celje, Litija).
- Številke »15+ let«, »200+ projektov«, »50+ strank«, »5 certifikatov« kot dosežek BTS.
- Obljube »ponudba v 48 urah«, »2–5 delovnih dni«, »brezplačen ogled / svetovanje«, »certifikat na voljo / zagotovljen«, »predaja z garancijo«, »montaža po vsej Sloveniji«, »vsaka konstrukcija s statičnim izračunom«.
- Nasprotje glede lokacije delavnice (»v Litiji« proti »Proizvodnja: Šmartinska, Ljubljana«) – besedilo zdaj pravi »v lastni delavnici«.
- Stari strukturirani podatki z nepreverjenimi trditvami, ročno vpisani v `index.html` (zdaj se ustvarijo iz podatkov).

---

## 4. Tehnični pregled

### Testiranje (Playwright, Chromium)
| Preverjanje | Rezultat |
|---|---|
| Strani × širine (375, 768, 1280, 1440 px) – 15 strani | **0 vodoravnega prelivanja**, 0 napak v konzoli, 0 `pageerror` |
| Interne povezave in sidra (vse strani + predogled) | 46 različnih, **0 pokvarjenih** |
| En `<h1>` na stran | ✓ vse strani |
| Slike brez `alt` | 0 |
| Javno vidno »TODO«, »null«, »undefined«, »lorem« | 0 |
| Obrazec: prazna oddaja, napačen e-naslov, telefon, prekratko sporočilo, soglasje | ✓ sporočila ob poljih, fokus na prvo napako |
| Obrazec `active: false` | ✓ odpre `mailto:` z izpolnjenim sporočilom, iskreno obvestilo |
| Obrazec `active: true` (simuliran strežnik) | ✓ JSON POST, potrditev, ponastavitev; skrito polje ni poslano |
| Predizbira storitve `kontakt.html?storitev=nadstreski` | ✓ |
| Mobilni meni: odpri, podmeni (7 storitev), Esc zapre, `aria-expanded` | ✓ |
| Filtri (Projekti, Galerija) in lightbox (puščice, Esc) | ✓ |
| Simulacija objavljenega projekta s fotografijami | ✓ prikaz na Projekti, podstrani, domači, storitvi, galeriji |
| `prefers-reduced-motion` | ✓ vsi scroll učinki izklopljeni (`fx-off`) |

### Velikost strani (prvi prenos, namizje)
| Stran | Skupaj | Opomba |
|---|---|---|
| Domača | ~3,6 MB | od tega ~2,4 MB 3D glava (Three.js 690 KB + model + HDR); na mobilnem se naloži statična slika |
| Storitev | ~0,8 MB | |
| O nas | ~1,4 MB | dve fotografiji ~400 KB |
| Projekti | ~1,5 MB | |
| Galerija | ~2,0 MB | lazy loading, slike se nalagajo ob drsenju |
| Kontakt | ~0,8 MB | |

Pisave: 2 spremenljivi WOFF2 (~176 KB), `font-display: swap`, prednalaganje.

### Arhitektura
- Statična stran brez ogrodja in brez koraka gradnje (deluje na GitHub Pages / kateremkoli gostovanju).
- Podatki se naložijo kot navadni skripti (deluje tudi z `file://`, razen 3D modula v glavi).
- `site.js` (~30 KB) izriše vsebino pred `animations.js` / `scrollfx.js`, zato animacije delujejo tudi na izrisanih elementih.

### Znane omejitve / priporočila
1. **Vsebina se izriše z JavaScriptom.** Google jo indeksira (izvaja JS), drugi iskalniki morda manj. Statične meta oznake in `<h1>` storitev so v HTML; za največjo varnost se lahko kasneje doda korak predizrisa.
2. **Podstrani projektov** uporabljajo `?id=`. Za lepše naslove (`/projekti/ograja-kamnik/`) bi potrebovali korak gradnje.
3. **Obrazec** do aktivacije ponudnika ne pošilja v ozadju (glej `CLIENT_HANDOVER_GUIDE.md`, pogl. 8).
4. **Zemljevid Google Maps** naloži piškotke Googla; če stranka želi strogo skladnost, ga zamenjamo s statično sliko + povezavo.
5. **3D glava** je najtežji del strani; deluje že zdaj z zakasnitvijo in statično sliko na mobilnem. Možna nadaljnja optimizacija: Draco stiskanje modelov.
6. **Fotografije iz bank slik** v glavah podstrani zamenjati z lastnimi, ko bodo na voljo.

### Neuporabljene datoteke (stran jih ne uporablja – lahko jih izbrišeš)
- `inzeniring.css`, `inzeniring.js`, `projekti.js` (koren)
- `js/carousel.js`, `js/projekti.js`, `js/slots.js`, `css/projekti.css`
- v `index/`: `slika_za_naslov.png`, `gospodarske_panoge.png`, `storitve.png`, `storitve_o_nas.jpg`, `o_nas_btinox.jpeg`, `farmacija.jpg`, `biofarmacija.jpg`, `prehrambena_industrija.jpg` (`bts_logo.png`, `btinox_logo.png` in `cert1–5.png` so v uporabi!)
- `logo/` (logotipi naročnikov – niso uporabljeni), `slike2/` (izvirniki fotografij iz bank slik)
- prazna mapa `_arhiv_neuporabljeno/`

Pred objavo na GitHub Pages jih izbriši ali dodaj v `.gitignore`; skupaj z mapami `_backup_*` in `_verzija_2_katalog` jih `robots.txt` že izključuje (`Disallow: /_*`).

Varnostna kopija stanja pred to predelavo: `_backup_pred_finalizacijo_2026-12-09/`.
