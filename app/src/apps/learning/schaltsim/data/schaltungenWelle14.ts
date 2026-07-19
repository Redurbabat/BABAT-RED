import { B, D, type SchaltungDef } from "./typen";

/* ============================================================
 * ⚡ Schalt-Sim — Inhalts-Welle L14 (2026-07-19): 4 neue Schaltungen,
 * die didaktische Lücken schliessen: Schütz-SELBSTHALTUNG (die
 * Grundschaltung vor Stern-Dreieck/Wende), Etagen-Sonnerie (Taster
 * parallel = ODER), Aussenlicht Uhr+Dämmerung (Kontakte in Serie =
 * UND) und Wechselschaltung mit Dauer-Steckdose (Rohrbelegung).
 * Eigene Datei nach REGEL 33; Merge in SchaltSimService.
 * Nur vorhandene Bauteiltypen — Engine unangetastet.
 * ============================================================ */

export const SCHALTUNGEN_W14: SchaltungDef[] = [
  {
    id: "selbsthaltung",
    titel: "Schützsteuerung mit Selbsthaltung",
    icon: "🔒",
    gruppe: "gewerbe",
    schwierigkeit: 2,
    kurz: "EIN-Taster zieht das Schütz an, der Hilfskontakt hält — AUS lässt fallen.",
    ziel: "Drücke EIN (Motor läuft und BLEIBT an, obwohl du loslässt), dann AUS — die Selbsthaltung fällt ab.",
    bauteile: [
      B("qL1", "quelle", 0, 0, { label: "L1" }),
      B("qL2", "quelle", 1, 0, { label: "L2" }),
      B("qL3", "quelle", 2, 0, { label: "L3" }),
      B("qN", "quelle", 4, 0, { label: "N" }),
      B("k1", "schuetz", 1, 2, { label: "K1" }),
      B("m1", "drehstrommotor", 1, 4, { label: "M1" }),
      B("aus", "oeffner", 3, 1, { label: "AUS (Öffner)" }),
      B("ein", "taster", 3, 2, { label: "EIN (Taster)" }),
    ],
    draehte: [
      // Hauptkreis: 3 Phasen über die Schütz-Hauptkontakte zum Motor
      D("qL1.p", "k1.h1", "L"),
      D("qL2.p", "k1.h3", "L"),
      D("qL3.p", "k1.h5", "L"),
      D("k1.h2", "m1.u", "sw"),
      D("k1.h4", "m1.v", "sw"),
      D("k1.h6", "m1.w", "sw"),
      // Steuerkreis: L1 → AUS (Öffner) → EIN (Taster) → Spule → N
      D("qL1.p", "aus.p1", "L", [[3, 0.05]]),
      D("aus.p2", "ein.p1", "sw"),
      D("ein.p2", "k1.a1", "sw", [[3.2, 2.85], [0.85, 2.85]]),
      // Selbsthaltung: Hilfskontakt no1/no2 überbrückt den EIN-Taster
      D("ein.p1", "k1.no1", "sw", [[3.55, 1.75], [1.63, 1.75]]),
      D("k1.no2", "ein.p2", "sw", [[1.63, 2.62], [3.45, 2.62]]),
      // Spule → N
      D("k1.a2", "qN.p", "N", [[0.35, 2.4], [0.35, 5], [4.3, 5]]),
    ],
    breite: 4,
    hoehe: 5,
    lektion: {
      was: "Die Selbsthalteschaltung ist die GRUNDSCHALTUNG jeder Schützsteuerung: Der EIN-Taster gibt der Spule kurz Strom, das Schütz zieht an — und der eigene Hilfskontakt (Schliesser, parallel zum Taster) übernimmt die Speisung. Der AUS-Öffner unterbricht den Spulenkreis, das Schütz fällt ab. Fällt das Netz aus, fällt das Schütz ebenfalls ab und der Motor läuft NICHT von allein wieder an (Wiederanlaufschutz).",
      alltag: "Jede Maschinensteuerung: Kreissäge, Kompressor, Förderband, Pumpe — Start/Stopp mit Tastern statt Schalter.",
      pruefung: "DIE Kernfrage der Steuerungstechnik: Warum Taster statt Schalter? (Wiederanlaufschutz nach Netzausfall!) Zeichnen können: Spulenkreis mit AUS-Öffner in Serie, EIN-Taster mit parallelem Hilfskontakt 13/14. Reihenfolge im Steuerkreis: erst AUS, dann EIN.",
      merksatz: "EIN tastet, der Hilfskontakt hält, AUS bricht die Haltung — und nach Stromausfall bleibt alles aus.",
    },
    infobox: [
      "Hilfskontakt-Nummern: 13/14 = Schliesser (NO), 21/22 = Öffner (NC).",
      "Wiederanlaufschutz: Nach Spannungsausfall muss EIN neu getastet werden (Maschinensicherheit).",
      "Der AUS-Öffner liegt IMMER in Serie vor allem anderen — Stopp hat Vorrang.",
      "Basis für alles Weitere: Stern-Dreieck und Wende bauen auf der Selbsthaltung auf.",
    ],
  },

  {
    id: "etagensonnerie",
    titel: "Etagen-Sonnerie (2 Taster)",
    icon: "🛎",
    gruppe: "haus",
    schwierigkeit: 1,
    kurz: "Haustür- UND Wohnungstaster läuten dieselbe Sonnerie — Taster parallel.",
    ziel: "Drücke zuerst den Haustür-Taster, dann den Wohnungs-Taster — beide läuten dieselbe Sonnerie.",
    bauteile: [
      B("qL", "quelle", 0, 0, { label: "L" }),
      B("qN", "quelle", 3, 0, { label: "N" }),
      B("tr1", "trafo", 1, 1, { label: "Trafo 230/12 V" }),
      B("t1", "taster", 0, 2, { label: "Haustüre" }),
      B("t2", "taster", 0, 3, { label: "Wohnungstüre" }),
      B("kl1", "klingel", 2, 3, { label: "Sonnerie 12 V" }),
    ],
    draehte: [
      D("qL.p", "tr1.p1", "L"),
      D("qN.p", "tr1.p2", "N"),
      D("tr1.s1", "t1.p1", "sw"),
      D("tr1.s1", "t2.p1", "sw", [[0.55, 1.9]]),
      D("t1.p2", "kl1.p1", "sw", [[1.7, 2.35]]),
      D("t2.p2", "kl1.p1", "sw"),
      D("kl1.p2", "tr1.s2", "sw", [[3, 3.33], [3, 1.42]]),
    ],
    breite: 3,
    hoehe: 4,
    lektion: {
      was: "Zwei Klingeltaster liegen PARALLEL am selben Kleinspannungskreis: Drückt man den einen ODER den anderen, schliesst sich der Stromkreis zur Sonnerie. Parallele Kontakte wirken wie eine ODER-Verknüpfung — das Gegenteil der Serie-Schaltung (UND).",
      alltag: "Mehrfamilienhaus: unten an der Haustüre und oben an der Wohnungstüre klingeln — beide erreichen dieselbe Sonnerie in der Wohnung.",
      pruefung: "Logik-Grundlage der Steuerungstechnik: parallel = ODER, in Serie = UND. Fangfrage: Was passiert, wenn beide Taster gleichzeitig gedrückt werden? (Nichts Besonderes — die Sonnerie läutet einfach.)",
      merksatz: "Taster parallel heisst ODER: Jeder darf läuten.",
    },
    infobox: [
      "Kleinspannungskreis (SELV) — beide Taster schalten nur die 12 V des Trafos.",
      "Mit einem zweiten Gong und Dioden liesse sich unterscheiden, WER klingelt.",
      "Klingelleitung z. B. 2 × 0,8 mm — bei SELV zulässig.",
      "Parallel-Logik gilt überall: mehrere EIN-Taster einer Schützsteuerung liegen ebenfalls parallel.",
    ],
  },

  {
    id: "aussenlicht",
    titel: "Aussenlicht: Uhr + Dämmerung",
    icon: "🏡",
    gruppe: "haus",
    schwierigkeit: 2,
    kurz: "Schaltuhr UND Dämmerungsschalter in Serie — Licht nur, wenn dunkel UND im Zeitfenster.",
    ziel: "Stelle die Uhr auf 20 Uhr und ziehe die Helligkeit unter 30 % — erst wenn BEIDES stimmt, brennt die Leuchte.",
    bauteile: [
      B("qL", "quelle", 0, 0, { label: "L" }),
      B("u1", "zeitschaltuhr", 1, 1, { label: "Schaltuhr 16–23 h", einAb: 16, ausAb: 23 }),
      B("dm", "daemmerung", 1, 2, { label: "Dämmerungsschalter", schwelle: 30 }),
      B("e1", "lampe", 1, 3, { label: "E1 (Sitzplatz)" }),
      B("qN", "quelle", 0, 4, { label: "N" }),
    ],
    draehte: [
      D("qL.p", "u1.p1", "L"),
      D("u1.p2", "dm.p1", "sw"),
      D("dm.p2", "e1.p1", "sw"),
      D("e1.p2", "qN.p", "N"),
    ],
    breite: 3,
    hoehe: 4,
    steuerungen: [
      { art: "regler", label: "Simulierte Uhrzeit", ziel: "u1", feld: "stunde", min: 0, max: 23, schritt: 1, einheit: "Uhr" },
      { art: "regler", label: "Umgebungshelligkeit", ziel: "dm", feld: "helligkeit", min: 0, max: 100, schritt: 5, einheit: "%" },
    ],
    lektion: {
      was: "Zwei Automatik-Kontakte in SERIE bilden eine UND-Verknüpfung: Die Leuchte brennt nur, wenn die Schaltuhr im Zeitfenster ist UND der Dämmerungsschalter Dunkelheit meldet. So brennt das Aussenlicht nie am helllichten Tag (auch wenn die Uhr 'ein' sagt) und nie mitten in der Nacht nach Uhr-Ende (auch wenn es dunkel ist).",
      alltag: "Sitzplatz-, Weg- und Reklamebeleuchtung: «dunkel UND vor 23 Uhr» spart Energie und schont die Nachbarschaft (Lichtverschmutzung).",
      pruefung: "Kontakt-Logik: Serie = UND, parallel = ODER. Praxisfrage: In welcher Reihenfolge Uhr und Dämmerungsschalter? (Elektrisch egal — beide unterbrechen denselben Aussenleiterpfad; wichtig ist die Sensor-Montage.)",
      merksatz: "Serie heisst UND: Beide Kontakte müssen wollen, sonst bleibt es dunkel.",
    },
    infobox: [
      "Serie-Logik: Der Strompfad führt durch BEIDE Kontakte — einer offen = Licht aus.",
      "Astro-Schaltuhren können beides allein (Sonnenstand + Zeitfenster).",
      "Sensor-Montage: nie ins eigene Licht, Ausrichtung Norden, min. IP44 aussen.",
      "Energie & Rücksicht: Zeitfenster begrenzen Brenndauer und Lichtverschmutzung.",
    ],
  },

  {
    id: "wechselsteckdose",
    titel: "Wechselschaltung + Dauer-Steckdose",
    icon: "🔌",
    gruppe: "haus",
    schwierigkeit: 1,
    kurz: "Geschaltetes Licht und DAUER-gespeiste Steckdose im selben Stromkreis.",
    ziel: "Schalte das Licht mit beiden Wechselschaltern — und stecke unabhängig davon einen Verbraucher in die Steckdose.",
    bauteile: [
      B("qL", "quelle", 0, 0, { label: "L" }),
      B("s3a", "wechsler", 1, 1, { label: "S3 (Türe)" }),
      B("s3b", "wechsler", 1, 2, { label: "S3 (Bett)", kippen: true }),
      B("e1", "lampe", 1, 3, { label: "E1" }),
      B("sd1", "steckdose", 2, 1, { label: "X1 (Dauerstrom)" }),
      B("qN", "quelle", 0, 4, { label: "N" }),
    ],
    draehte: [
      D("qL.p", "s3a.com", "L"),
      D("s3a.a", "s3b.a", "sw"),
      D("s3a.b", "s3b.b", "sw"),
      D("s3b.com", "e1.p1", "sw"),
      D("e1.p2", "qN.p", "N"),
      // Dauer-L zur Steckdose — am Schalter VORBEI
      D("qL.p", "sd1.p1", "L", [[2.4, 0.1]]),
      D("sd1.p2", "qN.p", "N", [[2.9, 1.6], [2.9, 4.3]]),
    ],
    breite: 3,
    hoehe: 4,
    steuerungen: [
      { art: "regler", label: "Verbraucher X1", ziel: "sd1", feld: "watt", min: 0, max: 2300, schritt: 100, einheit: "W" },
    ],
    lektion: {
      was: "Im Zimmer liegen meist ZWEI Strompfade im selben Rohr: der GESCHALTETE Pfad (über die Wechselschalter zur Leuchte) und der DAUER-Pfad (ungeschaltet zur Steckdose). Die Steckdose hat immer Spannung — egal, wie die Schalter stehen. Beim Verdrahten heisst das: Dauer-L, korrespondierende Adern, geschaltete Ader, N und PE sauber auseinanderhalten.",
      alltag: "Jedes Schlafzimmer: Licht von Türe und Bett schaltbar, die Steckdosen (Ladegerät, Wecker) haben Dauerstrom.",
      pruefung: "Klassische Rohrbelegungs-Frage: Wie viele Adern liegen zwischen den Dosen? Dauer-L + 2 korrespondierende + geschaltete Ader + N + PE mitzählen. Fangfrage: Hängt die Steckdose am Schalter? (Nein — Dauerstrom, sonst fällt nachts der Wecker aus.)",
      merksatz: "Die Leuchte gehorcht den Schaltern — die Steckdose gehorcht niemandem.",
    },
    infobox: [
      "Steckdosen-Stromkreise: min. 2,5 mm² bei LS 16 A (Beleuchtung: min. 1,5 mm²).",
      "Steckdosenstromkreise brauchen RCD 30 mA (NIN).",
      "Aderfarben: Dauer-L braun, geschaltete Ader z. B. schwarz, N hellblau, PE grün-gelb.",
      "T13-Steckdose: 10 A — für 2300 W Dauerlast die Absicherung beachten.",
    ],
  },
];
