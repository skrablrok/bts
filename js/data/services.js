/* =====================================================================
   STORITVE — vsebina vseh strani storitev, menijev, ploščic in obrazca.

   Vsaka storitev ima svojo stran (url). Stran sama ne vsebuje besedila —
   vse se izriše iz tega seznama. Vrstni red v seznamu = vrstni red v meniju.

   POLJA
   - published: false → storitev se skrije iz menijev, ploščic in obrazca
                        (stran ostane dostopna samo v predogledu).
   - confirmed: false → besedilo je OKVIRNO (napisal SKRABLWEB po javno znanih
                        podatkih). Po potrditvi stranke nastavi true.
   - technical: vrstice z value: null se NE prikažejo (vpiši, ko stranka potrdi).
   - faq: [{ q: 'Vprašanje?', a: 'Odgovor.' }] — prazno = razdelek se ne prikaže.
   - photo: fotografija za glavo strani in ploščice storitve.
            kind: 'ai'    = ilustracija, ustvarjena v Canvi (NI izdelek podjetja)
                  'stock' = brezplačna fotografija (Pexels licenca – brez obvezne navedbe)
                  'own'   = fotografija podjetja
            Ko stranka pošlje svojo fotografijo, zamenjaj datoteko in nastavi kind: 'own'.
            Brez photo se uporabi 3D vizualizacija (tile.image).
   - hero.title: <span>…</span> obarva del naslova modro.
   - Fotografije izvedenih del se na strani storitve prikažejo SAMODEJNO
     iz projects.js (projekti z isto kategorijo).

   NOVA STORITEV
   1. Kopiraj en blok spodaj, spremeni id, url in besedila.
   2. Kopiraj eno od strani storitev (npr. ograje.html), jo preimenuj v nov url
      in v njej spremeni  data-service="ograje"  ter <title>/<meta description>.
   3. Dodaj stran v sitemap.xml (ali zaženi node orodja/objava.js).
   ===================================================================== */
window.BTS = window.BTS || {};

BTS.services = [
  /* ------------------------------------------------------------
     OGRAJE
     ------------------------------------------------------------ */
  {
    "id": "ograje",
    "url": "ograje.html",
    "published": true,
    "confirmed": false,
    "name": "Ograje",
    "navName": "Ograje",
    "seo": {
      "title": "Ograje po meri | BT Inženiring – Skupina BTINOX",
      "description": "Inox in jeklene ograje po meri – balkonske, stopniščne, terasne in dvoriščne. Izmera na objektu, izdelava v lastni delavnici in montaža."
    },
    "hero": {
      "image": "slike/storitve/ograje.jpg",
      "crumb": "Ograje po meri",
      "title": "Ograje po <span>meri</span>",
      "sub": "Balkonske, stopniščne, terasne in dvoriščne ograje po meri – izmerjene na objektu, izdelane v lastni delavnici in montirane na mestu."
    },
    "spec": ["Izmera na objektu", "Lamele, paneli, palice", "Varnostne višine po predpisih", "Varjenje po SIST EN 1090-2"],
    "intro": {
      "tag": "O storitvi",
      "title": "Ograja, ki se ujame z objektom",
      "paragraphs": ["Ograja varuje, obenem pa jo obiskovalec opazi med prvimi. Zato jo narišemo za konkreten balkon, stopnišče ali dvorišče: višino, razmik polnil in način pritrditve določimo na ogledu, linije pa uskladimo s fasado in vrati.", "Material in površinsko obdelavo izberemo skupaj z vami glede na objekt in okolje."]
    },
    "model": {
      "image": "3d/ograja_panel.webp",
      "alt": "Ograjni panel – 3D model",
      "caption": "Ograjni panel",
      "dim": "L = 2 100 mm"
    },
    "variants": {
      "tag": "Vrste ograj",
      "title": "Za balkon, stopnišče in dvorišče",
      "lead": "Obliko, material in obdelavo določimo za vsak objekt posebej.",
      "items": [{"title": "Balkonske in terasne ograje", "text": "S palicami, lamelami ali paneli; višine in razmiki po predpisih za varovalne ograje."}, {"title": "Stopniščne ograje", "text": "Za notranja in zunanja stopnišča – ravne ali krivljene po stopnišču."}, {"title": "Dvoriščne in panelne ograje", "text": "Lamelne in panelne ograje za okolico hiš, parkirišča in industrijska dvorišča, usklajene z drsnimi vrati."}]
    },
    "benefits": {
      "tag": "Prednosti",
      "title": "Kako delamo ograje",
      "items": [{"title": "Izmera na objektu", "text": "Mere vzamemo sami, zato se ograja prilega stenam, ploščam in stopnicam."}, {"title": "Varnostne višine", "text": "Višine, razmike in pritrditve izvedemo po predpisih za varovalne ograje."}, {"title": "Lastna delavnica", "text": "Razrez, varjenje in brušenje opravimo v lastni delavnici."}, {"title": "Certificiran postopek", "text": "Varimo po SIST EN 1090-2, EXC 2 – po certificiranem postopku skupine BTINOX."}]
    },
    "applications": ["Balkoni in terase", "Notranja in zunanja stopnišča", "Okolica hiš in vrtovi", "Parkirišča in industrijska dvorišča"],
    "technical": [
      {
        "label": "Materiali",
        "value": null
      },
      {
        "label": "Površinska obdelava",
        "value": null
      },
      {
        "label": "Izvedbe",
        "value": "Lamelne, panelne, palične"
      },
      {
        "label": "Standard varjenja",
        "value": "SIST EN 1090-2, EXC 2 (certifikat skupine BTINOX)"
      },
      {
        "label": "Višine in razmiki",
        "value": null
      },
      {
        "label": "Garancija",
        "value": null
      }
    ],
    "faq": [],
    "photosLead": "Izbor izvedenih projektov – ograje po meri.",
    "cta": {
      "title": "Načrtujete novo ograjo?",
      "text": "Pošljite približne dolžine in fotografijo mesta montaže – pripravimo predlog in ponudbo."
    },
    "photo": {
      "src": "slike/storitve/ograje.jpg",
      "small": "slike/storitve/ograje-1200.jpg",
      "alt": "Ograja z vodoravnimi lamelami pred sodobno hišo",
      "kind": "ai",
      "credit": "Canva AI"
    },
    "tile": {
      "image": "3d/scene/ograja_panel.jpg",
      "alt": "Ograjni panel s ploskimi deskami",
      "dim": "L = 2 100 mm",
      "text": "Balkonske, stopniščne, terasne in dvoriščne ograje po meri.",
      "tags": "Lamelne · panelne · palične"
    },
    "related": [
      "drsna-vrata",
      "nadstreski",
      "stopnice"
    ]
  },
  /* ------------------------------------------------------------
     DRSNA VRATA
     ------------------------------------------------------------ */
  {
    "id": "drsna-vrata",
    "url": "drsna-vrata.html",
    "published": true,
    "confirmed": false,
    "name": "Drsna vrata",
    "navName": "Drsna vrata",
    "seo": {
      "title": "Drsna vrata | BT Inženiring – Skupina BTINOX",
      "description": "Samonosna in tirna drsna vrata po meri za hiše, poslovne objekte in industrijo – ročna ali z elektromotornim pogonom. Izdelava in montaža."
    },
    "hero": {
      "image": "slike/storitve/drsna-vrata.jpg",
      "crumb": "Drsna vrata po meri",
      "title": "Drsna vrata <span>po meri</span>",
      "sub": "Samonosna in tirna drsna vrata za dvorišča, poslovne objekte in industrijo – z ročnim ali elektromotornim pogonom."
    },
    "spec": ["Samonosna in tirna izvedba", "Polnilo usklajeno z ograjo", "Ročni ali elektromotorni pogon", "Varnostne fotocelice in letve"],
    "intro": {
      "tag": "O storitvi",
      "title": "Vrata, ki ne potrebujejo prostora za krila",
      "paragraphs": ["Drsna vrata se odprejo vzdolž ograje, zato so prava izbira, kjer za krilna vrata ni prostora ali je dovoz nagnjen. Samonosna vrata nimajo tirnice na tleh, zato jih sneg in listje ne ovirata.", "Polnilo uskladimo z ograjo – lamele, žaluzije, paneli ali rešetka. Za avtomatski pogon vgradimo motor z varnostnimi fotocelicami in letvami."]
    },
    "model": {
      "image": "3d/drsna_vrata_zaluzija.webp",
      "alt": "Samonosna drsna vrata · žaluzijsko polnilo · avtomatski pogon – 3D model",
      "caption": "Samonosna drsna vrata · žaluzijsko polnilo · avtomatski pogon",
      "dim": "L = 4 400 mm"
    },
    "variants": {
      "tag": "Vrste",
      "title": "Tipi drsnih vrat",
      "lead": "Izvedbo izberemo glede na širino prehoda, teren in pogostost odpiranja.",
      "items": [{"title": "Dvoriščna vrata za hiše", "text": "Samonosna vrata v enakem slogu kot ograja – ročna ali z daljinskim upravljanjem."}, {"title": "Industrijska vrata", "text": "Večja jeklena drsna vrata za vhode v proizvodne in skladiščne komplekse."}, {"title": "Avtomatska vrata", "text": "Elektromotorni pogon z varnostnimi fotocelicami, letvami in daljinskim upravljanjem."}]
    },
    "benefits": {
      "tag": "Prednosti",
      "title": "Kako delamo drsna vrata",
      "items": [{"title": "Usklajeno z ograjo", "text": "Polnilo, barvo in višino vrat uskladimo z ograjo, ki jo izdelamo skupaj z vrati."}, {"title": "Brez tirnice na tleh", "text": "Pri samonosni izvedbi ostane prehod raven in brez tirnice."}, {"title": "Varen pogon", "text": "Avtomatiko opremimo z varnostnimi fotocelicami in letvami."}, {"title": "Popravila in prenove", "text": "Popravimo in prenovimo tudi obstoječa drsna vrata."}]
    },
    "applications": ["Dvorišča stanovanjskih hiš", "Poslovni in trgovski objekti", "Industrijski in skladiščni kompleksi", "Parkirišča"],
    "technical": [
      {
        "label": "Izvedbe",
        "value": "Samonosna in tirna"
      },
      {
        "label": "Okvir",
        "value": null
      },
      {
        "label": "Polnila",
        "value": "Žaluzije, lamele, paneli, rešetke"
      },
      {
        "label": "Pogon",
        "value": "Ročni ali elektromotorni z varnostnimi senzorji"
      },
      {
        "label": "Površinska obdelava",
        "value": null
      },
      {
        "label": "Največja širina prehoda",
        "value": null
      },
      {
        "label": "Dobavitelj pogonov",
        "value": null
      }
    ],
    "faq": [],
    "photosLead": "Izbor izvedenih projektov – drsna vrata po meri.",
    "cta": {
      "title": "Potrebujete drsna vrata?",
      "text": "Pošljite širino prehoda in fotografijo dovoza – predlagamo izvedbo in pripravimo ponudbo."
    },
    "photo": {
      "src": "slike/storitve/drsna-vrata.jpg",
      "small": "slike/storitve/drsna-vrata-1200.jpg",
      "alt": "Samonosna drsna vrata z lamelnim polnilom na industrijskem dvorišču",
      "kind": "ai",
      "credit": "Canva AI"
    },
    "tile": {
      "image": "3d/scene/drsna_vrata_zaluzija.jpg",
      "alt": "Samonosna drsna vrata z žaluzijskim polnilom",
      "dim": "L = 4 400 mm",
      "text": "Samonosna in tirna drsna vrata za dvorišča in industrijo, ročna ali z avtomatiko.",
      "tags": "Samonosna · pogon · varnostne letve"
    },
    "related": [
      "ograje",
      "nadstreski",
      "kljucavnicarska-dela"
    ]
  },
  /* ------------------------------------------------------------
     NADSTREŠKI
     ------------------------------------------------------------ */
  {
    "id": "nadstreski",
    "url": "nadstreski.html",
    "published": true,
    "confirmed": false,
    "name": "Nadstreški",
    "navName": "Nadstreški",
    "seo": {
      "title": "Nadstreški in nadstrešnice za avto | BT Inženiring – Skupina BTINOX",
      "description": "Jekleni nadstreški po meri – nadstrešnice za avto, vhodni nadstreški in pokritja dvorišč za hiše in industrijo. Izmera, izdelava in montaža."
    },
    "hero": {
      "image": "slike/storitve/nadstreski.jpg",
      "crumb": "Nadstreški po meri",
      "title": "Nadstreški <span>po meri</span>",
      "sub": "Nadstrešnice za avto, vhodni nadstreški in pokritja dvorišč – jeklena konstrukcija po meri objekta, izdelana v lastni delavnici in montirana na mestu."
    },
    "spec": ["Nadstrešnice za enega ali več avtomobilov", "Vhodni nadstreški z nateznimi drogovi", "Kritina po izbiri", "Usklajeno z ograjo in vrati"],
    "intro": {
      "tag": "O storitvi",
      "title": "Streha, ki se ujame z objektom",
      "paragraphs": ["Nadstrešek je pogosto prvo, kar obiskovalec opazi. Zato ga narišemo za konkreten objekt – z linijami, ki se ujemajo s fasado, ograjo in vrati, in s konstrukcijo, ki je dimenzionirana za sneg in veter na lokaciji.", "Nosilno konstrukcijo izdelamo iz jeklenih profilov, kritino in površinsko obdelavo pa izberemo skupaj z vami."]
    },
    "model": {
      "image": "3d/nadstresek.webp",
      "alt": "Vhodni nadstrešek z nateznimi drogovi – 3D model",
      "caption": "Vhodni nadstrešek z nateznimi drogovi",
      "dim": null
    },
    "variants": {
      "tag": "Vrste",
      "title": "Tipi nadstreškov",
      "lead": "Velikost, kritino in barvo prilagodimo objektu in lokaciji.",
      "items": [{"title": "Nadstrešnice za avto", "text": "Samostoječe ali ob objektu, za enega ali več avtomobilov, z odvodnjavanjem."}, {"title": "Vhodni nadstreški", "text": "Konzolni nadstreški nad vhodi, pritrjeni na fasado ali z nateznimi drogovi."}, {"title": "Pokritja dvorišč in nakladalnih ramp", "text": "Večji jekleni nadstreški za industrijo, logistiko in poslovne objekte."}]
    },
    "benefits": {
      "tag": "Prednosti",
      "title": "Kako delamo nadstreške",
      "items": [{"title": "Narisano za objekt", "text": "Mere, naklon in kritino določimo na ogledu, ne iz kataloga."}, {"title": "Obtežba na lokaciji", "text": "Pri večjih nadstreških upoštevamo obtežbo snega in vetra na lokaciji."}, {"title": "Lastna delavnica", "text": "Konstrukcijo izdelamo v lastni delavnici in jo sestavimo na objektu."}, {"title": "Usklajeno z ograjo", "text": "Nadstrešek, ograjo in drsna vrata izdelamo v enakem slogu in barvi."}]
    },
    "applications": ["Stanovanjske hiše in garaže", "Vhodi v poslovne objekte", "Parkirišča podjetij", "Nakladalne rampe in dvorišča"],
    "technical": [
      {
        "label": "Nosilna konstrukcija",
        "value": "Jekleni profili"
      },
      {
        "label": "Kritina",
        "value": null
      },
      {
        "label": "Odvodnjavanje",
        "value": "Skrit ali zunanji žleb z odtokom"
      },
      {
        "label": "Standard varjenja",
        "value": "SIST EN 1090-2, EXC 2 (certifikat skupine BTINOX)"
      },
      {
        "label": "Statični izračun",
        "value": null
      },
      {
        "label": "Gradbeno dovoljenje / soglasja",
        "value": null
      }
    ],
    "faq": [],
    "photosLead": "Izbor izvedenih projektov – nadstreški po meri.",
    "cta": {
      "title": "Načrtujete nadstrešek?",
      "text": "Pošljite fotografijo mesta in približne mere – predlagamo izvedbo in pripravimo ponudbo."
    },
    "photo": {
      "src": "slike/storitve/nadstreski.jpg",
      "small": "slike/storitve/nadstreski-1200.jpg",
      "alt": "Jeklena nadstrešnica za avto z lesenim stropom ob sodobni hiši",
      "kind": "ai",
      "credit": "Canva AI"
    },
    "tile": {
      "image": "3d/scene/nadstresek_avto.jpg",
      "alt": "Nadstrešnica za avto z letvičnim stropom",
      "dim": "3 200 × 5 400 mm",
      "text": "Nadstrešnice za avto, vhodni nadstreški in pokritja dvorišč po meri objekta.",
      "tags": "Nadstrešnice · vhodi · dvorišča"
    },
    "related": [
      "drsna-vrata",
      "ograje",
      "konstrukcije"
    ]
  },
  /* ------------------------------------------------------------
     STOPNICE
     ------------------------------------------------------------ */
  {
    "id": "stopnice",
    "url": "stopnice.html",
    "published": true,
    "confirmed": false,
    "name": "Stopnice",
    "navName": "Stopnice",
    "seo": {
      "title": "Stopnice po meri | BT Inženiring – Skupina BTINOX",
      "description": "Jeklene stopnice po meri – ravne, zavite in spiralne. Izmera, izdelava in montaža."
    },
    "hero": {
      "image": "slike/storitve/stopnice.jpg",
      "crumb": "Kovinske stopnice po meri",
      "title": "Kovinske stopnice <span>po meri</span>",
      "sub": "Ravne, zavite in spiralne stopnice po meri – izdelane za vaš prostor."
    },
    "spec": ["Ravne, zavite in spiralne", "Nastopi po izbiri", "Ograja skupaj s stopnicami", "Varjenje po SIST EN 1090-2"],
    "intro": {
      "tag": "O storitvi",
      "title": "Stopnice, narisane za vaš prostor",
      "paragraphs": ["Pri stopnicah odloča vsak centimeter: višina etaže, dolžina prostora in odprtina v plošči določajo naklon in število nastopov. Zato vse mere vzamemo na objektu in stopnice narišemo, preden začnemo z izdelavo.", "Nosilno konstrukcijo izdelamo iz jekla, nastope in obdelavo izberemo skupaj z vami, ograjo pa izdelamo skupaj s stopnicami."]
    },
    "model": {
      "image": "3d/stopnice.webp",
      "alt": "Stopnice s centralnim nosilcem – 3D model",
      "caption": "Stopnice s centralnim nosilcem",
      "dim": "9 × 180 mm"
    },
    "variants": {
      "tag": "Vrste stopnic",
      "title": "Notranje, zunanje in industrijske",
      "lead": "Obliko in material prilagodimo prostoru in namenu.",
      "items": [{"title": "Ravne in dvoramne stopnice", "text": "Z bočnima nosilcema ali centralnim nosilcem, za hiše, poslovne prostore in industrijo."}, {"title": "Spiralne stopnice", "text": "Za manjše odprtine v plošči – notranje ali zunanje, z ograjo vzdolž celotne spirale."}, {"title": "Zunanje in industrijske stopnice", "text": "Jeklene stopnice za dostop do ploščadi, streh in strojev."}]
    },
    "benefits": {
      "tag": "Prednosti",
      "title": "Kako delamo stopnice",
      "items": [{"title": "Izmera na objektu", "text": "Naklon, širino in višino nastopov prilagodimo dejanskim meram prostora."}, {"title": "Izbira materialov", "text": "Materiale in obdelavo izberemo skupaj z vami."}, {"title": "Protizdrsni nastopi", "text": "Na zunanjih in industrijskih stopnicah poskrbimo za protizdrsne nastope."}, {"title": "Stopnice in ograja skupaj", "text": "Stopnice in ograjo izdelamo in montiramo skupaj."}]
    },
    "applications": ["Stanovanjske hiše in stanovanja", "Poslovni prostori in trgovine", "Dostopi na ploščadi in strehe", "Industrijski objekti"],
    "technical": [
      {
        "label": "Materiali",
        "value": null
      },
      {
        "label": "Izvedbe",
        "value": "Ravne, dvoramne, zavite in spiralne"
      },
      {
        "label": "Površinska obdelava",
        "value": null
      },
      {
        "label": "Protizdrsnost",
        "value": "Rešetkasti ali protizdrsni vložki po zahtevi"
      },
      {
        "label": "Standard varjenja",
        "value": "SIST EN 1090-2, EXC 2 (certifikat skupine BTINOX)"
      },
      {
        "label": "Največja dolžina / razpon",
        "value": null
      }
    ],
    "faq": [],
    "photosLead": "Izbor izvedenih projektov – kovinske stopnice po meri.",
    "cta": {
      "title": "Potrebujete stopnice po meri?",
      "text": "Pošljite višino etaže, tloris ali fotografijo prostora – predlagamo obliko in pripravimo ponudbo."
    },
    "photo": {
      "src": "slike/storitve/stopnice.jpg",
      "small": "slike/storitve/stopnice-1200.jpg",
      "alt": "Notranje stopnice s centralnim jeklenim nosilcem",
      "kind": "ai",
      "credit": "Canva AI"
    },
    "tile": {
      "image": "3d/scene/stopnice.jpg",
      "alt": "Stopnice s centralnim nosilcem",
      "dim": "9 × 180 mm",
      "text": "Notranje in zunanje stopnice – ravne, zavite ali spiralne, z nastopi po meri.",
      "tags": "Ravne · zavite · spiralne"
    },
    "related": [
      "ograje",
      "pozarne-stopnice",
      "konstrukcije"
    ]
  },
  /* ------------------------------------------------------------
     POŽARNE STOPNICE
     ------------------------------------------------------------ */
  {
    "id": "pozarne-stopnice",
    "url": "pozarne-stopnice.html",
    "published": true,
    "confirmed": false,
    "name": "Požarne stopnice",
    "navName": "Požarne stopnice",
    "seo": {
      "title": "Požarne stopnice | BT Inženiring – Skupina BTINOX",
      "description": "Jeklene požarne in evakuacijske stopnice po SIST EN 1090-2, EXC 2 – s protizdrsnimi nastopi in montažo na objektu."
    },
    "hero": {
      "image": "slike/storitve/pozarne-stopnice.jpg",
      "crumb": "Požarne stopnice in evakuacijske poti",
      "title": "Požarne stopnice in <span>evakuacijske poti</span>",
      "sub": "Zunanje jeklene požarne in evakuacijske stopnice s podesti in ograjo – s protizdrsnimi nastopi, montirane na objektu."
    },
    "spec": ["Varjenje po SIST EN 1090-2, EXC 2", "Dimenzije po projektu", "Protizdrsni nastopi", "Statični izračun po dogovoru"],
    "intro": {
      "tag": "O storitvi",
      "title": "Evakuacijska pot, na katero se lahko zanesete",
      "paragraphs": ["Požarne stopnice morajo ustrezati zahtevam požarne varnosti in projektni dokumentaciji objekta. Izdelamo jih po SIST EN 1090-2 v razredu izvedbe EXC 2, po certificiranem varilnem postopku skupine BTINOX.", "Protikorozijsko zaščito prilagodimo lokaciji objekta. Statični izračun in izjavo o lastnostih pripravimo po dogovoru."]
    },
    "model": {
      "image": "3d/pozarne_stopnice.webp",
      "alt": "Dvoramne požarne stopnice – 3D model",
      "caption": "Dvoramne požarne stopnice",
      "dim": "H = 3 240 mm"
    },
    "variants": {
      "tag": "Vrste",
      "title": "Tipi požarnih stopnic",
      "lead": "Izvedbo izberemo glede na objekt, število etaž in projektne zahteve.",
      "items": [{"title": "Evakuacijske stopnice", "text": "Pohodne stopnice s podesti in ograjo za evakuacijo iz večetažnih objektov."}, {"title": "Lestve z varnostnim košem", "text": "Navpične jeklene lestve za dostop na streho in do tehnične opreme."}, {"title": "Stopnice za ploščadi", "text": "Jeklene stopnice in podesti za dostop do strojev in tehničnih ploščadi v halah."}]
    },
    "benefits": {
      "tag": "Prednosti",
      "title": "Kako delamo požarne stopnice",
      "items": [{"title": "Certificiran postopek", "text": "Varjenje in izdelava po SIST EN 1090-2, EXC 2 – po certificiranem postopku skupine BTINOX."}, {"title": "Zaščita pred korozijo", "text": "Zaščito prilagodimo stopnicam, ki so stalno na prostem."}, {"title": "Dimenzije po projektu", "text": "Širine, nastope in podeste izdelamo po projektu požarne varnosti objekta."}, {"title": "Dokumentacija", "text": "Delavniške risbe, statični izračun in izjava o lastnostih – po dogovoru."}]
    },
    "applications": ["Evakuacijske poti večetažnih objektov", "Proizvodne in skladiščne hale", "Šole, hoteli in javni objekti", "Dostop na strehe in tehnične ploščadi"],
    "technical": [
      {
        "label": "Standard",
        "value": "SIST EN 1090-2, EXC 2 (certifikat skupine BTINOX)"
      },
      {
        "label": "Protikorozijska zaščita",
        "value": null
      },
      {
        "label": "Nastopi in podesti",
        "value": null
      },
      {
        "label": "Dokumentacija",
        "value": "Statični izračun in izjava o lastnostih – po dogovoru"
      },
      {
        "label": "Izvedbe",
        "value": "Ravne, dvoramne, z varnostnim košem (lestve)"
      },
      {
        "label": "Rok izdelave",
        "value": null
      }
    ],
    "faq": [],
    "photosLead": "Izbor izvedenih projektov – požarne stopnice in evakuacijske poti.",
    "cta": {
      "title": "Potrebujete požarne stopnice?",
      "text": "Pošljite projekt ali tloris objekta z višino etaž – pripravimo ponudbo."
    },
    "photo": {
      "src": "slike/storitve/pozarne-stopnice.jpg",
      "small": "slike/storitve/pozarne-stopnice-1200.jpg",
      "alt": "Zunanje požarne stopnice na proizvodni hali",
      "kind": "ai",
      "credit": "Canva AI"
    },
    "tile": {
      "image": "3d/scene/pozarne_stopnice.jpg",
      "alt": "Dvoramne požarne stopnice",
      "dim": "H = 3 240 mm",
      "text": "Zunanje evakuacijske stopnice s podesti, izdelane po zahtevah požarne varnosti.",
      "tags": "S podesti · protizdrsni nastopi · izjava o lastnostih"
    },
    "related": [
      "stopnice",
      "konstrukcije",
      "ograje"
    ]
  },
  /* ------------------------------------------------------------
     JEKLENE KONSTRUKCIJE
     ------------------------------------------------------------ */
  {
    "id": "konstrukcije",
    "url": "konstrukcije.html",
    "published": true,
    "confirmed": false,
    "name": "Jeklene konstrukcije",
    "navName": "Jeklene konstrukcije",
    "seo": {
      "title": "Jeklene konstrukcije | BT Inženiring – Skupina BTINOX",
      "description": "Jeklene konstrukcije po meri – delovne ploščadi, nosilci, mostički in fasadne podkonstrukcije za industrijo in gradbeništvo. Varjenje po SIST EN 1090-2."
    },
    "hero": {
      "image": "slike/storitve/konstrukcije.jpg",
      "crumb": "Jeklene konstrukcije po meri",
      "title": "Jeklene konstrukcije <span>po meri</span>",
      "sub": "Delovne ploščadi, nosilci, mostički in fasadne podkonstrukcije – izdelani po statičnem izračunu in varjeni po SIST EN 1090-2."
    },
    "spec": ["Izdelava po statičnem izračunu", "Varjenje po SIST EN 1090-2, EXC 2", "Ploščadi, nosilci, podkonstrukcije", "Montaža na objektu"],
    "intro": {
      "tag": "O storitvi",
      "title": "Nosilne konstrukcije za industrijo in gradnjo",
      "paragraphs": ["Izdelujemo nosilne in pomožne jeklene konstrukcije za nove in obstoječe objekte – od delovnih ploščadi in mostičkov do fasadnih podkonstrukcij in nosilcev za inštalacije.", "Nosilne konstrukcije izdelamo po statičnem izračunu in delavniških risbah ter jih varimo po SIST EN 1090-2, EXC 2."]
    },
    "model": {
      "image": "3d/ploscad_stopnice.webp",
      "alt": "Delovna ploščad s stopnicami in ograjo – 3D model",
      "caption": "Delovna ploščad s stopnicami",
      "dim": "H = 2 000 mm"
    },
    "variants": {
      "tag": "Vrste konstrukcij",
      "title": "Ploščadi, nosilci in podkonstrukcije",
      "lead": "Material, zaščito in način montaže prilagodimo objektu.",
      "items": [{"title": "Delovne in tehnične ploščadi", "text": "Jeklene ploščadi s stopnicami in ograjo za dostop do strojev, inštalacij in streh."}, {"title": "Jekleni nosilci in okvirji", "text": "Nosilci za ojačitve objektov, mostičke ter podpore strojev in inštalacij."}, {"title": "Fasadne podkonstrukcije in obloge", "text": "Jeklene podkonstrukcije, konzole in obloge."}]
    },
    "benefits": {
      "tag": "Prednosti",
      "title": "Kako delamo konstrukcije",
      "items": [{"title": "Po statičnem izračunu", "text": "Nosilne konstrukcije izdelamo po statičnem izračunu in delavniških risbah."}, {"title": "Certificirano varjenje", "text": "Varimo po SIST EN 1090-2, EXC 2 – po certificiranem postopku skupine BTINOX."}, {"title": "Zaščita pred korozijo", "text": "Protikorozijsko zaščito prilagodimo okolju objekta."}, {"title": "Montaža na objektu", "text": "Konstrukcijo pripeljemo in sestavimo na objektu z lastno ekipo."}]
    },
    "applications": ["Delovne in tehnične ploščadi", "Ojačitve obstoječih objektov", "Fasadne podkonstrukcije in obloge", "Nosilci za strojne inštalacije"],
    "technical": [
      {
        "label": "Materiali",
        "value": null
      },
      {
        "label": "Standard varjenja",
        "value": "SIST EN 1090-2, EXC 2 (certifikat skupine BTINOX)"
      },
      {
        "label": "Dokumentacija",
        "value": "Statični izračun, delavniške risbe, izjava o lastnostih – po dogovoru"
      },
      {
        "label": "Protikorozijska zaščita",
        "value": null
      },
      {
        "label": "Največja masa / razpon",
        "value": null
      },
      {
        "label": "Dvigalna oprema",
        "value": null
      }
    ],
    "faq": [],
    "photosLead": "Izbor izvedenih projektov – jeklene konstrukcije po meri.",
    "cta": {
      "title": "Imate načrte za konstrukcijo?",
      "text": "Pošljite načrte ali mere – pripravimo ponudbo z rokom izdelave in montaže."
    },
    "photo": {
      "src": "slike/storitve/konstrukcije.jpg",
      "small": "slike/storitve/konstrukcije-1200.jpg",
      "alt": "Industrijska jeklena konstrukcija s ploščadmi in stopnicami",
      "kind": "stock",
      "credit": "Ryan Lansdown / Pexels"
    },
    "tile": {
      "image": "3d/scene/ploscad_stopnice.jpg",
      "alt": "Delovna ploščad s stopnicami",
      "dim": "H = 2 000 mm",
      "text": "Ploščadi, nosilci, mostički in fasadne podkonstrukcije za nove in obstoječe objekte.",
      "tags": "Ploščadi · nosilci · podkonstrukcije"
    },
    "related": [
      "nadstreski",
      "pozarne-stopnice",
      "stopnice"
    ]
  },
  /* ------------------------------------------------------------
     KLJUČAVNIČARSKA DELA
     ------------------------------------------------------------ */
  {
    "id": "kljucavnicarska-dela",
    "url": "kljucavnicarska-dela.html",
    "published": true,
    "confirmed": false,
    "name": "Ključavničarska dela",
    "navName": "Ključavničarska dela",
    "seo": {
      "title": "Ključavničarska dela | BT Inženiring – Skupina BTINOX",
      "description": "Ključavničarska dela po meri – vhodna vrata, varnostne rešetke, nabiralniki, korita, popravila in obnove kovinskih elementov."
    },
    "hero": {
      "image": "slike/storitve/kljucavnicarska-dela.jpg",
      "crumb": "Ključavničarska dela in kovinarstvo",
      "title": "Ključavničarska dela <span>in kovinarstvo</span>",
      "sub": "Vhodna vrata, varnostne rešetke, nabiralniki, korita in drugi kovinski kosi po meri ter popravila obstoječih elementov."
    },
    "spec": ["Vhodna vrata in rešetke", "Nabiralniki in hišni elementi", "Kovinsko pohištvo po meri", "Popravila in obnove"],
    "intro": {
      "tag": "O storitvi",
      "title": "Manjši kosi, enako natančno",
      "paragraphs": ["Poleg večjih projektov izdelujemo tudi posamezne kose po meri: vhodna vrata, varnostne rešetke za okna in kleti, nabiralnike, korita, hišne številke in kovinsko pohištvo.", "Popravimo, ojačimo ali obnovimo tudi obstoječe kovinske elemente."]
    },
    "model": {
      "image": "3d/vhodna_vrata.webp",
      "alt": "Vhodna vrata · nabiralnik – 3D model",
      "caption": "Vhodna vrata · nabiralnik",
      "dim": "B = 1 100 mm"
    },
    "variants": {
      "tag": "Vrste del",
      "title": "Kaj izdelamo po meri",
      "lead": "Obliko, mere in material prilagodimo objektu.",
      "items": [{"title": "Vhodna vrata in varnostne rešetke", "text": "Vrata in rešetke za okna, vhode in kletne odprtine."}, {"title": "Nabiralniki in hišni elementi", "text": "Nabiralniki, hišne številke, korita in zvončni paneli."}, {"title": "Popravila in obnove", "text": "Popravila, ojačitve in obnove obstoječih ograj, vrat in drugih kovinskih elementov."}]
    },
    "benefits": {
      "tag": "Prednosti",
      "title": "Kako delamo",
      "items": [{"title": "Po meri", "text": "Obliko, mere in material določimo skupaj z vami."}, {"title": "Rok v ponudbi", "text": "Rok izdelave zapišemo že v ponudbo."}, {"title": "Varnostni elementi", "text": "Rešetke in zaščitne mreže za okna, vrata in odprtine."}, {"title": "Obstoječi elementi", "text": "Popravila, ojačitve in obnove kovinskih elementov na objektu."}]
    },
    "applications": ["Vhodi in dvoriščna vrata", "Okna in kletne odprtine", "Hišni elementi (nabiralniki, številke)", "Popravila obstoječih elementov"],
    "technical": [
      {
        "label": "Materiali",
        "value": null
      },
      {
        "label": "Površinska obdelava",
        "value": null
      },
      {
        "label": "Izdelki",
        "value": "Vrata, rešetke, nabiralniki, korita, kovinsko pohištvo"
      },
      {
        "label": "Servis",
        "value": "Popravila, ojačitve in obnove obstoječih elementov"
      },
      {
        "label": "Odzivni čas za servis",
        "value": null
      }
    ],
    "faq": [],
    "photosLead": "Izbor izvedenih projektov – ključavničarska dela in kovinarstvo.",
    "cta": {
      "title": "Potrebujete kos po meri?",
      "text": "Pošljite skico, fotografijo ali opis – pripravimo ponudbo z rokom izdelave."
    },
    "photo": {
      "src": "slike/storitve/kljucavnicarska-dela.jpg",
      "small": "slike/storitve/kljucavnicarska-dela-1200.jpg",
      "alt": "Varjenje jeklenega okvirja v delavnici",
      "kind": "stock",
      "credit": "Jafar Gidado / Pexels"
    },
    "tile": {
      "image": "3d/scene/vhodna_vrata.jpg",
      "alt": "Vhodna vrata s palicami in nabiralnikom",
      "dim": "B = 1 100 mm",
      "text": "Vhodna vrata, varnostne rešetke, nabiralniki, korita in drugi kosi po meri.",
      "tags": "Vrata · rešetke · nabiralniki · servis"
    },
    "related": [
      "ograje",
      "drsna-vrata",
      "konstrukcije"
    ]
  }
];

/* ---------------------------------------------------------------------
   PREDLAGANE STORITVE, KI JIH STRANKA ŠE NI POTRDILA
   Ko jih potrdi, jih premakni v seznam zgoraj in zanje ustvari stran.
   --------------------------------------------------------------------- */
BTS.servicesPending = [
  { id: 'montaza', name: 'Montaža in gradbena dela', note: 'TODO(stranka): izvaja BT Inženiring montažo tudi za izdelke drugih proizvajalcev? Gradbena dela (temelji, sidranje)?' },
  { id: 'inox-izdelki', name: 'Izdelki iz nerjavnega jekla', note: 'TODO(stranka): pokriva to BTINOX ali BT Inženiring? Povezava na btinox.si?' }
];
