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
      "title": "Kovinske ograje po meri | BT Inženiring",
      "description": "Kovinske ograje po meri – balkonske, stopniščne, terasne in dvoriščne. Izmera na objektu, izdelava v lastni delavnici in montaža."
    },
    "hero": {
      "image": "slike/storitve/ograje.webp",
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
    "faq": [
      {
        "q": "Kaj potrebujete za ponudbo za ograjo?",
        "a": "Dolžino ograje ali skico z merami, želeno višino, vrsto polnila (palice, lamele ali paneli), način pritrditve (na zid, ploščo ali betonske temelje) in nekaj fotografij mesta. Natančne mere nato vzamemo na ogledu."
      },
      {
        "q": "Kaj vpliva na ceno kovinske ograje?",
        "a": "Na ceno vplivajo dolžina in višina ograje, vrsta polnila, material, površinska obdelava, način pritrditve in teren (naklon, temelji). Zato ceno pripravimo po izmeri na objektu in ne kot enotno ceno na meter."
      },
      {
        "q": "Kako visoka mora biti balkonska ali stopniščna ograja?",
        "a": "Višino varovalne ograje in največji razmik med polnili določajo gradbeni predpisi in projekt objekta. Pri balkonskih in stopniščnih ograjah ju preverimo na ogledu in ograjo izdelamo tako, da ustreza zahtevam za varovalne ograje."
      },
      {
        "q": "Ali lahko ograjo uskladite z drsnimi vrati in nadstreškom?",
        "a": "Da. Polnilo, barvo in višino uskladimo, ograjo, drsna vrata in nadstrešek pa lahko izdelamo skupaj v enakem slogu."
      }
    ],
    "photosLead": "Izbor izvedenih projektov – ograje po meri.",
    "cta": {
      "title": "Načrtujete novo ograjo?",
      "text": "Pošljite približne dolžine in fotografijo mesta montaže – pripravimo predlog in ponudbo."
    },
    "photo": {
      "src": "slike/storitve/ograje.webp",
      "small": "slike/storitve/ograje-1200.webp",
      "alt": "Ograja z vodoravnimi lamelami pred sodobno hišo",
      "kind": "ai",
      "credit": "Canva AI"
    },
    "tile": {
      "image": "3d/scene/ograja_panel.webp",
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
      "title": "Samonosna drsna vrata po meri | BT Inženiring",
      "description": "Samonosna in tirna dvoriščna drsna vrata po meri – ročna ali avtomatska, usklajena z ograjo. Izdelava, montaža in popravila."
    },
    "hero": {
      "image": "slike/storitve/drsna-vrata.webp",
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
    "faq": [
      {
        "q": "Kaj so samonosna drsna vrata?",
        "a": "Samonosna drsna vrata visijo na vozičkih ob strani prehoda in se odpirajo vzdolž ograje, zato v prehodu na tleh ni tirnice. Dovoz ostane raven, sneg in listje pa ne ovirata delovanja vrat."
      },
      {
        "q": "Kakšna je razlika med samonosnimi in tirnimi drsnimi vrati?",
        "a": "Tirna vrata tečejo po tirnici, vgrajeni v tla čez celoten prehod. Samonosna vrata v prehodu nimajo tirnice, potrebujejo pa ob strani dodaten prostor za nosilni del vrat. Izbira je odvisna od širine prehoda, prostora ob ograji in terena."
      },
      {
        "q": "Ali je drsna vrata mogoče avtomatizirati?",
        "a": "Da. Vgradimo elektromotorni pogon z daljinskim upravljanjem ter varnostnimi fotocelicami in letvami, ki vrata ustavijo, če je v prehodu ovira."
      },
      {
        "q": "Kaj potrebujete za ponudbo za drsna vrata?",
        "a": "Širino in višino prehoda, prostor ob ograji na strani odpiranja, naklon dovoza, želeno polnilo ter podatek, ali želite ročna ali avtomatska vrata. Fotografije dovoza pomagajo, končne mere pa vzamemo na ogledu."
      },
      {
        "q": "Ali popravljate tudi obstoječa drsna vrata?",
        "a": "Da, popravimo in prenovimo tudi obstoječa drsna vrata."
      }
    ],
    "photosLead": "Izbor izvedenih projektov – drsna vrata po meri.",
    "cta": {
      "title": "Potrebujete drsna vrata?",
      "text": "Pošljite širino prehoda in fotografijo dovoza – predlagamo izvedbo in pripravimo ponudbo."
    },
    "photo": {
      "src": "slike/storitve/drsna-vrata.webp",
      "small": "slike/storitve/drsna-vrata-1200.webp",
      "alt": "Samonosna drsna vrata z lamelnim polnilom na industrijskem dvorišču",
      "kind": "ai",
      "credit": "Canva AI"
    },
    "tile": {
      "image": "3d/scene/drsna_vrata_zaluzija.webp",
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
      "title": "Kovinski nadstreški in nadstrešnice za avto | BT Inženiring",
      "description": "Kovinski nadstreški po meri – nadstrešnice za avto, vhodni nadstreški in pokritja dvorišč. Izmera, izdelava in montaža."
    },
    "hero": {
      "image": "slike/storitve/nadstreski.webp",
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
    "faq": [
      {
        "q": "Zakaj nadstrešek po meri namesto kompleta iz trgovine?",
        "a": "Kompleti imajo vnaprej določene mere. Nadstrešek po meri izdelamo za dejanski prostor ob objektu, z linijami, usklajenimi s fasado, ograjo in vrati, pri večjih nadstreških pa upoštevamo obtežbo snega in vetra na lokaciji."
      },
      {
        "q": "Ali za nadstrešek potrebujem gradbeno dovoljenje?",
        "a": "To je odvisno od velikosti in lokacije nadstreška ter od prostorskih aktov občine. Nekateri manjši nadstreški so lahko enostavni objekti. Pred naročilom pogoje preverite na občini ali pri projektantu."
      },
      {
        "q": "Katero kritino lahko izberem?",
        "a": "Pri jeklenih nadstreških so pogoste polikarbonatne plošče, trapezna pločevina, sendvič paneli in kaljeno steklo. Kritino izberemo skupaj z vami glede na namen, svetlobo in videz objekta."
      },
      {
        "q": "Kako se z nadstreška odvaja voda?",
        "a": "Z vgrajenim skritim ali zunanjim žlebom z odtokom, ki ga umestimo tako, da voda ne teče na vhod ali dovoz."
      }
    ],
    "photosLead": "Izbor izvedenih projektov – nadstreški po meri.",
    "cta": {
      "title": "Načrtujete nadstrešek?",
      "text": "Pošljite fotografijo mesta in približne mere – predlagamo izvedbo in pripravimo ponudbo."
    },
    "photo": {
      "src": "slike/storitve/nadstreski.webp",
      "small": "slike/storitve/nadstreski-1200.webp",
      "alt": "Jeklena nadstrešnica za avto z lesenim stropom ob sodobni hiši",
      "kind": "ai",
      "credit": "Canva AI"
    },
    "tile": {
      "image": "3d/scene/nadstresek_avto.webp",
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
      "title": "Kovinske stopnice po meri | BT Inženiring",
      "description": "Kovinske in jeklene stopnice po meri – ravne, dvoramne, zavite in spiralne, notranje in zunanje. Izmera, izdelava in montaža."
    },
    "hero": {
      "image": "slike/storitve/stopnice.webp",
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
    "faq": [
      {
        "q": "Kaj določa obliko in naklon stopnic?",
        "a": "Višina etaže, dolžina prostora in velikost odprtine v plošči. Iz teh mer določimo število, višino in globino nastopov, zato vse mere vzamemo na objektu."
      },
      {
        "q": "Kdaj so primerne spiralne stopnice?",
        "a": "Kadar je odprtina v plošči ali talna površina majhna. Spiralne stopnice zavzamejo najmanj prostora, so pa manj udobne za prenašanje večjih predmetov kot ravne ali dvoramne stopnice."
      },
      {
        "q": "Ali so kovinske stopnice primerne za zunanjo uporabo?",
        "a": "Da, z ustrezno protikorozijsko zaščito in protizdrsnimi nastopi, na primer rešetkastimi."
      },
      {
        "q": "Ali izdelate tudi ograjo za stopnice?",
        "a": "Da. Ograjo izdelamo in montiramo skupaj s stopnicami, zato se ujemata po merah in videzu."
      }
    ],
    "photosLead": "Izbor izvedenih projektov – kovinske stopnice po meri.",
    "cta": {
      "title": "Potrebujete stopnice po meri?",
      "text": "Pošljite višino etaže, tloris ali fotografijo prostora – predlagamo obliko in pripravimo ponudbo."
    },
    "photo": {
      "src": "slike/storitve/stopnice.webp",
      "small": "slike/storitve/stopnice-1200.webp",
      "alt": "Notranje stopnice s centralnim jeklenim nosilcem",
      "kind": "ai",
      "credit": "Canva AI"
    },
    "tile": {
      "image": "3d/scene/stopnice.webp",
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
      "title": "Požarne in evakuacijske stopnice | BT Inženiring",
      "description": "Jeklene požarne in evakuacijske stopnice po SIST EN 1090-2, EXC 2 – s podesti, ograjo in protizdrsnimi nastopi. Izdelava in montaža."
    },
    "hero": {
      "image": "slike/storitve/pozarne-stopnice.webp",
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
    "faq": [
      {
        "q": "Kaj pomenita SIST EN 1090-2 in EXC 2?",
        "a": "SIST EN 1090-2 je evropski standard za izvedbo jeklenih konstrukcij. Določa zahteve za izdelavo, varjenje in kontrolo. EXC 2 je razred izvedbe, ki se uporablja za večino nosilnih jeklenih konstrukcij v stavbah. Varimo po certificiranem postopku skupine BTINOX."
      },
      {
        "q": "Kdo določi mere požarnih stopnic?",
        "a": "Širine, podeste in izhode določa projekt oziroma študija požarne varnosti objekta. Stopnice izdelamo po teh zahtevah in projektni dokumentaciji."
      },
      {
        "q": "Ali pripravite statični izračun in izjavo o lastnostih?",
        "a": "Da, delavniške risbe, statični izračun in izjavo o lastnostih pripravimo po dogovoru."
      },
      {
        "q": "Kako so požarne stopnice zaščitene pred korozijo?",
        "a": "Zaščito izberemo glede na lokacijo objekta. Za stopnice, ki so stalno na prostem, je pogosta izbira vroče cinkanje, po potrebi v kombinaciji z barvanjem."
      }
    ],
    "photosLead": "Izbor izvedenih projektov – požarne stopnice in evakuacijske poti.",
    "cta": {
      "title": "Potrebujete požarne stopnice?",
      "text": "Pošljite projekt ali tloris objekta z višino etaž – pripravimo ponudbo."
    },
    "photo": {
      "src": "slike/storitve/pozarne-stopnice.webp",
      "small": "slike/storitve/pozarne-stopnice-1200.webp",
      "alt": "Zunanje požarne stopnice na proizvodni hali",
      "kind": "ai",
      "credit": "Canva AI"
    },
    "tile": {
      "image": "3d/scene/pozarne_stopnice.webp",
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
      "title": "Jeklene konstrukcije po meri | BT Inženiring",
      "description": "Jeklene konstrukcije po meri – delovne ploščadi, nosilci, mostički in fasadne podkonstrukcije. Varjenje po SIST EN 1090-2, EXC 2."
    },
    "hero": {
      "image": "slike/storitve/konstrukcije.webp",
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
    "faq": [
      {
        "q": "Kaj potrebujete za ponudbo za jekleno konstrukcijo?",
        "a": "Projekt ali skico z merami, namen konstrukcije in predvidene obremenitve, lokacijo ter zahteve za protikorozijsko zaščito. Če statičnega izračuna še ni, se o njem dogovorimo na začetku."
      },
      {
        "q": "Ali konstrukcije izdelujete po SIST EN 1090-2?",
        "a": "Da. Nosilne konstrukcije varimo po SIST EN 1090-2 v razredu izvedbe EXC 2, po certificiranem postopku skupine BTINOX."
      },
      {
        "q": "Pocinkana ali barvana jeklena konstrukcija?",
        "a": "Vroče cinkanje daje dolgotrajno zaščito na prostem in v vlažnem okolju. Barvanje omogoča izbiro barve in videza. V zahtevnih okoljih se oba načina kombinirata. Zaščito izberemo glede na okolje objekta."
      },
      {
        "q": "Ali konstrukcijo tudi montirate?",
        "a": "Da. Konstrukcijo pripeljemo na objekt in jo sestavimo z lastno ekipo."
      }
    ],
    "photosLead": "Izbor izvedenih projektov – jeklene konstrukcije po meri.",
    "cta": {
      "title": "Imate načrte za konstrukcijo?",
      "text": "Pošljite načrte ali mere – pripravimo ponudbo z rokom izdelave in montaže."
    },
    "photo": {
      "src": "slike/storitve/konstrukcije.webp",
      "small": "slike/storitve/konstrukcije-1200.webp",
      "alt": "Industrijska jeklena konstrukcija s ploščadmi in stopnicami",
      "kind": "stock",
      "credit": "Ryan Lansdown / Pexels"
    },
    "tile": {
      "image": "3d/scene/ploscad_stopnice.webp",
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
      "title": "Ključavničarska dela in kovinarstvo | BT Inženiring",
      "description": "Ključavničarska dela po meri – vhodna vrata, varnostne rešetke, nabiralniki, korita ter popravila in obnove kovinskih elementov."
    },
    "hero": {
      "image": "slike/storitve/kljucavnicarska-dela.webp",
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
    "faq": [
      {
        "q": "Katere kovinske izdelke izdelate po meri?",
        "a": "Vhodna vrata, varnostne rešetke za okna in kleti, nabiralnike, korita, hišne številke, zvončne panele in kovinsko pohištvo."
      },
      {
        "q": "Ali popravljate obstoječe kovinske elemente?",
        "a": "Da. Popravimo, ojačimo ali obnovimo obstoječe ograje, vrata in druge kovinske elemente na objektu."
      },
      {
        "q": "Kdaj izvem rok izdelave?",
        "a": "Rok izdelave zapišemo že v ponudbo."
      }
    ],
    "photosLead": "Izbor izvedenih projektov – ključavničarska dela in kovinarstvo.",
    "cta": {
      "title": "Potrebujete kos po meri?",
      "text": "Pošljite skico, fotografijo ali opis – pripravimo ponudbo z rokom izdelave."
    },
    "photo": {
      "src": "slike/storitve/kljucavnicarska-dela.webp",
      "small": "slike/storitve/kljucavnicarska-dela-1200.webp",
      "alt": "Varjenje jeklenega okvirja v delavnici",
      "kind": "stock",
      "credit": "Jafar Gidado / Pexels"
    },
    "tile": {
      "image": "3d/scene/vhodna_vrata.webp",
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
