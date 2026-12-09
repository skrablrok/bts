/* SAMODEJNO USTVARJENO z orodja/prevodi/prevedi.js (en) – NE UREJAJ.
   Uredi js/data/contact.js (slovenski izvirnik) in prevode v orodja/prevodi/en.json, nato znova zaženi skript. */
window.BTS = window.BTS || {};

BTS.contact = {
  "phone": {
    "display": "+386 30 391 432",
    "href": "+38630391432",
    "confirmed": false
  },
  "email": {
    "value": "info@btinox.si",
    "confirmed": false
  },
  "addresses": [
    {
      "id": "sedez",
      "label": "Registered office",
      "street": "Maršala Tita 15",
      "postalCode": "72220",
      "city": "Zavidovići",
      "country": "BA",
      "countryName": "Bosnia and Herzegovina",
      "primary": true,
      "confirmed": true
    },
    {
      "id": "proizvodnja",
      "label": "Production",
      "street": "Šmartinska cesta 32",
      "postalCode": "1000",
      "city": "Ljubljana",
      "country": "SI",
      "primary": false,
      "confirmed": false
    }
  ],
  "hours": [
    {
      "label": "Mon–Fri",
      "time": "7:00–16:00",
      "days": [
        "Mo",
        "Tu",
        "We",
        "Th",
        "Fr"
      ],
      "opens": "07:00",
      "closes": "16:00"
    }
  ],
  "hoursConfirmed": false,
  "mapQuery": null,
  "social": {
    "linkedin": "https://www.linkedin.com/company/btinox",
    "facebook": null,
    "instagram": null,
    "youtube": null
  },
  "registry": {
    "legalName": "BT Inženiring d.o.o.",
    "registrationNumber": null,
    "vatNumber": null
  },
  "form": {
    "active": false,
    "provider": "formsubmit",
    "endpoint": "https://formsubmit.co/ajax/info@btinox.si",
    "recipient": "info@btinox.si",
    "subject": "Povpraševanje s spletne strani BT Inženiring",
    "privacyUrl": "zasebnost.html"
  }
};
