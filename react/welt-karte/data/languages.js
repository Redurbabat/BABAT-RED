// Ebene: Kurdische Sprachvarianten (ungefähre Verbreitungszonen).
// NEUTRALITÄT: Sprachgebiete sind Kontinua mit Übergangszonen und Mehrsprachigkeit –
// die Polygone sind stark generalisierte Näherungen (± ca. 50 km), keine scharfen Grenzen.
window.LANG_ZONES = {
  id: "languages",
  label: {
    de: "Kurdische Sprachvarianten (ungefähr)", en: "Kurdish language varieties (approximate)",
    kmr: "Zaravayên kurdî (nêzîkî)", ckb: "شێوەزارەکانی کوردی (نزیکەیی)",
    ar: "اللهجات الكردية (تقريبية)", tr: "Kürtçe dil çeşitleri (yaklaşık)", fa: "گونه‌های زبان کردی (تقریبی)"
  },
  definition: {
    de: "Ungefähre Kernzonen der wichtigsten kurdischen Sprachvarianten sowie der eng verwandten Sprachen Zazakî und Goranî/Hewramî. Sprachgebiete sind Kontinua mit breiten Übergangs- und Mischzonen; vielerorts werden mehrere Varianten sowie Türkisch, Arabisch oder Persisch gesprochen. Sprachlich-deskriptive Ebene – keine politische Aussage.",
    en: "Approximate core zones of the main Kurdish language varieties and of the closely related Zazaki and Gorani/Hawrami languages. Language areas are continua with broad transition and mixed zones; in many places several varieties as well as Turkish, Arabic or Persian are spoken. A descriptive-linguistic layer – no political statement."
  },
  dataDate: "2026-07",
  sources: [
    "Haig, G. / Öpengin, E.: \"Kurdish: A critical research overview\", Kurdish Studies 2 (2014)",
    "Ethnologue (SIL): kmr, ckb, sdh, zza, hac",
    "Encyclopædia Iranica, Art. \"Kurdish language\"; Umrisse generalisiert, ± ca. 50 km"
  ],
  info: {
    de: "Kurmancî (Nordkurdisch) ist die sprecherreichste Variante und dominiert in der Türkei, in Syrien, im Nordwesten des Irak und angrenzenden Gebieten Irans sowie in der Diaspora. Soranî (Zentralkurdisch) wird vor allem im Irak (Erbil, Sulaimaniyya) und in Iranisch-Kurdistan (Mahabad, Sine) gesprochen und in arabischbasierter Schrift geschrieben, Kurmancî überwiegend in lateinischer. Südkurdische Varietäten (u. a. Kelhurî, Feylî) schließen sich um Kermanschah und Ilam an. Zazakî (Nordwesten) und Goranî/Hewramî (u. a. um Hewraman und Halabdscha) sind eigenständige westiranische Sprachen, die kulturell eng mit dem kurdischen Raum verbunden sind.",
    en: "Kurmanji (Northern Kurdish) has the most speakers and dominates in Turkey, Syria, north-western Iraq and adjacent parts of Iran, as well as in the diaspora. Sorani (Central Kurdish) is spoken mainly in Iraq (Erbil, Sulaymaniyah) and Iranian Kurdistan (Mahabad, Sanandaj) and is written in an Arabic-based script, while Kurmanji mostly uses Latin script. Southern Kurdish varieties (Kalhori, Feyli a.o.) follow around Kermanshah and Ilam. Zazaki (north-west) and Gorani/Hawrami (around Hawraman and Halabja) are distinct Western Iranian languages closely tied to the Kurdish cultural sphere."
  },
  zones: [
    { name: "Kurmancî", color: "#e8b04b",
      polygon: [
        [36.6, 36.5], [36.1, 36.9], [36.4, 37.6], [37.2, 38.3], [38.6, 39.3], [40.0, 39.9],
        [41.6, 40.4], [43.0, 40.7], [44.3, 40.0], [44.5, 39.2], [44.9, 38.3], [44.4, 37.5],
        [43.8, 37.0], [43.2, 36.6], [42.4, 35.8], [41.4, 36.2], [40.2, 36.6], [38.9, 36.8],
        [38.0, 36.7], [37.2, 36.6]
      ] },
    { name: "Soranî", color: "#4bb4e8",
      polygon: [
        [43.2, 36.6], [43.8, 37.0], [44.4, 37.5], [44.9, 38.3], [45.6, 37.8], [46.4, 36.8],
        [47.2, 36.0], [47.5, 35.2], [47.0, 34.7], [46.2, 34.9], [45.4, 35.0], [44.6, 35.2],
        [43.9, 35.5], [43.4, 36.0]
      ] },
    { name: "Südkurdisch (Kelhurî, Feylî)", color: "#7ee84b",
      polygon: [
        [45.4, 35.0], [46.2, 34.9], [47.0, 34.7], [47.5, 34.2], [47.2, 33.5], [46.6, 33.0],
        [45.9, 32.9], [45.3, 33.4], [44.9, 34.1], [45.0, 34.6]
      ] },
    { name: "Zazakî", color: "#e84b8f",
      polygon: [
        [38.7, 38.1], [39.0, 39.0], [39.9, 39.5], [40.9, 39.3], [41.3, 38.7], [40.6, 38.1],
        [39.7, 37.9]
      ] },
    { name: "Goranî / Hewramî", color: "#b44be8",
      polygon: [
        [45.7, 34.8], [45.9, 35.4], [46.5, 35.4], [46.8, 35.0], [46.4, 34.6], [45.9, 34.5]
      ] }
  ]
};
