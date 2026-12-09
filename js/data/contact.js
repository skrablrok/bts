/* =====================================================================
   KONTAKT — vsi kontaktni podatki na enem mestu.
   Uporabljajo se v zgornji vrstici, glavi, nogi, strani Kontakt,
   obrazcu, zemljevidu in strukturiranih podatkih (Google).

   PRAVILA ZA UREJANJE
   - null  = podatek še ni znan → na strani se NE prikaže (brez praznih povezav).
   - confirmed: false = podatek je na strani, a ga mora stranka še potrditi.
     Ko ga potrdi, nastavi confirmed: true (za javnost se nič ne spremeni,
     samo iz predogleda izgine oznaka »potrdi«).
   - Predogled z oznakami manjkajočih podatkov: odpri katerokoli stran z ?predogled
   ===================================================================== */
window.BTS = window.BTS || {};

BTS.contact = {

  // TODO(stranka): Je to telefon BT Inženiringa ali BTINOX-a? (vprašalnik, sklop 1)
  phone: {
    display: '+386 30 391 432',      // kako je zapisan na strani
    href: '+38630391432',            // brez presledkov, za klic s telefona
    confirmed: false
  },

  // TODO(stranka): Ima BT Inženiring svoj e-naslov?
  email: { value: 'info@btinox.si', confirmed: false },

  // Naslovi. Prvi z primary: true je uradni sedež (uporablja se za Google in zemljevid).
  addresses: [
    {
      // Vir: poslovni register BiH (akta.ba), 9. 12. 2026 – »BTS Steel inženjering vl. Tursić Besim«, ID broj 4321238050001
      id: 'sedez',
      label: 'Sedež',
      street: 'Maršala Tita 15',
      postalCode: '72220',
      city: 'Zavidovići',
      country: 'BA',
      countryName: 'Bosna in Hercegovina',   // prikaže se ob naslovu, ker sedež ni v Sloveniji
      primary: true,
      confirmed: true
    },
    {
      id: 'proizvodnja',
      label: 'Proizvodnja',
      street: 'Šmartinska cesta 32',
      postalCode: '1000',
      city: 'Ljubljana',
      country: 'SI',
      primary: false,
      confirmed: false            // TODO(stranka): je to delavnica BT Inženiringa? smemo objaviti?
    }
  ],

  // Delovni čas. Za Google: days uporablja angleške kratice (Mo, Tu, We, Th, Fr, Sa, Su).
  hours: [
    { label: 'Pon–pet', time: '7.00–16.00', days: ['Mo', 'Tu', 'We', 'Th', 'Fr'], opens: '07:00', closes: '16:00' }
  ],
  hoursConfirmed: false,

  // Zemljevid na strani Kontakt. Prazno (null) = uporabi naslov sedeža.
  // Natančen Google Maps naslov ali »plus code« lahko vpišeš tukaj.
  mapQuery: null,

  // Družbena omrežja — null = ikona/povezava se ne prikaže.
  social: {
    linkedin: 'https://www.linkedin.com/company/btinox',   // TODO(stranka): to je LinkedIn BTINOX-a. Ima BTS svojega?
    facebook: null,
    instagram: null,
    youtube: null
  },

  // Podatki za nogo in izjavo o zasebnosti.
  registry: {
    legalName: 'BT Inženiring d.o.o.',
    registrationNumber: null,     // TODO(stranka): matična številka
    vatNumber: null               // TODO(stranka): ID za DDV
  },

  /* ---------------- KONTAKTNI OBRAZEC ----------------
     active: false → obrazec preveri vnos, NATO odpre e-poštni program obiskovalca
                     z že izpolnjenim sporočilom (nič se ne pošlje »v ozadje«).
     active: true  → sporočilo se pošlje prek ponudnika (endpoint) in obiskovalec
                     dobi potrditev. Pred tem preveri navodila v CLIENT_HANDOVER_GUIDE.md.
  */
  form: {
    active: false,
    provider: 'formsubmit',
    endpoint: 'https://formsubmit.co/ajax/info@btinox.si',   // TODO: končni e-naslov za povpraševanja
    recipient: 'info@btinox.si',
    subject: 'Povpraševanje s spletne strani BT Inženiring',
    privacyUrl: 'zasebnost.html'
  }
};
