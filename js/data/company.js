/* =====================================================================
   PODJETJE — predstavitev, zgodovina, ekipa, zmogljivosti, certifikati.

   PRAVILA ZA UREJANJE
   - null ali prazen seznam [] → razdelek se na javni strani NE prikaže.
     Nič ni treba brisati iz HTML — ko vpišeš podatek, se razdelek prikaže sam.
   - confirmed: false → besedilo je okvirno (napisal SKRABLWEB). Na strani je
     vidno, ker ne vsebuje dejstev, ki bi jih bilo treba dokazati. Po potrditvi
     nastavi confirmed: true.
   - Številk, letnic, certifikatov in imen NE vpisuj, dokler jih stranka ne potrdi.
   - Predogled z oznakami: odpri stran z ?predogled
   ===================================================================== */
window.BTS = window.BTS || {};

BTS.company = {

  /* ---------- IME ---------- */
  name: 'BT Inženiring',            // TODO(stranka): »BT Inženiring«, »BTS« ali drugače?
  legalName: 'BT Inženiring d.o.o.',
  logo: 'index/bts_logo.png',

  /* ---------- SKUPINA BTINOX ---------- */
  group: {
    name: 'BTINOX d.o.o.',
    shortName: 'BTINOX',
    url: 'https://btinox.si',
    logo: 'index/btinox_logo.png',
    // TODO(stranka): kakšno je pravno razmerje? (hčerinsko podjetje, sestrsko, partner)
    relation: 'inženirski in proizvodni partner podjetja BTINOX d.o.o.',
    confirmed: false
  },

  /* ---------- KRATEK OPIS (noga, Google) ---------- */
  shortDescription: 'Ključavničarska dela in jeklene konstrukcije po meri. Inženirski in proizvodni partner podjetja BTINOX d.o.o.',

  /* ---------- O PODJETJU (stran O nas + domača stran) ---------- */
  about: {
    confirmed: false,               // OKVIRNO besedilo
    lead: 'Izdelujemo jeklene elemente, ki so <em>natančno izmerjeni, čisto zvarjeni in pravilno montirani</em> – od ene ograje pred hišo do požarnih stopnic na proizvodni hali.',
    body: [
      'BT Inženiring d.o.o. je inženirski in proizvodni partner podjetja BTINOX d.o.o. Skupaj izvajamo ključavničarska dela, jeklene konstrukcije in izdelke iz nerjavnega jekla – od prve risbe do montaže na objektu.',
      'Varimo po certificiranem varilnem postopku skupine. Od ogleda in risbe do predaje objekta vas vodi ista oseba.'
    ]
  },

  /* ---------- ZGODOVINA ----------
     founded: letnica ustanovitve (npr. 2012) — null = ne prikaži.
     milestones: [{ year: '2012', title: 'Ustanovitev', text: '…' }, …]  */
  history: {
    founded: null,                  // TODO(stranka)
    text: null,                     // TODO(stranka): 2–4 stavki o nastanku in razvoju
    milestones: []                  // TODO(stranka)
  },

  /* ---------- IZKUŠNJE ---------- */
  experience: {
    text: null                      // TODO(stranka): npr. »Ekipa ima skupaj več kot … let izkušenj …«
  },

  /* ---------- EKIPA ----------
     members: [{ name: 'Ime Priimek', role: 'Vodja proizvodnje', photo: 'slike/ekipa/ime.jpg' }] */
  team: {
    size: null,                     // TODO(stranka): število zaposlenih (samo če ga želijo objaviti)
    text: null,                     // TODO(stranka)
    members: []
  },

  /* ---------- ZMOGLJIVOSTI PROIZVODNJE (okvirno) ----------
     Naštete so tehnologije iz prejšnjega besedila strani. Potrdi s stranko. */
  capabilities: {
    confirmed: false,
    items: [
      { title: 'Razrez in priprava', text: 'Razrez profilov, cevi in pločevine na mero ter priprava robov za varjenje.' },
      { title: 'Varjenje', text: 'Varjenje po certificiranem postopku skupine (SIST EN 1090-2, EN ISO 3834-2).' },
      { title: 'Upogibanje in oblikovanje', text: 'Krivljenje profilov in oblikovanje pločevine za ograje, stopnice in obloge.' },
      { title: 'Površinska obdelava', text: 'Brušenje in priprava površin za zaščito in barvanje.' },
      { title: 'Montaža na objektu', text: 'Lastna montažna ekipa – sidranje, poravnava in predaja na objektu.' }
    ]
  },

  /* ---------- STROJI IN OPREMA ----------
     items: [{ name: 'CNC plazemski razrez', spec: 'miza 3000 × 1500 mm' }, …]
     Prazen seznam = razdelek se ne prikaže. */
  machinery: {
    items: []                       // TODO(stranka): seznam ključnih strojev
  },

  /* ---------- CERTIFIKATI ----------
     holder: na koga se certifikat glasi. Certifikati spodaj so BTINOX d.o.o.
     show: false → certifikat se ne prikaže. */
  certificationsNote: 'Certifikati so izdani podjetju BTINOX d.o.o., v sklopu katerega delujemo.',
  certifications: [
    { name: 'Certifikat za varjenje', standard: 'SIST EN 1090-2:2018 · EXC 2', holder: 'BTINOX d.o.o.', image: 'index/cert1.png', show: true },
    { name: 'Varjenje – nadzor procesa', standard: 'EN ISO 3834-2:2021', holder: 'BTINOX d.o.o.', image: 'index/cert2.png', show: true },
    { name: 'Sistem vodenja kakovosti', standard: 'ISO 9001:2015', holder: 'BTINOX d.o.o.', image: 'index/cert3.png', show: true },
    { name: 'Sistem ravnanja z okoljem', standard: 'ISO 14001:2015', holder: 'BTINOX d.o.o.', image: 'index/cert4.png', show: true },
    { name: 'Varnost in zdravje pri delu', standard: 'ISO 45001:2018', holder: 'BTINOX d.o.o.', image: 'index/cert5.png', show: true }
  ],
  certificationsConfirmed: false,   // TODO(stranka): smemo prikazati certifikate BTINOX-a z opombo?

  /* ---------- ŠTEVILKE (domača stran, O nas) ----------
     Prikažejo se SAMO vnosi, kjer value ni null.
     Prejšnje številke (15+ let, 200+ projektov, 50+ strank) so bile primer — odstranjene.
     Primer vnosa: { value: '15', suffix: '+', label: 'let izkušenj v kovinarstvu' } */
  stats: [
    { value: null, suffix: '+', label: 'let izkušenj v kovinarstvu' },        // TODO(stranka)
    { value: null, suffix: '+', label: 'izvedenih projektov' },               // TODO(stranka)
    { value: null, suffix: '',  label: 'zaposlenih v proizvodnji in montaži' }, // TODO(stranka)
    // Spodnja dva izhajata iz certifikatov skupine (vidni na slikah certifikatov):
    { value: 'EXC2', suffix: '', label: 'razred izvedbe po SIST EN 1090-2 (certifikat skupine BTINOX)' },
    { value: '3', suffix: '', label: 'sistemi vodenja ISO 9001, 14001 in 45001 v skupini BTINOX' },
    { value: 'auto:services', suffix: '', label: 'področij ključavničarskih del in jeklenih konstrukcij' },
    { value: '1', suffix: '', label: 'sogovornik od ogleda do predaje objekta' }
  ],
  statsMax: 4,                      // največ toliko številk na strani (prednost imajo zgornje)

  /* ---------- VREDNOTE (okvirno) ---------- */
  values: {
    confirmed: false,
    items: [
      { title: 'Natančnost', text: 'Mere vzamemo na objektu in jih preverimo, preden gre material v razrez.' },
      { title: 'Dogovorjeni roki', text: 'Termin izvedbe zapišemo v ponudbo in ga spoštujemo.' },
      { title: 'Varnost', text: 'Nosilne in varovalne elemente izdelujemo po veljavnih standardih in predpisih.' },
      { title: 'Odgovornost', text: 'Za izdelek odgovarjamo od risbe do montaže – brez posrednikov med delavnico in objektom.' }
    ]
  },

  /* ---------- PREDNOSTI PRED KONKURENCO (okvirno) ----------
     TODO(stranka): tri stvari, ki jih stranke same izpostavijo (vprašalnik, sklop 2). */
  advantages: {
    confirmed: false,
    items: [
      { title: 'En sogovornik', text: 'Od ogleda in risbe do montaže vas vodi ista oseba.' },
      { title: 'Certificirano varjenje', text: 'Varimo po postopkih in z nadzorom, ki jih predpisujejo certifikati skupine BTINOX.' },
      { title: 'Inox in jeklo na enem mestu', text: 'Skupaj z BTINOX izvajamo dela iz nerjavnega jekla, ključavničarska dela in konstrukcije.' }
    ]
  },

  /* ---------- PODROČJA / PANOGE (okvirno) ---------- */
  sectors: {
    confirmed: false,
    items: [
      { title: 'Stanovanjska gradnja', text: 'Ograje, stopnice, vhodna in drsna vrata za hiše in večstanovanjske objekte.', list: ['Balkonske in stopniščne ograje', 'Notranje stopnice', 'Dvoriščna vrata'] },
      { title: 'Industrija', text: 'Požarne stopnice, ploščadi, industrijska vrata in konstrukcije za proizvodnjo in logistiko.', list: ['Evakuacijske stopnice', 'Delovne ploščadi', 'Zaščitne ograje'] },
      { title: 'Poslovni in javni objekti', text: 'Vhodi, nadstreški, stopnišča in ograje za pisarne, hotele, šole in javne stavbe.', list: ['Nadstreški', 'Stopnišča z ograjami', 'Vhodne rešitve'] }
    ],
    also: 'Izvajamo tudi varnostne rešetke, nabiralnike, kovinsko pohištvo ter popravila in servis obstoječih kovinskih elementov.'
  },

  /* ---------- POTEK DELA (enak na vseh straneh) ----------
     Odstranjene obljube, ki jih stranka še ni potrdila (brezplačen ogled, garancija, rok). */
  process: {
    confirmed: false,
    steps: [
      { title: 'Ogled in izmere', text: 'Pridemo na objekt in skupaj določimo mere, material in obliko.' },
      { title: 'Projekt in ponudba', text: 'Pripravimo delavniško risbo in ponudbo s terminom izvedbe.' },
      { title: 'Izdelava', text: 'Režemo, varimo in površinsko obdelamo v lastni delavnici.' },
      { title: 'Montaža in predaja', text: 'Montiramo na objektu in predamo z dokumentacijo.' }
    ],
    // TODO(stranka): je ogled brezplačen? kakšna je garancija? v kolikšnem času pošljete ponudbo?
    freeSiteVisit: null,            // true → doda »brezplačen ogled« v besedilo
    warrantyYears: null,            // npr. 2 → doda »z X-letno garancijo«
    quoteDays: null                 // npr. 3 → doda »ponudbo pošljemo v X delovnih dneh«
  },

  /* ---------- REFERENCE SKUPINE BTINOX ----------
     Imena naročnikov skupine (z btinox.si). Prikazana kot reference SKUPINE, ne BT Inženiringa.
     TODO(stranka): smemo jih navesti? Če ne → show: false */
  groupClients: {
    show: true,
    confirmed: false,
    intro: 'Skupina BTINOX dela za farmacevtska, prehranska in industrijska podjetja.',
    names: ['KRKA', 'GSK', 'Novo Nordisk', 'Lek', 'Novartis', 'Pfizer', 'Takeda', 'Lonza', 'Dana', 'Lactalis']
  },

  /* ---------- FOTOGRAFIJE PODJETJA ----------
     stock: true = fotografija iz banke slik (Unsplash/Pexels), NE prikazuje podjetja.
     Zato napis ne trdi, da gre za našo delavnico. Ko dobiš prave fotografije,
     jih shrani pod istim imenom (ali spremeni src) in nastavi stock: false. */
  photos: {
    workshop: { src: 'slike/delavnica.webp', alt: 'Varjenje jeklene konstrukcije', caption: 'Varjenje in obdelava kovin', stock: true },     // TODO: prava fotografija delavnice 2400 × 1000
    team:     { src: 'slike/ekipa.webp', alt: 'Rezanje jekla s kotno brusilko', caption: 'Natančna obdelava jekla', stock: true }              // TODO: fotografija ekipe pri delu 2400 × 1000
  },

  /* ---------- PRIPOROČILA STRANK ----------
     [{ quote: '…', name: 'Ime Priimek', company: 'Podjetje d.o.o.' }] — prazno = ni prikazano. */
  testimonials: [],

  /* ---------- POGOSTA VPRAŠANJA (splošna) ----------
     [{ q: 'Ali izdelate tudi brez montaže?', a: '…' }] — prazno = ni prikazano. */
  faq: [
    { q: 'Kaj izdeluje BT Inženiring?', a: 'Ograje, drsna vrata, nadstreške, stopnice, požarne stopnice, jeklene konstrukcije in ključavničarske izdelke po meri – od ogleda in izmere do izdelave v delavnici in montaže na objektu.' },
    { q: 'Kakšna je povezava med BT Inženiring in BTINOX?', a: 'BT Inženiring d.o.o. je inženirski in proizvodni partner podjetja BTINOX d.o.o. Varimo po certificiranem postopku skupine po SIST EN 1090-2, EXC 2.' },
    { q: 'Kako poteka naročilo?', a: 'Najprej si objekt ogledamo in vzamemo mere. Nato pripravimo delavniško risbo in ponudbo s terminom izvedbe. Izdelek izdelamo v lastni delavnici, ga montiramo na objektu in predamo z dokumentacijo.' }
  ]
};

/* =====================================================================
   NASTAVITVE STRANI
   ===================================================================== */
BTS.site = {
  // TODO: končna domena, npr. 'https://www.bt-inzeniring.si' (brez / na koncu).
  // Ko je vpisana, zaženi:  node orodja/objava.js  (posodobi canonical, OG, sitemap).
  url: 'https://www.btinzeniring.si',
  language: 'sl',
  // Pripravljeno za prevode — glej CLIENT_HANDOVER_GUIDE.md, razdelek »Jeziki«.
  languages: [{ code: 'sl', label: 'SL', active: true }, { code: 'en', label: 'EN', active: false }, { code: 'de', label: 'DE', active: false }],
  author: 'SKRABLWEB',
  authorUrl: 'https://skrablweb.si',
  year: 2026
};
