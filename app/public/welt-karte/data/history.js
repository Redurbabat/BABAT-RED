// Historische Kartenebenen (Zeitreise-Modus).
// NEUTRALITÄT: Alle Umrisse sind stark generalisierte, illustrative Näherungen auf Basis
// wissenschaftlicher Literatur. Historische Reiche hatten keine modernen Grenzlinien –
// dargestellt werden Einflussräume. Jede Ebene nennt Periode, Definition und Quellen.
window.HISTORY = {
  periods: [
    {
      id: "medes",
      years: "ca. 615–550 v. Chr.",
      yearRange: [-700, -500],
      label: { de: "Mederreich", en: "Median Empire", kmr: "Împeratoriya Medan", ckb: "ئیمپراتۆریەتی ماد", ar: "الإمبراطورية الميدية", tr: "Med İmparatorluğu", fa: "امپراتوری ماد" },
      color: "#b06ab3",
      definition: {
        de: "Ungefährer Kernraum des Mederreichs im Zagros und in Nordwest-Iran nach dem Fall Ninives (612 v. Chr.). In kurdischer Erinnerungskultur gelten die Meder häufig als Bezugspunkt; eine direkte Abstammungslinie ist wissenschaftlich nicht gesichert und umstritten – die Ebene zeigt ausschließlich den historischen Machtraum.",
        en: "Approximate core area of the Median Empire in the Zagros and north-western Iran after the fall of Nineveh (612 BC). In Kurdish cultural memory the Medes are often cited as a reference point; a direct line of descent is not scientifically established and remains debated – this layer shows the historical sphere of power only."
      },
      sources: ["Encyclopædia Iranica, Art. \"Media\"", "Roaf, M.: Cultural Atlas of Mesopotamia (1990)", "Umriss stark generalisiert (± mehrere 100 km)"],
      regions: [
        { color: "#b06ab3", polygon: [
          [38.5, 37.8], [40.5, 39.0], [43.0, 39.8], [45.5, 39.5], [48.0, 39.2], [51.0, 37.5],
          [54.0, 37.0], [55.0, 35.0], [52.5, 32.5], [50.0, 31.5], [47.5, 31.8], [45.5, 32.5],
          [44.0, 33.5], [42.5, 34.8], [41.0, 36.2], [39.2, 36.8]
        ] }
      ],
      points: [
        { name: "Ekbatana (Hamadan)", lat: 34.80, lon: 48.51, note: { de: "Hauptstadt der Meder", en: "Median capital" } }
      ]
    },
    {
      id: "principalities",
      years: "ca. 1500–1850",
      yearRange: [1500, 1860],
      label: { de: "Kurdische Fürstentümer", en: "Kurdish principalities", kmr: "Mîrgehên kurdî", ckb: "میرنشینە کوردییەکان", ar: "الإمارات الكردية", tr: "Kürt beylikleri", fa: "امیرنشین‌های کردی" },
      color: "#e0a93e",
      definition: {
        de: "Halbautonome kurdische Fürstentümer (Mîrgeh/Emirate) zwischen Osmanischem Reich und Persien, meist als Zentren mit wechselndem Umland – daher als Punkte statt Flächen dargestellt. Die meisten wurden Mitte des 19. Jahrhunderts aufgelöst.",
        en: "Semi-autonomous Kurdish principalities (mîr-doms/emirates) between the Ottoman Empire and Persia, mostly centres with shifting hinterlands – therefore shown as points rather than areas. Most were dissolved in the mid-19th century."
      },
      sources: ["van Bruinessen, M.: Agha, Shaikh and State (1992)", "McDowall, D.: A Modern History of the Kurds (3. Aufl. 2004)", "Şerefxanê Bedlîsî: Şerefname (1597)"],
      regions: [],
      points: [
        { name: "Botan (Cizîr)", lat: 37.33, lon: 42.19, note: { de: "Fürstentum Botan, Sitz Cizre; letzter Mîr: Bedirxan Beg (bis 1847)", en: "Botan emirate, seat Cizre; last mîr: Bedirkhan Beg (until 1847)" } },
        { name: "Ardalan (Sine)", lat: 35.31, lon: 46.99, note: { de: "Fürstentum Ardalan mit Sitz in Sanandadsch (bis 1867)", en: "Ardalan principality seated at Sanandaj (until 1867)" } },
        { name: "Baban (Silêmanî)", lat: 35.56, lon: 45.43, note: { de: "Fürstentum Baban; gründete 1784 Sulaimaniyya (bis 1850)", en: "Baban principality; founded Sulaymaniyah in 1784 (until 1850)" } },
        { name: "Soran (Rewandiz)", lat: 36.61, lon: 44.53, note: { de: "Fürstentum Soran unter Mîr Muhammed (bis 1836)", en: "Soran emirate under Mîr Muhammad (until 1836)" } },
        { name: "Bahdinan (Amêdî)", lat: 37.09, lon: 43.49, note: { de: "Fürstentum Bahdinan mit Sitz in Amadiya (bis 1843)", en: "Bahdinan principality seated at Amadiya (until 1843)" } },
        { name: "Hekarî (Colemêrg)", lat: 37.57, lon: 43.74, note: { de: "Fürstentum Hakkari (bis ca. 1845)", en: "Hakkari emirate (until c. 1845)" } },
        { name: "Bedlîs", lat: 38.40, lon: 42.11, note: { de: "Fürstentum Bitlis; Heimat des Şerefname-Chronisten Şerefxan", en: "Bitlis principality; home of Sharafkhan, author of the Sharafnama" } }
      ]
    },
    {
      id: "mahabad",
      years: "Januar–Dezember 1946",
      yearRange: [1935, 1955],
      label: { de: "Republik Mahabad", en: "Republic of Mahabad", kmr: "Komara Mehabadê", ckb: "کۆماری مەهاباد", ar: "جمهورية مهاباد", tr: "Mahabad Cumhuriyeti", fa: "جمهوری مهاباد" },
      color: "#e05c5c",
      definition: {
        de: "Kurzlebige, von der Sowjetunion unterstützte kurdische Republik um Mahabad im Nordwesten Irans unter Qazî Mihemed (Jan.–Dez. 1946). Der dargestellte Raum ist der ungefähre Verwaltungsbereich; nach dem sowjetischen Rückzug von iranischen Truppen aufgelöst.",
        en: "Short-lived, Soviet-backed Kurdish republic around Mahabad in north-western Iran under Qazi Muhammad (Jan.–Dec. 1946). The area shown is the approximate zone of administration; dissolved by Iranian forces after the Soviet withdrawal."
      },
      sources: ["Eagleton, W.: The Kurdish Republic of 1946 (1963)", "Roosevelt, A.: \"The Kurdish Republic of Mahabad\", Middle East Journal 1 (1947)"],
      regions: [
        { color: "#e05c5c", polygon: [
          [45.00, 36.15], [45.20, 36.75], [45.55, 37.05], [46.10, 37.00], [46.45, 36.65],
          [46.30, 36.10], [45.85, 35.75], [45.30, 35.80]
        ] }
      ],
      points: [
        { name: "Mahabad", lat: 36.76, lon: 45.72, note: { de: "Hauptstadt der Republik 1946", en: "Capital of the 1946 republic" } }
      ]
    },
    {
      id: "kri-today",
      years: "1991 / 2005 – heute",
      yearRange: [1991, 2100],
      label: { de: "Autonome Region Kurdistan (Irak)", en: "Kurdistan Region of Iraq", kmr: "Herêma Kurdistanê", ckb: "هەرێمی کوردستان", ar: "إقليم كردستان", tr: "Irak Kürdistan Bölgesi", fa: "اقلیم کردستان" },
      color: "#3ecf8e",
      definition: {
        de: "Seit der Flugverbotszone 1991 de facto, seit der irakischen Verfassung 2005 (Art. 117) de jure autonome Region – siehe auch die gleichnamige Gegenwarts-Ebene. Umstrittene Gebiete (Art. 140) sind nicht enthalten.",
        en: "De facto autonomous since the 1991 no-fly zone and de jure since the 2005 Iraqi constitution (Art. 117) – see also the present-day layer of the same name. Disputed territories (Art. 140) are not included."
      },
      sources: ["Irakische Verfassung (2005), Art. 117/140", "Stansfield, G.: Iraqi Kurdistan (2003)"],
      regions: [],  // wird zur Laufzeit mit dem KRI-Umriss aus data/regions.js gefüllt
      points: []
    }
  ]
};
// Gegenwarts-Umriss der KRI wiederverwenden (eine Quelle der Wahrheit)
window.HISTORY.periods.find(p => p.id === "kri-today").regions.push({
  color: "#3ecf8e", polygon: window.REGIONS.kri.polygon
});
