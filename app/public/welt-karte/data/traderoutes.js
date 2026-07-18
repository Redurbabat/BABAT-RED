// Historische Handels- und Karawanenrouten (illustrative, generalisierte Verläufe).
// Keine exakten Trassen – historische Routen verliefen als Korridore mit vielen Varianten.
window.TRADE_ROUTES = {
  id: "traderoutes",
  color: "#c98f4e",
  label: {
    de: "Historische Handelsrouten", en: "Historical trade routes",
    kmr: "Rêyên bazirganiyê yên dîrokî", ckb: "ڕێگا بازرگانییە مێژووییەکان",
    ar: "طرق التجارة التاريخية", tr: "Tarihî ticaret yolları", fa: "راه‌های تجاری تاریخی"
  },
  definition: {
    de: "Illustrative, stark generalisierte Verläufe historischer Handels- und Karawanenwege durch die Region (Zweig der Seidenstraßen-Korridore über Mesopotamien und den Zagros sowie die Karawanenroute Bagdad–Mosul–Diyarbakır). Historische Routen waren Korridore mit vielen Varianten, keine festen Trassen.",
    en: "Illustrative, highly generalized courses of historical trade and caravan routes through the region (a branch of the Silk Roads corridors across Mesopotamia and the Zagros, and the Baghdad–Mosul–Diyarbakır caravan route). Historical routes were corridors with many variants, not fixed alignments."
  },
  dataDate: "2026-07",
  sources: [
    "UNESCO Silk Roads Programme (Korridor-Dokumentation)",
    "Beattie, A. / Pedde, F.: Handels- und Karawanenrouten Vorderasiens (Überblicksliteratur)",
    "Verläufe illustrativ generalisiert; Genauigkeit ± ca. 100 km"
  ],
  info: {
    de: "Über Jahrtausende verbanden Handelswege Mesopotamien mit Anatolien, Persien und dem Mittelmeer. Städte der Region Kurdistan wie Erbil (Hewlêr), Mosul, Mardin und Diyarbakır (Amed) lagen an Karawanenrouten, über die Stoffe, Gewürze, Metalle und Ideen reisten; Karawansereien und Basare wie der Qaysari-Basar in Erbil zeugen davon.",
    en: "For millennia, trade routes linked Mesopotamia with Anatolia, Persia and the Mediterranean. Cities of the Kurdistan region such as Erbil (Hewlêr), Mosul, Mardin and Diyarbakır (Amed) lay on caravan routes carrying cloth, spices, metals and ideas; caravanserais and bazaars such as Erbil's Qaysari bazaar bear witness to this."
  },
  // Routen als [Länge, Breite]-Polylinien
  routes: [
    { name: "Mittelmeer–Zagros (Seidenstraßen-Zweig)",
      points: [
        [36.16, 36.20], [37.16, 36.20], [38.92, 36.72], [40.02, 36.90], [40.74, 37.31],
        [42.19, 37.33], [43.14, 36.34], [44.01, 36.19], [44.39, 35.47], [45.44, 35.10],
        [46.16, 34.77], [47.08, 34.33], [48.51, 34.80], [51.42, 35.69]
      ] },
    { name: "Karawanenroute Bagdad–Diyarbakır",
      points: [
        [44.37, 33.31], [43.90, 34.35], [43.14, 35.35], [43.14, 36.34], [42.45, 36.86],
        [42.19, 37.33], [41.21, 37.91], [40.24, 37.91], [39.22, 38.35], [38.32, 38.35]
      ] }
  ]
};
