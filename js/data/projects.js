/* =====================================================================
   PROJEKTI IN REFERENCE

   KAKO DODAM NOV PROJEKT (3 koraki)
   1. Kopiraj PREDLOGO spodaj in jo prilepi v seznam BTS.projects.
   2. Izpolni polja. id = kratko ime brez šumnikov in presledkov (npr. 'ograja-kamnik-2025').
   3. Fotografije shrani v mapo  slike/projekti/<id>/  (npr. slike/projekti/ograja-kamnik-2025/01.jpg)
      in jih naštej v cover in gallery.
   Projekt se prikaže na strani Projekti, na svoji podstrani (projekt.html?id=<id>),
   v galeriji, na domači strani (featured: true) in na strani ustrezne storitve.

   OBJAVA
   - published: false → projekt NI viden javnosti. Viden je samo v predogledu (?predogled).
   - published: true  → viden vsem. Objavi ŠELE, ko stranka potrdi besedilo in dovoli objavo.
   - Polja z vrednostjo null se na strani ne prikažejo (ni praznih vrstic).

   VREDNOSTI
   - type:      vrsta objekta, prikazana ob nazivu (npr. 'Novogradnja', 'Industrijska hala')
   - category:  id storitve iz services.js (ali null, če ni vezan na eno storitev): 'ograje' | 'stopnice' | 'pozarne-stopnice' |
                'drsna-vrata' | 'nadstreski' | 'konstrukcije' | 'kljucavnicarska-dela'
   - status:    'zakljuceno' | 'v-teku' | 'v-pripravi'
   - scope:     kaj je BT Inženiring dejansko naredil. Uporabi samo potrjene korake:
                'projektiranje' | 'izdelava' | 'montaza' | 'dobava' | 'servis'
   - client:    ime naročnika — SAMO če ga smemo navesti. Sicer null.
   - showClient: false → ime naročnika se ne prikaže, tudi če je vpisano.

   PREDLOGA (kopiraj):
   {
     id: 'kratko-ime-projekta',
     published: false,
     featured: false,
     title: 'Naziv projekta',
     category: 'ograje',
     location: 'Kraj',
     year: '2025',
     status: 'zakljuceno',
     client: null,
     showClient: false,
     summary: 'Kratek opis v enem stavku (kartica projekta).',
     description: ['Prvi odstavek daljšega opisa.', 'Drugi odstavek.'],
     scope: ['izdelava', 'montaza'],
     scopeText: 'Natančen opis, kaj je izvedel BT Inženiring.',
     technical: [
       { label: 'Material', value: 'Inox AISI 316' },
       { label: 'Površinska obdelava', value: 'Brušeno K240' }
     ],
     cover: 'slike/projekti/kratko-ime-projekta/01.jpg',
     gallery: [
       { src: 'slike/projekti/kratko-ime-projekta/02.jpg', alt: 'Opis fotografije' }
     ]
   }
   ===================================================================== */
window.BTS = window.BTS || {};

BTS.projects = [

  /* ---------------------------------------------------------------
     Potrjeni projekti (9. 12. 2026). Prikazani so samo kot besedilo
     (brez fotografij). Polja z null se ne prikažejo.
     TODO(stranka): za oba projekta potrdi obseg del (scope / scopeText),
     leto, kategorijo in ali smemo navesti investitorja.
     --------------------------------------------------------------- */
  {
    id: 'emonika-ljubljana',
    published: true,
    featured: true,
    title: 'Emonika',
    category: null,                 // TODO(stranka): npr. 'ograje', 'konstrukcije', 'stopnice' …
    type: 'Večnamenski kompleks',
    location: 'Ljubljana',
    year: null,                     // TODO(stranka)
    status: null,                   // 'zakljuceno' | 'v-teku' | 'v-pripravi'
    client: null,
    showClient: false,
    summary: 'Kompleks ob železniški in avtobusni postaji v Ljubljani.',
    description: [],
    scope: [],                      // TODO(stranka): 'projektiranje' | 'izdelava' | 'montaza' | 'dobava' | 'servis'
    scopeText: null,                // TODO(stranka): kaj točno je izvedel BT Inženiring
    technical: [],
    cover: null,
    gallery: []
  },
  {
    id: 'bezigrad-novogradnja',
    published: true,
    featured: true,
    title: 'Stanovanjski bloki Bežigrad',
    category: null,                 // TODO(stranka)
    type: 'Novogradnja',
    location: 'Ljubljana – Bežigrad',
    year: null,                     // TODO(stranka)
    status: null,
    client: null,
    showClient: false,
    summary: 'Novogradnja stanovanjskih blokov v Bežigradu.',
    description: [],
    scope: [],                      // TODO(stranka)
    scopeText: null,                // TODO(stranka)
    technical: [],
    cover: null,
    gallery: []
  },

  /* Dodano 10. 12. 2026 – za vse tri velja isti TODO(stranka) kot zgoraj. */
  {
    id: 'bitenc-klinika-golnik',
    published: true,
    featured: false,
    title: 'Bitenc – Klinika Golnik',
    category: null,                 // TODO(stranka)
    type: 'Zdravstveni objekt',
    location: 'Golnik',
    year: null,                     // TODO(stranka)
    status: null,
    client: null,
    showClient: false,
    summary: null,
    description: [],
    scope: [],                      // TODO(stranka)
    scopeText: null,                // TODO(stranka)
    technical: [],
    cover: null,
    gallery: []
  },
  {
    id: 'prizidek-sola-ilirska-bistrica',
    published: true,
    featured: false,
    title: 'Prizidek šole Ilirska Bistrica',
    category: null,                 // TODO(stranka)
    type: 'Prizidek',
    location: 'Ilirska Bistrica',
    year: null,                     // TODO(stranka)
    status: null,
    client: null,
    showClient: false,
    summary: null,
    description: [],
    scope: [],                      // TODO(stranka)
    scopeText: null,                // TODO(stranka)
    technical: [],
    cover: null,
    gallery: []
  },
  {
    id: 'nova-soseska-koper',
    published: true,
    featured: false,
    title: 'Nova soseska Koper',
    category: null,                 // TODO(stranka)
    type: 'Novogradnja',
    location: 'Koper',
    year: null,                     // TODO(stranka)
    status: null,
    client: null,
    showClient: false,
    summary: null,
    description: [],
    scope: [],                      // TODO(stranka)
    scopeText: null,                // TODO(stranka)
    technical: [],
    cover: null,
    gallery: []
  }

  /* Nov projekt: kopiraj PREDLOGO z vrha datoteke in jo prilepi sem (ne pozabi vejice). */
];

/* Oznake (ne spreminjaj, razen če želiš drugačno besedilo) */
BTS.projectLabels = {
  status: { 'zakljuceno': 'Zaključeno', 'v-teku': 'V teku', 'v-pripravi': 'V pripravi' },
  scope: { 'projektiranje': 'Projektiranje', 'izdelava': 'Izdelava v delavnici', 'montaza': 'Montaža na objektu', 'dobava': 'Dobava', 'servis': 'Servis in vzdrževanje' }
};
