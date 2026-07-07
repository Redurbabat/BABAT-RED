import type { DB } from "../../../../database/schema";
import { leseRedOs } from "../../../../features/wissen/services/WissenService";
import { berechneGami } from "../../../../features/lernen/services/GamificationService";

/* ============================================================
 * 🏛 RED Museum — deine Trophäenhalle.
 *
 * Sammelt Erfolge REIN abgeleitet aus echten Daten (kein Speicher): je mehr
 * du lernst, liest und erreichst, desto voller wird das Museum. Muster wie
 * DiscoverService — nur Vitrinen statt Aufgaben.
 * ============================================================ */

export interface Exponat {
  icon: string;
  titel: string;
  wert: number;
  einheit: string;
  beschreibung: string;
}

export interface MuseumStand {
  rang: string;
  punkte: number;      // Gesamt-Sammelwert
  exponate: Exponat[]; // nur die mit Wert > 0
  level: number;
  streak: number;
}

const RAENGE = ["Sammler:in", "Kurator:in", "Archivar:in", "Mäzen:in", "Museumsdirektor:in", "Legende"];

export function baueMuseum(db: DB): MuseumStand {
  const r = leseRedOs(db);
  const gami = berechneGami(db);

  const buecher = (db.buecher || []).filter((b) => b.status === "gelesen").length;
  const zieleErreicht = (db.ziele || []).filter((z) => z.done).length;
  const meilensteine = (db.ziele || []).reduce((s, z) => s + (z.milestones || []).filter((m) => m.done).length, 0);
  const kartenGemeistert = (db.flashcards || []).filter((k) => (k.srsWdh ?? 0) >= 3 || (k.fsrsS ?? 0) >= 21).length;
  const notizen = (r.notizen || []).filter((n) => !n.vorlage).length;
  const lexisWoerter = Object.values(r.lexis?.sprachen || {}).reduce((s, sp) => s + (sp.woerter || []).filter((w) => (w.srsWdh ?? 0) > 0).length, 0);
  const besuchteOrte = (r.realm?.besucht || []).length;
  const noten = (db.faecher || []).reduce((s, f) => s + (f.noten || []).length, 0);

  const alle: Exponat[] = [
    { icon: "🏅", titel: "Erfahrungs-Level", wert: gami.xp > 0 ? gami.level : 0, einheit: "Level", beschreibung: `${gami.xp} XP · ${gami.titel}` },
    { icon: "🔥", titel: "Lern-Streak", wert: gami.streak, einheit: "Tage", beschreibung: "Aufeinanderfolgende Lerntage" },
    { icon: "📚", titel: "Gelesene Bücher", wert: buecher, einheit: "Bücher", beschreibung: "Abgeschlossen im Bereich Bücher" },
    { icon: "🎯", titel: "Erreichte Ziele", wert: zieleErreicht, einheit: "Ziele", beschreibung: "Vollständig erledigt" },
    { icon: "🚩", titel: "Meilensteine", wert: meilensteine, einheit: "Etappen", beschreibung: "Abgehakte Teilschritte deiner Ziele" },
    { icon: "🧠", titel: "Gemeisterte Karten", wert: kartenGemeistert, einheit: "Karten", beschreibung: "Sitzen fest im Langzeitgedächtnis" },
    { icon: "📖", titel: "Gelernte Vokabeln", wert: lexisWoerter, einheit: "Wörter", beschreibung: "In RED Lexis geübt" },
    { icon: "□", titel: "Notizen", wert: notizen, einheit: "Notizen", beschreibung: "Dein zweites Gehirn" },
    { icon: "✍️", titel: "Erfasste Noten", wert: noten, einheit: "Noten", beschreibung: "Auf dem Weg zur 6" },
    { icon: "🏙", titel: "Besuchte Orte", wert: besuchteOrte, einheit: "Orte", beschreibung: "Im RED Realm erkundet" },
  ];
  const exponate = alle.filter((e) => e.wert > 0);
  const punkte = buecher * 5 + zieleErreicht * 8 + meilensteine * 2 + kartenGemeistert + Math.floor(lexisWoerter / 2) + notizen + besuchteOrte * 3 + gami.level * 4;
  const rang = RAENGE[Math.min(RAENGE.length - 1, Math.floor(punkte / 40))];

  return { rang, punkte, exponate, level: gami.level, streak: gami.streak };
}
