import { createDefaultDB, type DB } from "./schema";
import { ros } from "./redOsState";

/* ============================================================
 * 🧪 Beispieldaten für den Demo-Modus (`?demo=1`).
 *
 * Alles hier ist FREI ERFUNDEN — eine Demo-Person namens „Robin". Es gibt
 * bewusst keine Verbindung zu echten Daten: Der Demo-Modus liest und
 * schreibt ausschließlich unter DEMO_STORAGE_KEY (siehe demoModus.ts).
 *
 * Die Daten liegen relativ zum HEUTIGEN Tag, damit die Demo nie „abgelaufen"
 * wirkt: Termine diese Woche, Noten dieses Semester, Gewicht der letzten
 * Wochen. Diese Datei wird NUR im Demo-Modus nachgeladen (dynamischer
 * Import in store.ts) und belastet den Start-Chunk deshalb nicht.
 * ============================================================ */

/** Lokales ISO-Datum mit Tagesversatz (negativ = Vergangenheit). */
function tag(versatz: number): string {
  const d = new Date();
  d.setDate(d.getDate() + versatz);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function id(prefix: string, n: number): string {
  return `demo_${prefix}_${n}`;
}

export function baueDemoDb(): DB {
  const db = createDefaultDB();

  db.profil = { name: "Robin (Demo)", emoji: "🧪", email: "" };
  db.schnellNotiz = "Das ist eine Demo mit erfundenen Daten — probier ruhig alles aus.";

  /* — Kalender: eine gefüllte Woche — */
  const termin = (n: number, title: string, versatz: number, time: string, endTime: string, catId: string, ort = "", note = "") => ({
    id: id("kal", n), title, date: tag(versatz), endDate: tag(versatz), time, endTime,
    ort, catId, recur: "none" as const, recurUntil: "", note,
  });
  db.kalender = [
    termin(1, "Berufsschule — Elektrotechnik", -2, "08:00", "11:30", "k3", "Schulhaus Basel"),
    termin(2, "Baustelle Nordstrasse", -1, "07:00", "16:30", "k1", "Basel", "Verteiler setzen"),
    termin(3, "Zahnarzt", 0, "14:00", "15:00", "k4", "Praxis Dr. Meier"),
    termin(4, "Training — Push A", 0, "18:30", "19:45", "k4", "Gym"),
    termin(5, "Prüfung Mathematik", 3, "09:00", "10:30", "k3", "Zimmer 204", "Kapitel 4–6"),
    termin(6, "Geburtstag Lena", 5, "00:00", "23:59", "k5"),
    termin(7, "Wochenplanung", 6, "19:00", "19:30", "k4", "", "Woche vorbereiten"),
    termin(8, "Ferienbeginn", 21, "00:00", "23:59", "k2"),
  ];

  /* — Schule: Semester, Fächer mit Noten, Hausaufgaben — */
  db.semester = [{ id: "demo_sem", name: "Frühlingssemester", klasse: "3. Lehrjahr" }];
  const fach = (n: number, name: string, color: string, icon: string, noten: { t: string; w: number; g: number; d: number }[]) => ({
    id: id("fach", n), name, color, icon, semesterId: "demo_sem",
    noten: noten.map((x, i) => ({ id: id(`note${n}`, i), wert: x.w, gewichtung: x.g, titel: x.t, datum: tag(x.d) })),
    summary: "", wunschnote: "5.5", zeugnisziel: "5.5", zeugnisAnzahl: 4,
  });
  db.faecher = [
    fach(1, "Elektrotechnik", "#d4a657", "⚡", [
      { t: "Schaltungen", w: 5.5, g: 1, d: -30 }, { t: "Messtechnik", w: 5, g: 1, d: -14 }, { t: "Normen", w: 4.5, g: 0.5, d: -5 },
    ]),
    fach(2, "Mathematik", "#67a9a1", "📐", [
      { t: "Vektoren", w: 4.5, g: 1, d: -25 }, { t: "Trigonometrie", w: 5, g: 1, d: -10 },
    ]),
    fach(3, "Deutsch", "#a995d2", "📚", [
      { t: "Erörterung", w: 5, g: 1, d: -20 }, { t: "Lektüre", w: 5.5, g: 0.5, d: -7 },
    ]),
    fach(4, "Allgemeinbildung", "#67b88a", "🌍", [
      { t: "Vertragsrecht", w: 6, g: 1, d: -18 }, { t: "Budget", w: 5, g: 1, d: -3 },
    ]),
  ];
  db.hausaufgaben = [
    { id: id("ha", 1), titel: "Übungsblatt Trigonometrie", fachId: id("fach", 2), faellig: tag(1), done: false },
    { id: id("ha", 2), titel: "Schaltplan zeichnen", fachId: id("fach", 1), faellig: tag(2), done: false },
    { id: id("ha", 3), titel: "Zusammenfassung Lektüre", fachId: id("fach", 3), faellig: tag(-1), done: true },
  ];

  /* — Aufgaben & Ziele — */
  db.todos = [
    { id: id("todo", 1), text: "Material für Nordstrasse bestellen", done: false, prio: "hoch" },
    { id: id("todo", 2), text: "Lernplan Mathe-Prüfung", done: false, prio: "hoch" },
    { id: id("todo", 3), text: "Rechnung Elektro-Grosshandel prüfen", done: false, prio: "mittel" },
    { id: id("todo", 4), text: "Werkzeugkiste aufräumen", done: true, prio: "niedrig" },
    { id: id("todo", 5), text: "Velo-Service buchen", done: false, prio: "niedrig" },
  ];
  db.ziele = [
    { id: id("ziel", 1), txt: "Lehrabschluss mit Schnitt 5.3", kat: "Schule", frist: tag(120), pct: 62, milestones: [], done: false, date: tag(-90), warum: "Türen offen halten" },
    { id: id("ziel", 2), txt: "5000 CHF Notgroschen", kat: "Finanzen", frist: tag(200), pct: 48, milestones: [], done: false, date: tag(-60) },
    { id: id("ziel", 3), txt: "3× pro Woche trainieren", kat: "Gesundheit", frist: null, pct: 75, milestones: [], done: false, date: tag(-40) },
  ];
  db.gewohnheiten = [
    { id: id("gw", 1), name: "Lernen 30 Min", ico: "📚", checks: [tag(-1), tag(-2), tag(-3), tag(-5)] },
    { id: id("gw", 2), name: "Wasser 2 l", ico: "💧", checks: [tag(0), tag(-1), tag(-2), tag(-3), tag(-4)] },
    { id: id("gw", 3), name: "Kein Energydrink", ico: "🚫", checks: [tag(-1), tag(-3)] },
    { id: id("gw", 4), name: "Schritte 8000", ico: "👟", checks: [tag(0), tag(-2), tag(-4)] },
  ];

  /* — Baustelle / Arbeitszeit — */
  db.baustellen = [{ id: "b0", name: "Standard" }, { id: "demo_bs", name: "Nordstrasse 12" }];
  db.baustelle = [1, 2, 3, 4, 5].map((n) => ({
    id: id("bau", n), typ: "arbeit" as const, datum: tag(-n), start: "07:00", ende: "16:30",
    pause: 45, baustelleId: "demo_bs", km: 18, spesen: 16, wetter: "bewölkt",
    taetigkeit: n % 2 ? "Rohinstallation" : "Verteiler und Messungen",
  }));

  /* — Finanzen — */
  db.finanzen = {
    budget: 2400,
    kategorien: ["Essen", "Transport", "Freizeit", "Wohnen", "Bildung", "Sonstiges"],
    eintraege: [
      { id: id("fin", 1), betrag: 3200, typ: "ein", kat: "Lohn", date: tag(-12), note: "Lohn", quelle: "demo" },
      { id: id("fin", 2), betrag: 1150, typ: "aus", kat: "Wohnen", date: tag(-11), note: "Miete", quelle: "demo" },
      { id: id("fin", 3), betrag: 84.5, typ: "aus", kat: "Essen", date: tag(-9), note: "Wocheneinkauf", quelle: "demo" },
      { id: id("fin", 4), betrag: 62, typ: "aus", kat: "Transport", date: tag(-8), note: "Halbtax-Aufladung", quelle: "demo" },
      { id: id("fin", 5), betrag: 39.9, typ: "aus", kat: "Freizeit", date: tag(-6), note: "Kino mit Lena", quelle: "demo" },
      { id: id("fin", 6), betrag: 128, typ: "aus", kat: "Bildung", date: tag(-5), note: "Fachbücher", quelle: "demo" },
      { id: id("fin", 7), betrag: 76.2, typ: "aus", kat: "Essen", date: tag(-4), note: "Wocheneinkauf", quelle: "demo" },
      { id: id("fin", 8), betrag: 240, typ: "ein", kat: "Nebenjob", date: tag(-3), note: "Wochenendeinsatz", quelle: "demo" },
      { id: id("fin", 9), betrag: 45, typ: "aus", kat: "Sonstiges", date: tag(-2), note: "Werkzeug", quelle: "demo" },
      { id: id("fin", 10), betrag: 22.5, typ: "aus", kat: "Essen", date: tag(-1), note: "Mittagessen", quelle: "demo" },
    ],
  };
  db.finanzenExtra = {
    sparZiele: [
      { id: id("sz", 1), name: "Notgroschen", ziel: 5000, aktuell: 2400, monatlich: 300 },
      { id: id("sz", 2), name: "Töff-Prüfung", ziel: 1800, aktuell: 650, monatlich: 150 },
    ],
    wiederkehrend: [], schulden: [],
  };

  /* — Gesundheit — */
  db.gesundheit = {
    gewicht: [0, 3, 7, 10, 14, 18, 21, 25, 28, 32].map((d, i) => ({
      id: id("gw", i), date: tag(-d), kg: Number((78.4 + i * 0.28).toFixed(1)),
    })),
    schlaf: [1, 2, 3, 4, 5, 6, 7].map((d) => ({
      id: id("sl", d), date: tag(-d), ein: "23:15", auf: "06:45",
      einH: 23, einM: 15, aufH: 6, aufM: 45, qual: 3 + (d % 3),
    })),
    wasser: [0, 1, 2, 3, 4, 5, 6].map((d) => ({ date: tag(-d), ml: 1600 + (d % 4) * 300 })),
    blutdruck: [],
  };

  /* — Bücher & Küche — */
  db.buecher = [
    { id: id("bu", 1), titel: "Fachkunde Elektrotechnik", autor: "Europa-Lehrmittel", status: "lesen", seiten: 640, bew: 4, notiz: "Kapitel 7 offen", date: tag(-30) },
    { id: id("bu", 2), titel: "Die 1%-Methode", autor: "James Clear", status: "gelesen", seiten: 320, bew: 5, notiz: "Gewohnheiten stapeln", date: tag(-70) },
    { id: id("bu", 3), titel: "Sapiens", autor: "Yuval N. Harari", status: "liste", seiten: 512, bew: 0, notiz: "", date: tag(-4) },
  ];
  db.einkaufsliste = [
    { id: id("ein", 1), name: "Haferflocken", menge: "1 kg", kat: "Essen", done: false },
    { id: id("ein", 2), name: "Poulet", menge: "1 kg", kat: "Essen", done: false },
    { id: id("ein", 3), name: "Isolierband", menge: "3 Rollen", kat: "Werkzeug", done: true },
  ];

  db.erinnerungen = [
    { id: id("er", 1), text: "Lernblock Mathe", zeit: Date.now() + 3600_000, repeat: "taeglich", erledigt: false },
    { id: id("er", 2), text: "Wiegen", zeit: Date.now() + 7200_000, repeat: "woechentlich", erledigt: false },
  ];

  /* — Wissen, Trading und Gym (unter redOs, selbstheilend über ros()) — */
  const r = ros(db);
  const jetzt = new Date().toISOString();
  r.notizen = [
    { id: id("nz", 1), titel: "Lernplan Prüfung", inhalt: "Schwerpunkte: [[Trigonometrie]] und [[Schaltungen]].\n\n#lernen #pruefung", ordner: "projects", favorit: true, vorlage: false, erstellt: jetzt, geaendert: jetzt },
    { id: id("nz", 2), titel: "Trigonometrie", inhalt: "Sinus, Kosinus, Tangens am Einheitskreis. Siehe [[Lernplan Prüfung]].\n\n#mathe", ordner: "resources", favorit: false, vorlage: false, erstellt: jetzt, geaendert: jetzt },
    { id: id("nz", 3), titel: "Schaltungen", inhalt: "Reihen- und Parallelschaltung, Kirchhoff.\n\n#elektro", ordner: "resources", favorit: false, vorlage: false, erstellt: jetzt, geaendert: jetzt },
    { id: id("nz", 4), titel: "Baustelle Nordstrasse", inhalt: "Verteiler gesetzt, Messprotokoll offen.\n\n#arbeit", ordner: "areas", favorit: false, vorlage: false, erstellt: jetzt, geaendert: jetzt },
    { id: id("nz", 5), titel: "Ideen", inhalt: "Werkzeugwagen sortieren, [[Baustelle Nordstrasse]] dokumentieren.\n\n#inbox", ordner: "inbox", favorit: false, vorlage: false, erstellt: jetzt, geaendert: jetzt },
  ];
  r.trades = [
    { id: id("tr", 4), symbol: "ETH", richtung: "long", einstieg: 2800, ausstieg: null, menge: 0.5, datum: tag(-2), datumAusstieg: "", grund: "Ausbruch über Widerstand", lektion: "" },
    { id: id("tr", 3), symbol: "BTC", richtung: "short", einstieg: 64000, ausstieg: 62200, menge: 0.05, datum: tag(-9), datumAusstieg: tag(-5), grund: "Überhitzt", lektion: "Ziel war zu eng gesetzt" },
    { id: id("tr", 2), symbol: "SOL", richtung: "long", einstieg: 138, ausstieg: 129, menge: 4, datum: tag(-20), datumAusstieg: tag(-15), grund: "Momentum", lektion: "Ohne Plan eingestiegen" },
    { id: id("tr", 1), symbol: "BTC", richtung: "long", einstieg: 57000, ausstieg: 61500, menge: 0.04, datum: tag(-34), datumAusstieg: tag(-26), grund: "Rücksetzer gekauft", lektion: "Geduld hat sich gelohnt" },
  ];
  r.gym = {
    ...(r.gym ?? {}),
    logs: [
      { id: id("gl", 1), datum: tag(-1), uebungId: "bankdruecken", gewicht: 65, wdh: 8, saetze: 4 },
      { id: id("gl", 2), datum: tag(-1), uebungId: "schulterdruecken", gewicht: 35, wdh: 10, saetze: 3 },
      { id: id("gl", 3), datum: tag(-3), uebungId: "kniebeuge", gewicht: 90, wdh: 6, saetze: 4 },
      { id: id("gl", 4), datum: tag(-3), uebungId: "ausfallschritt", gewicht: 20, wdh: 12, saetze: 3 },
      { id: id("gl", 5), datum: tag(-6), uebungId: "bankdruecken", gewicht: 62.5, wdh: 8, saetze: 4 },
      { id: id("gl", 6), datum: tag(-6), uebungId: "klimmzug", gewicht: 0, wdh: 9, saetze: 3 },
      { id: id("gl", 7), datum: tag(-10), uebungId: "kniebeuge", gewicht: 85, wdh: 6, saetze: 4 },
      { id: id("gl", 8), datum: tag(-13), uebungId: "bankdruecken", gewicht: 60, wdh: 8, saetze: 4 },
      { id: id("gl", 9), datum: tag(-17), uebungId: "kreuzheben", gewicht: 110, wdh: 5, saetze: 3 },
    ],
    wochenZiel: 5,
  };

  return db;
}
