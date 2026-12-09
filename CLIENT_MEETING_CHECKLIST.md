# BT Inženiring – kontrolni seznam za sestanek

**Datum sestanka:** ____________ **Prisotni:** ______________________________

> **Kako uporabljati:** na sestanku odpri stran z `?predogled` (npr. `index.html?predogled`).
> Vsaka modra črtkana oznaka na strani je eno od vprašanj spodaj. Kar stranka potrdi,
> obkljukaj in zapiši odgovor. Po sestanku vse vpišeš v `js/data/*.js` (glej `CLIENT_HANDOVER_GUIDE.md`).
>
> Oznaka **[PREVERITI]** = podatek je trenutno na strani in ga moramo potrditi ali odstraniti.

---

## 0. Najprej (če je časa malo)

- [ ] Ime podjetja na strani: »BT Inženiring«, »BTS« ali drugače? → ______
- [ ] Telefon in e-pošta za stran (zdaj sta BTINOX-ova) → ______
- [ ] E-naslov, na katerega pridejo povpraševanja iz obrazca → ______
- [ ] Domena in kdo je lastnik → ______
- [ ] Smemo objaviti certifikate BTINOX-a z opombo »imetnik BTINOX d.o.o.«? DA / NE
- [ ] Smemo navesti reference skupine (KRKA, GSK, Novartis …)? DA / NE / samo: ______
- [ ] Kdo zbere fotografije in do kdaj? → ______

---

## 1. Podatki o podjetju

- [ ] Polno ime podjetja: ______
- [ ] Sedež na strani je zdaj **Maršala Tita 15, 72220 Zavidovići (BiH)** – iz registra BiH za »BTS Steel inženjering vl. Tursić Besim« (ID broj 4321238050001).
  - [ ] **Katero podjetje predstavlja stran?** »BT Inženiring d.o.o.« (SLO) ali »BTS Steel inženjering« (BiH)? → ______
  - [ ] Kakšna je povezava med podjetjema in z BTINOX d.o.o.? → ______
  - [ ] Pravilno ime podjetja v nogi, izjavi o zasebnosti in podatkih za Google → ______
  - [ ] Smemo objaviti ID broj? DA / NE
- [ ] Naslov delavnice **[PREVERITI: Šmartinska cesta 32, Ljubljana]** → je to delavnica BTS? smemo objaviti? DA / NE
- [ ] Kje je dejansko delavnica – Zavidovići ali Ljubljana (Šmartinska)? → ______
- [ ] Matična številka: ______ ID za DDV: ______
- [ ] Delovni čas **[PREVERITI: pon–pet 7.00–16.00]** → ______
- [ ] Družbena omrežja (LinkedIn, Facebook, Instagram, YouTube) → ______
  - zdaj je v nogi LinkedIn BTINOX-a **[PREVERITI]**
- [ ] Logotip v vektorski obliki (.svg / .ai / .eps) – dobim ga? DA / NE

## 2. Zgodovina podjetja

- [ ] Leto ustanovitve: ______
- [ ] Kako je podjetje nastalo (2–4 stavki): ______
- [ ] Ključni mejniki (leto + kaj): ______
- [ ] Pravno razmerje z BTINOX d.o.o. (hčerinsko, sestrsko, partnersko)? **[PREVERITI: zdaj »inženirski in proizvodni partner«]** → ______
- [ ] Izkušnje ekipe (npr. »skupaj več kot X let«) – samo če jih želijo objaviti → ______

## 3. Storitve

Na strani je **7 storitev**. Za vsako: DA (izvajamo) / NE (odstrani) / DELNO (kaj?).

| Storitev | DA/NE | Najbolj izpostaviti? | Opomba |
|---|---|---|---|
| Ograje | | | |
| Drsna vrata | | | |
| Nadstreški (nova podstran) | | | |
| Stopnice | | | |
| Požarne stopnice | | | |
| Jeklene konstrukcije | | | |
| Ključavničarska dela | | | |

- [ ] Česa NE delate, pa vas pogosto sprašujejo? → ______
- [ ] Ali izdelate tudi **brez montaže** (stranka ima svojega monterja)? DA / NE
- [ ] Ali montirate tudi izdelke drugih proizvajalcev? DA / NE
- [ ] Gradbena dela (temelji, sidranje, betoniranje) – izvajate ali naročnik? ______
- [ ] Izdelki iz nerjavnega jekla – BTS ali BTINOX? Povezava na btinox.si? ______
- [ ] **Materiali in površinska obdelava** (s strani so odstranjeni, dokler jih ne potrdite):
  - [ ] Iz česa izdelujete: konstrukcijsko jeklo (S235/S355?), inox (AISI 304/316?), corten, alu? ______
  - [ ] Polnila/kritine: steklo, les, polikarbonat, pločevina? ______
  - [ ] Zaščita: vroče cinkanje, barvanje po RAL, prašno lakiranje, epoksi? Sami ali kooperant? ______
  - [ ] Ko potrdite, se vpišejo v vrstice »Materiali« / »Površinska obdelava« v `js/data/services.js` (zdaj `null` = skrito).

## 4. Kovinarske zmogljivosti

Na strani O nas je 5 okvirnih postavk. Potrdi ali popravi:

- [ ] Razrez in priprava (žaga, plazma, laser?) → ______
- [ ] Varjenje (MIG/MAG, TIG? jeklo in inox?) → ______
- [ ] Upogibanje in oblikovanje (krivilni stroj, apkant?) → ______
- [ ] Površinska obdelava – kaj naredite sami, kaj kooperanti (cinkanje, prašno barvanje)? → ______
- [ ] Lastna montažna ekipa? Koliko ekip? → ______
- [ ] Največje dimenzije / mase, ki jih zmorete izdelati in prepeljati → ______

## 5. Gradbene in montažne storitve

- [ ] Montaža po vsej Sloveniji ali samo določene regije? → ______
- [ ] Imate lastno dvigalo / avtodvigalo / viličar za montažo? → ______
- [ ] Statični izračun – naredite sami ali zunanji statik? → ______
- [ ] Katero dokumentacijo izdate ob predaji (izjava o lastnostih, CE oznaka, PZI, navodila za vzdrževanje)? → ______

## 6. Drsna vrata in ograje

- [ ] Samonosna in tirna vrata – obe izvedbi? DA / NE
- [ ] Največja širina prehoda drsnih vrat: ______ m
- [ ] Pogoni – kateri proizvajalec (Nice, Came, BFT …)? → ______
- [ ] Ali vrata vgradite skupaj z avtomatiko in jo tudi servisirate? → ______
- [ ] Ograje: kateri materiali najpogosteje (inox 304/316, jeklo, steklo, les)? → ______
- [ ] Standardne višine / razmiki ali vedno po meri? → ______
- [ ] Garancija za ograje in vrata: ______ let

## 7. Nadstreški

- [ ] Nadstrešnice za avto – DA / NE; enojne, dvojne, večje? → ______
- [ ] Vhodni nadstreški (z nateznimi drogovi) – DA / NE
- [ ] Kritine: pločevina, polikarbonat, steklo, letve? → ______
- [ ] Ali urejate tudi soglasja / gradbeno dovoljenje? → ______
- [ ] Statični izračun za sneg in veter – vedno, na zahtevo? → ______

## 8. Kovinske in požarne stopnice

- [ ] Notranje stopnice: ravne, zavite, spiralne – vse? → ______
- [ ] Nastopi: les (vrsta), steklo, rešetke, pločevina? → ______
- [ ] Požarne stopnice: vroče cinkanje vedno? → ______
- [ ] Varnostni koš / lestve – DA / NE
- [ ] **[PREVERITI]** »Statika, PZI in izjava o lastnostih po dogovoru v enem paketu« – drži? → ______

## 9. Drugi izdelki in storitve

- [ ] Varnostne rešetke, nabiralniki, korita, kovinsko pohištvo – drži? → ______
- [ ] Corten jeklo – delate? DA / NE
- [ ] Servis in popravila obstoječih elementov – DA / NE; odzivni čas: ______
- [ ] Kaj še ni na strani, pa bi moralo biti? → ______

## 10. Stroji in oprema

(Razdelek je na strani skrit, dokler ni vpisan vsaj en stroj.)

| Stroj | Proizvajalec / model | Zmogljivost (npr. miza, debelina) |
|---|---|---|
| | | |
| | | |
| | | |
| | | |

## 11. Projekti in reference – splošno

> Na strani Projekti sta zdaj samo **Emonika** in **Stanovanjski bloki Bežigrad** – kot besedilo, brez fotografij. Za oba potrebujemo potrditev obsega del (11a). Nadaljnje projekte dodajamo sproti.

- [ ] Katere naročnike smemo poimensko navesti? → ______
- [ ] Kje moramo ostati anonimni (»proizvodna hala, Dolenjska«)? → ______
- [ ] Bi kdo napisal kratko priporočilo (2–3 stavki, ime, podjetje)? → ______
- [ ] Je kateri projekt še v teku in ga smemo pokazati? → ______

## 11a. Projekta, ki sta že na strani

### Emonika
*Na strani: naziv »Emonika«, Ljubljana, »Večnamenski kompleks – Kompleks ob železniški in avtobusni postaji v Ljubljani«. Vse ostalo je skrito do potrditve.*

- [ ] Pravilen naziv projekta za stran? → ______
- [ ] **Kaj točno je naredil BT Inženiring?** (ograje, stopnice, konstrukcije …) → ______
- [ ] Projektiranje / izdelava / montaža / dobava? ☐ ☐ ☐ ☐
- [ ] Leto izvedbe: ______ Status: ☐ zaključeno ☐ v teku
- [ ] Naročnik / izvajalec, za katerega ste delali: ______ Smemo navesti? DA / NE
- [ ] Smemo projekt javno navajati kot referenco? DA / NE
- [ ] Fotografije (med gradnjo ali končne)? DA / NE – kdo jih pošlje: ______
- [ ] Količine / tehnični podatki (npr. m ograj, število stopnišč, material): ______

### Stanovanjski bloki Bežigrad
*Na strani: naziv »Stanovanjski bloki Bežigrad«, Ljubljana – Bežigrad, »Novogradnja stanovanjskih blokov v Bežigradu«. Vse ostalo je skrito do potrditve.*

- [ ] Pravilen naziv projekta za stran? → ______
- [ ] **Kaj točno je naredil BT Inženiring?** (ograje, stopnice, konstrukcije …) → ______
- [ ] Projektiranje / izdelava / montaža / dobava? ☐ ☐ ☐ ☐
- [ ] Leto izvedbe: ______ Status: ☐ zaključeno ☐ v teku
- [ ] Naročnik / izvajalec, za katerega ste delali: ______ Smemo navesti? DA / NE
- [ ] Smemo projekt javno navajati kot referenco? DA / NE
- [ ] Fotografije (med gradnjo ali končne)? DA / NE – kdo jih pošlje: ______
- [ ] Količine / tehnični podatki (npr. m ograj, število stopnišč, material): ______

## 12. Natančne lokacije projektov

Za vsak projekt: kraj (in po želji del kraja / naziv objekta). Ne potrebujemo naslova.

## 13. Opisi projektov – vprašalnik za VSAK projekt

Kopiraj ta blok za vsak projekt (za vsak nov projekt).

**Projekt št. ___ Naziv:** ______________________________

- [ ] **Kaj točno je naredil BT Inženiring?** ______
- [ ] Ali je BTS delo **projektiral, izdelal, montiral – ali vse troje?** ☐ projektiranje ☐ izdelava ☐ montaža ☐ dobava ☐ servis
- [ ] **Kje** je bil projekt izveden (kraj)? ______
- [ ] **Kdaj** je bil zaključen (leto)? ______ Status: ☐ zaključeno ☐ v teku ☐ v pripravi
- [ ] **Kdo je bil naročnik?** ______
- [ ] **Smemo projekt javno predstaviti?** DA / NE
- [ ] **Smemo navesti naročnika / investitorja ali partnerja?** DA / NE
- [ ] **Ali so na voljo fotografije?** DA / NE – kdo jih pošlje: ______
- [ ] Kategorija: ☐ ograje ☐ drsna vrata ☐ nadstreški ☐ stopnice ☐ požarne stopnice ☐ konstrukcije ☐ ključavničarska dela
- [ ] Kratek opis (1 stavek za kartico): ______
- [ ] Daljši opis (kaj je bil izziv, kaj je posebnega): ______
- [ ] Tehnični podatki (material, obdelava, mere, masa, dolžina …): ______
- [ ] Izpostavimo na domači strani? DA / NE

## 14. Fotografije projektov

- [ ] 15–30 fotografij končanih del, razvrščenih po projektih
- [ ] Za vsak projekt vsaj: 1 celota (naslovna) + 1–3 detajli
- [ ] Ležeče, izvirne datoteke (ne Viber/WhatsApp), brez orodja in avtomobilov v kadru
- [ ] Kdo ima pravice do fotografij (če jih je posnel investitor ali arhitekt)? → ______

## 15. Certifikati

- [ ] Certifikati na strani so **BTINOX d.o.o.** (EN 1090-2 EXC 2, EN ISO 3834-2, ISO 9001/14001/45001). Smemo prikazati z opombo? DA / NE
- [ ] Ali ima BT Inženiring **svoje** certifikate? Katere? → ______
- [ ] Veljavnost certifikatov (datumi) – vse veljavne? → ______
- [ ] Varilci s certifikati (EN ISO 9606-1)? Smemo omeniti? → ______

## 16. Kontaktni podatki

- [ ] Telefon za stranke: ______ (mobilni / stacionarni / oboje)
- [ ] Kontaktna oseba za povpraševanja (ime, vloga): ______
- [ ] E-pošta za stranke: ______
- [ ] E-pošta za obrazec (lahko ista): ______
- [ ] Natančna lokacija za Google Maps (vhod v delavnico?): ______
- [ ] Ima podjetje profil Google Business? Kdo ga upravlja? ______

## 17. Prednosti podjetja

- [ ] **Tri stvari, po katerih ste boljši od konkurence** – takšne, ki jih stranke same izpostavijo:
  1. ______
  2. ______
  3. ______
- [ ] Številke za stran (samo resnične, samo če jih želijo objaviti):
  - let izkušenj: ______ izvedenih projektov: ______ zaposlenih: ______
- [ ] Je ogled na lokaciji **brezplačen**? DA / NE / pod pogojem: ______
- [ ] V kolikšnem času pošljete **ponudbo**? ______ dni
- [ ] **Garancija** – koliko let in na kaj? ______
- [ ] Tipična stranka (2–3 primeri) in kaj jo najbolj skrbi (cena, rok, kakovost, papirologija): ______
- [ ] Pogosta vprašanja strank (za razdelek »Pogosta vprašanja« – pomaga tudi pri Googlu):
  1. ______
  2. ______
  3. ______
- [ ] S katerimi besedami vas iščejo na Googlu (npr. »inox ograja Ljubljana«): ______

## 18. Potrditev spletne strani

- [ ] Oblikovanje in struktura strani – potrjeno? DA / popravki: ______
- [ ] Barve, pisava, 3D vizualizacije – potrjeno? DA / popravki: ______
- [ ] Ton besedil (strokoven / bolj domač) – potrjeno? ______
- [ ] Angleška / nemška različica – potrebujete? ☐ EN ☐ DE ☐ ne zdaj
- [ ] Izjava o varstvu osebnih podatkov – pregleda pravnik stranke? DA / NE
- [ ] Splošni pogoji poslovanja – jih imate? DA / NE
- [ ] Rok za oddajo gradiva: ______ Predviden datum objave: ______
- [ ] Kdo na strani stranke da končno potrditev? ______

---

**Opombe:**

______________________________________________________________________

______________________________________________________________________
