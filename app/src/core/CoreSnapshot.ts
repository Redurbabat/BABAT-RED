import type { DB } from "../database/schema";
import { iso } from "../utils/date";
import { computeHome } from "../apps/home/home/services/HomeService";
import { anstehendePruefungen, lernStatistik, noteSechsFortschritt } from "../apps/learning/lernen/services/LernenService";
import { leseRedOs, offeneAufgaben } from "../apps/brain/wissen/services/WissenService";
import { leseCeoConsent, type CeoConsent } from "./consent";

/* ============================================================
 * RED Core — typisierte Read-API (Master-Plan R2).
 * DER eine Weg, auf dem Agenten (CEO, Council, KI-Kontext)
 * modulfremde Daten lesen. Regeln:
 *  - NUR Aggregate/Kennzahlen, nie Rohdaten oder Listen mit Details.
 *  - Rein abgeleitet aus den bestehenden Feature-Services (eine Wahrheit).
 *  - Consent wird ZENTRAL hier angewendet: nicht freigegebene Bereiche
 *    sind null — Konsumenten können gar nicht "aus Versehen" lesen.
 *  - Tresor und Tagebuch existieren in dieser API nicht.
 * ============================================================ */

export interface SchuleKennzahlen {
  notenschnitt: number | null;
  offeneHausaufgaben: number;
  ueberfaellige: number;
  naechstePruefung: { titel: string; fachName: string; inTagen: number; faelligeKartenImFach: number } | null;
  schwaechstesFach: { name: string; schnitt: number } | null; // schwächstes benotetes Fach
}

export interface LernenKennzahlen {
  heuteFaelligeKarten: number;
  kartenImTraining: number;
  quizSchnittProzent: number;
}

export interface FinanzKennzahlen {
  monatsBilanz: number;
  monatsEinnahmen: number;
  monatsAusgaben: number;
}

export interface GesundheitKennzahlen {
  wasserHeuteMl: number;
  letzterSchlafMin: number | null;
  letztesGewichtKg: number | null;
}

export interface AlltagKennzahlen {
  termineHeute: number;
  offeneTodos: number;
  habitsErledigt: number;
  habitsGesamt: number;
  offeneZiele: number;
}

export interface WissenKennzahlen {
  notizen: number;
  offeneAufgabenInNotizen: number;
}

export interface SystemKennzahlen {
  backupAktiv: boolean;
}

export interface CoreSnapshot {
  consent: CeoConsent;
  schule: SchuleKennzahlen;
  lernen: LernenKennzahlen;
  finanzen: FinanzKennzahlen | null; // null = keine Freigabe
  gesundheit: GesundheitKennzahlen | null; // null = keine Freigabe
  alltag: AlltagKennzahlen;
  wissen: WissenKennzahlen;
  system: SystemKennzahlen;
}

function gesundheitKennzahlen(db: DB): GesundheitKennzahlen {
  const g = db.gesundheit;
  const heute = iso(new Date());
  const wasserHeuteMl = (g?.wasser || []).filter((w) => w.date === heute).reduce((sum, w) => sum + w.ml, 0);
  const schlaf = [...(g?.schlaf || [])].sort((a, b) => b.date.localeCompare(a.date))[0];
  const schlafMin = schlaf
    ? ((schlaf.aufH * 60 + schlaf.aufM) - (schlaf.einH * 60 + schlaf.einM) + 1440) % 1440
    : 0;
  const gewicht = [...(g?.gewicht || [])].sort((a, b) => b.date.localeCompare(a.date))[0];
  return {
    wasserHeuteMl,
    letzterSchlafMin: schlafMin > 0 ? schlafMin : null,
    letztesGewichtKg: gewicht ? gewicht.kg : null,
  };
}

export function coreSnapshot(db: DB): CoreSnapshot {
  const consent = leseCeoConsent(db);
  const h = computeHome(db);
  const stat = lernStatistik(db);
  const heute = iso(new Date());
  const pruefung = anstehendePruefungen(db)[0] || null;
  const schwach = noteSechsFortschritt(db).find((f) => f.schnitt > 0) || null;
  const r = leseRedOs(db);

  return {
    consent,
    schule: {
      notenschnitt: h.avgNote > 0 ? Math.round(h.avgNote * 100) / 100 : null,
      offeneHausaufgaben: (db.hausaufgaben || []).filter((x) => !x.done).length,
      ueberfaellige: (db.hausaufgaben || []).filter((x) => !x.done && x.faellig && x.faellig < heute).length,
      naechstePruefung: pruefung
        ? { titel: pruefung.titel, fachName: pruefung.fachName, inTagen: pruefung.inTagen, faelligeKartenImFach: pruefung.faelligImFach }
        : null,
      schwaechstesFach: schwach ? { name: schwach.name, schnitt: schwach.schnitt } : null,
    },
    lernen: {
      heuteFaelligeKarten: stat.heuteFaellig,
      kartenImTraining: stat.kartenGelernt,
      quizSchnittProzent: stat.quizSchnitt,
    },
    finanzen: consent.finanzen
      ? { monatsBilanz: h.monat.bilanz, monatsEinnahmen: h.monat.einnahmen, monatsAusgaben: h.monat.ausgaben }
      : null,
    gesundheit: consent.gesundheit ? gesundheitKennzahlen(db) : null,
    alltag: {
      termineHeute: h.upcoming.filter((e) => e.date === heute).length,
      offeneTodos: h.offeneTodos,
      habitsErledigt: h.habitsDone,
      habitsGesamt: h.habitsTotal,
      offeneZiele: (db.ziele || []).filter((z) => !z.done).length,
    },
    wissen: {
      notizen: r.notizen.filter((n) => !n.vorlage).length,
      offeneAufgabenInNotizen: offeneAufgaben(r.notizen).length,
    },
    system: { backupAktiv: !!db.settings?.sync?.auto },
  };
}

/** Kompakte Textform für KI-Prompts — enthält NUR freigegebene Bereiche. */
export function snapshotAlsText(s: CoreSnapshot): string {
  const zeilen: string[] = [];
  zeilen.push(
    `Schule: ${s.schule.offeneHausaufgaben} offene Hausaufgaben` +
      (s.schule.ueberfaellige ? ` (${s.schule.ueberfaellige} überfällig)` : "") +
      (s.schule.notenschnitt !== null ? `, Notenschnitt ${s.schule.notenschnitt}` : ", noch keine Noten") +
      (s.schule.naechstePruefung
        ? `, nächste Prüfung „${s.schule.naechstePruefung.titel}" (${s.schule.naechstePruefung.fachName}) in ${s.schule.naechstePruefung.inTagen} Tag(en)`
        : "") + "."
  );
  zeilen.push(`Lernen: ${s.lernen.heuteFaelligeKarten} Karten heute fällig, ${s.lernen.kartenImTraining} im Training.`);
  if (s.finanzen) {
    zeilen.push(`Finanzen (Freigabe erteilt): Monatsbilanz ${Math.round(s.finanzen.monatsBilanz)} CHF.`);
  }
  if (s.gesundheit) {
    const g = s.gesundheit;
    const teile = [
      g.wasserHeuteMl ? `${(g.wasserHeuteMl / 1000).toFixed(1)} L Wasser heute` : null,
      g.letzterSchlafMin ? `letzter Schlaf ${Math.floor(g.letzterSchlafMin / 60)}h${String(g.letzterSchlafMin % 60).padStart(2, "0")}` : null,
      g.letztesGewichtKg ? `${g.letztesGewichtKg.toFixed(1)} kg` : null,
    ].filter(Boolean);
    if (teile.length) zeilen.push(`Gesundheit (Freigabe erteilt): ${teile.join(", ")}.`);
  }
  zeilen.push(
    `Alltag: ${s.alltag.termineHeute} Termine heute, ${s.alltag.offeneTodos} To-Dos, ` +
      `Gewohnheiten ${s.alltag.habitsErledigt}/${s.alltag.habitsGesamt}, ${s.alltag.offeneZiele} aktive Ziele.`
  );
  zeilen.push(`Wissen: ${s.wissen.notizen} Notizen, ${s.wissen.offeneAufgabenInNotizen} Aufgaben in Notizen.`);
  zeilen.push(`System: Cloud-Backup ${s.system.backupAktiv ? "aktiv" : "NICHT aktiv"}.`);
  return zeilen.join("\n");
}
