// Geführte virtuelle Tour durch die Region Kurdistan.
// Jede Station verweist auf eine Stadt (data/cities.js) oder Kulturstätte (data/pois.js);
// Beschreibung und Quellen kommen aus dem jeweiligen Eintrag.
window.TOURS = [
  {
    id: "kurdistan",
    title: {
      de: "Geführte Tour: Kurdistan", en: "Guided tour: Kurdistan",
      kmr: "Gera rêberkirî: Kurdistan", ckb: "گەشتی ڕێنمایی: کوردستان",
      ar: "جولة إرشادية: كردستان", tr: "Rehberli tur: Kürdistan", fa: "تور راهنما: کردستان"
    },
    stops: [
      { ref: "erbil", kind: "city" },
      { ref: "citadel-erbil", kind: "poi" },
      { ref: "sulaymaniyah", kind: "city" },
      { ref: "halabja-memorial", kind: "poi" },
      { ref: "lalish", kind: "poi" },
      { ref: "shanidar", kind: "poi" },
      { ref: "duhok", kind: "city" },
      { ref: "hasankeyf", kind: "poi" },
      { ref: "diyarbakir", kind: "city" },
      { ref: "van", kind: "city" },
      { ref: "qamishli", kind: "city" },
      { ref: "kobane", kind: "city" },
      { ref: "mahabad", kind: "city" },
      { ref: "sanandaj", kind: "city" },
      { ref: "taq-e-bostan", kind: "poi" }
    ]
  }
];
