/* =====================================================================
   LOKACIJE — kje podjetje dela.

   Sedež in proizvodnja sta v contact.js (addresses).
   Kraji projektov se poberejo SAMODEJNO iz projects.js (polje location),
   zato jih tukaj ne vpisuj dvakrat.

   Prazno / null → razdelek »Kje delamo« prikaže samo sedež in proizvodnjo.
   Ne vpisuj krajev, ki jih stranka ni potrdila.
   ===================================================================== */
window.BTS = window.BTS || {};

BTS.locations = {

  // Kratek stavek o pokritosti, npr. 'Montaže izvajamo po vsej Sloveniji in na Hrvaškem.'
  // TODO(stranka): vsa Slovenija? določene regije? tujina? (vprašalnik, sklop 3)
  coverageText: null,

  // Države, kjer delajo, npr. ['Slovenija', 'Hrvaška', 'Avstrija']
  countries: [],

  // Regije, npr. ['Osrednjeslovenska', 'Gorenjska', 'Savinjska']
  regions: [],

  // Kraji (brez projektov), npr. ['Ljubljana', 'Kranj']
  cities: [],

  // Ali na strani prikazati tudi kraje iz zaključenih (javnih) projektov
  includeProjectLocations: true
};
