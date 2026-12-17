globalThis.ONBOARDING_CONFIG = {
  domains: {
    windows: "cafom.com",
    // Domaine Google proposé par défaut dans le popup
    google: "vente-unique.com",
    // Domaines Google au choix (ceux de Google Admin)
    googleChoices: [
      "amarenasolution.com",
      "amb.vente-unique.com",
      "auv.vente-unique.com",
      "caseo.ch",
      "dev.habitat.fr",
      "diamant-unique.com",
      "distri-service.eu",
      "habitat-design.com",
      "habitat.fr",
      "kauf-unique.at",
      "kauf-unique.de",
      "venta-unica.com",
      "vente-unique-delivery.eu",
      "vente-unique.at",
      "vente-unique.be",
      "vente-unique.ch",
      "vente-unique.co.uk",
      "vente-unique.com",
      "vente-unique.cz",
      "vente-unique.de",
      "vente-unique.dk",
      "vente-unique.es",
      "vente-unique.fi",
      "vente-unique.fr",
      "vente-unique.hu",
      "vente-unique.ie",
      "vente-unique.it",
      "vente-unique.lu",
      "vente-unique.nl",
      "vente-unique.no",
      "vente-unique.pl",
      "vente-unique.pt",
      "vente-unique.se",
      "vente-unique.sk"
    ]
  },
  login: {
    // Placé entre l'initiale du prénom et le nom (ex. "." donne j.dupont)
    separator: "",
    stripAccents: true,
    lowercase: true
  },
  email: {
    subject: "Arrivée {firstName} {lastName}",
    recipients: [],
    cc: ["support.it@vente-unique.com"]
  },
  body: [
    "Bonjour",
    "",
    "- Windows : {windowsLogin} // {windowsPassword}",
    "- Google : {googleLogin} // {googlePassword}"
  ].join("\n"),
  bo: {
    // Back Offices dont le formulaire de création de compte est rempli par l'extension
    urls: ["https://bo.vente-unique.com/", "https://bo.habitat.fr/"],
    // Mot de passe initial des comptes Back Office
    password: "azerty"
  },
  password: {
    // Minuscules mélangées avec 1 à 4 majuscules et 1 à 4 chiffres, ex. kM7rtXz4qp8b
    length: 12,
    maxUppercase: 4,
    maxDigits: 4,
    // Ajoute un symbole si un service l'exige
    symbols: false
  }
};