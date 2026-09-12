import type { DB, LifeScoreTag } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";
import { WASSER_ZIEL_ML } from "../../../health/gesundheit/services/GesundheitKonstanten";

/* ============================================================
 * 🏆 RED Life Score — RED Universe Stufe 1.
 * Ein täglicher Punktestand (0–100) aus ECHTEN lokalen App-Daten:
 * Gewohnheiten, Produktivität, Lernen, Gesundheit, Finanzen, Wissen.
 * Regeln:
 *  - Deterministisch (kein Zufall) und zu 100 % lokal berechnet.
 *  - Bereiche ohne Daten liefern null und werden aus der Gewichtung
 *    genommen — keine Strafe fürs Nicht-Erfassen.
 *  - Eine spätere KI darf nur FORMULIEREN, nie rechnen (CoreSnapshot-
 *    Muster). Doku: docs/RED_LIFE_SCORE.md
 * ============================================================ */

export interface LifeScoreTeil {
  id: string;
  ico: string;
  label: string;
  gewicht: number;
  /** 0–100 oder null = keine Daten vorhanden. */
  wert: number | null;
  detail: string;
}

export interface LifeScoreErgebnis {
  score: number | null; // null = noch gar keine Daten
  teile: LifeScoreTeil[];
  stufe: { label: string; farbe: string; ico: string };
  /** Ehrlichkeit (Nachtschicht Block 1): wie viele der Kategorien haben Daten? */
  aktiv: number;
  gesamt: number;
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/* Die Farbe steht als SCHRIFT in der Oberfläche. Fest verdrahtete Töne fielen
 * im Hellmodus durch (gemessene 2,94 : 1 für #f76707 auf Weiss) — deshalb die
 * Marken, die je eine helle und eine dunkle Fassung haben. */
export function lifeScoreStufe(score: number | null) {
  if (score === null) return { label: "Noch keine Daten", farbe: "var(--red-text-muted)", ico: "🌱" };
  if (score >= 80) return { label: "Ausgezeichnet", farbe: "var(--red-ink-gut)", ico: "🏆" };
  if (score >= 65) return { label: "Stark", farbe: "var(--red-ink-gut)", ico: "💪" };
  if (score >= 50) return { label: "Solide", farbe: "var(--red-ink-warn)", ico: "🙂" };
  return { label: "Aufbau-Tag", farbe: "var(--red-ink-schlecht)", ico: "🌱" };
}

/* ===== Bereichs-Berechnungen (alle: DB rein, Teil raus) ===== */

function teilGewohnheiten(db: DB, heute: string): LifeScoreTeil {
  const gwh = db.gewohnheiten || [];
  if (!gwh.length) return { id: "habits", ico: "🏅", label: "Gewohnheiten", gewicht: 20, wert: null, detail: "keine Gewohnheiten angelegt" };
  const done = gwh.filter((g) => (g.checks || []).includes(heute)).length;
  return {
    id: "habits", ico: "🏅", label: "Gewohnheiten", gewicht: 20,
    wert: clamp((done / gwh.length) * 100),
    detail: `${done}/${gwh.length} heute erledigt`,
  };
}

function teilProduktivitaet(db: DB, heute: string): LifeScoreTeil {
  const todos = db.todos || [];
  const has = db.hausaufgaben || [];
  const offen = todos.filter((t) => !t.done).length;
  const done = todos.filter((t) => t.done).length;
  const ueberfaellig = has.filter((h) => !h.done && h.faellig && h.faellig < heute).length;
  if (!todos.length && !has.length) {
    return { id: "produktiv", ico: "📅", label: "Produktivität", gewicht: 20, wert: null, detail: "keine Aufgaben erfasst" };
  }
  const basis = todos.length ? (done / (done + offen)) * 100 : 70;
  const wert = clamp(basis - ueberfaellig * 15);
  const detail = [
    todos.length ? `${done}/${todos.length} To-Dos` : null,
    ueberfaellig ? `${ueberfaellig} Hausaufgabe(n) überfällig` : "keine überfälligen Hausaufgaben",
  ].filter(Boolean).join(" · ");
  return { id: "produktiv", ico: "📅", label: "Produktivität", gewicht: 20, wert, detail };
}

function teilLernen(db: DB, heute: string): LifeScoreTeil {
  const karten = db.flashcards || [];
  const faellig = karten.filter((k) => k.srsFaellig && k.srsFaellig <= heute).length;
  const elStreak = db.elektriker?.streak || 0;
  // Sprach-Streak kommt jetzt aus RED Lexis (Altbestand als Fallback)
  const lexisStreak = Object.values(db.redOs?.lexis?.sprachen ?? {})
    .reduce((m, sp) => Math.max(m, sp?.streak ?? 0), 0);
  const spStreak = Math.max(lexisStreak, db.sprachen?.de?.streak || 0);
  const hatDaten = karten.length > 0 || elStreak > 0 || spStreak > 0;
  if (!hatDaten) return { id: "lernen", ico: "📚", label: "Lernen", gewicht: 20, wert: null, detail: "keine Lerndaten" };
  // Wenige fällige Karten = auf Kurs; Streaks geben Bonus.
  const kartenScore = karten.length ? clamp(100 - faellig * 12) : 60;
  const streakBonus = Math.min(20, (elStreak + spStreak) * 2);
  return {
    id: "lernen", ico: "📚", label: "Lernen", gewicht: 20,
    wert: clamp(kartenScore * 0.8 + streakBonus),
    detail: `${faellig} Karte(n) fällig · 🔥 Streaks: Elektriker ${elStreak}, Lexis ${spStreak}`,
  };
}

function teilGesundheit(db: DB, heute: string, gestern: string): LifeScoreTeil {
  const g = db.gesundheit;
  const schlaf = (g?.schlaf || []).find((s) => s.date === heute || s.date === gestern);
  const wasserMl = (g?.wasser || []).filter((w) => w.date === heute).reduce((s, w) => s + w.ml, 0);
  if (!schlaf && !wasserMl) return { id: "health", ico: "❤️", label: "Gesundheit", gewicht: 15, wert: null, detail: "heute nichts erfasst" };
  const werte: number[] = [];
  const details: string[] = [];
  if (schlaf) {
    const min = ((schlaf.aufH * 60 + schlaf.aufM) - (schlaf.einH * 60 + schlaf.einM) + 1440) % 1440;
    const h = min / 60;
    // 7–9 h = voll; pro Stunde Abweichung -25.
    const abw = h < 7 ? 7 - h : h > 9 ? h - 9 : 0;
    werte.push(clamp(100 - abw * 25));
    details.push(`Schlaf ${h.toFixed(1)} h`);
  }
  if (wasserMl) {
    werte.push(clamp((wasserMl / WASSER_ZIEL_ML) * 100));
    details.push(`Wasser ${(wasserMl / 1000).toFixed(1)} l`);
  }
  return {
    id: "health", ico: "❤️", label: "Gesundheit", gewicht: 15,
    wert: clamp(werte.reduce((s, w) => s + w, 0) / werte.length),
    detail: details.join(" · "),
  };
}

function teilFinanzen(db: DB, jetzt: Date): LifeScoreTeil {
  const alle = db.finanzen?.eintraege || [];
  if (!alle.length) return { id: "finanzen", ico: "💰", label: "Finanzen", gewicht: 15, wert: null, detail: "keine Einträge" };
  const mStart = iso(new Date(jetzt.getFullYear(), jetzt.getMonth(), 1));
  const monat = alle.filter((e) => e.date >= mStart);
  const ein = monat.filter((e) => e.typ === "ein").reduce((s, e) => s + e.betrag, 0);
  const aus = monat.filter((e) => e.typ === "aus").reduce((s, e) => s + e.betrag, 0);
  let wert = ein - aus >= 0 ? 80 : 40;
  let budgetText = "";
  const budget = db.finanzen?.budget || 0;
  if (budget > 0) {
    const tageImMonat = new Date(jetzt.getFullYear(), jetzt.getMonth() + 1, 0).getDate();
    const anteilMonat = jetzt.getDate() / tageImMonat;
    const imRahmen = aus <= budget * anteilMonat * 1.1; // 10 % Toleranz
    wert += imRahmen ? 20 : -20;
    budgetText = imRahmen ? " · Budget auf Kurs" : " · über Budget-Tempo";
  }
  return {
    id: "finanzen", ico: "💰", label: "Finanzen", gewicht: 15,
    wert: clamp(wert),
    detail: `Monat: ${ein - aus >= 0 ? "+" : ""}${(ein - aus).toFixed(0)} CHF${budgetText}`,
  };
}

function teilWissen(db: DB, heute: string): LifeScoreTeil {
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  if (!notizen.length) return { id: "wissen", ico: "🧠", label: "Wissen", gewicht: 10, wert: null, detail: "noch keine Notizen" };
  const letzte = notizen.reduce((max, n) => (n.geaendert > max ? n.geaendert : max), "");
  const letztesDatum = letzte.slice(0, 10);
  const tageHer = Math.max(0, Math.round((Date.parse(heute) - Date.parse(letztesDatum)) / 86400000));
  const wert = tageHer === 0 ? 100 : tageHer <= 2 ? 75 : tageHer <= 7 ? 55 : 30;
  return {
    id: "wissen", ico: "🧠", label: "Wissen", gewicht: 10,
    wert,
    detail: tageHer === 0 ? "heute am Second Brain gearbeitet" : `letzte Notiz vor ${tageHer} Tag(en)`,
  };
}

function teilZiele(db: DB): LifeScoreTeil {
  const offene = (db.ziele || []).filter((z) => !z.done);
  if (!offene.length) {
    const erledigt = (db.ziele || []).filter((z) => z.done).length;
    return {
      id: "ziele", ico: "🎯", label: "Ziele", gewicht: 10,
      wert: erledigt ? 100 : null,
      detail: erledigt ? `alle ${erledigt} Ziele erreicht` : "keine Ziele angelegt",
    };
  }
  // Fortschritt = Ø aus Prozent + erledigten Meilensteinen der offenen Ziele.
  const werte = offene.map((z) => {
    const ms = z.milestones || [];
    const msPct = ms.length ? (ms.filter((m) => m.done).length / ms.length) * 100 : null;
    return msPct === null ? z.pct : (z.pct + msPct) / 2;
  });
  const schnitt = werte.reduce((s, w) => s + w, 0) / werte.length;
  return {
    id: "ziele", ico: "🎯", label: "Ziele", gewicht: 10,
    wert: clamp(schnitt),
    detail: `${offene.length} aktive${offene.length === 1 ? "s" : ""} Ziel${offene.length === 1 ? "" : "e"} · Ø ${Math.round(schnitt)} % Fortschritt`,
  };
}

/* ===== Gesamt ===== */

export function berechneLifeScore(db: DB, jetzt = new Date()): LifeScoreErgebnis {
  const heute = iso(jetzt);
  const gestern = iso(new Date(jetzt.getTime() - 86400000));
  const teile = [
    teilGewohnheiten(db, heute),
    teilProduktivitaet(db, heute),
    teilLernen(db, heute),
    teilGesundheit(db, heute, gestern),
    teilFinanzen(db, jetzt),
    teilWissen(db, heute),
    teilZiele(db),
  ];
  const mitDaten = teile.filter((t) => t.wert !== null);
  // EHRLICHER Score (Nachtschicht Block 1): leere Kategorien fließen als 0 in den
  // gewichteten Durchschnitt ein — vorher wurden sie gefiltert, und EINE aktive
  // Kategorie mit 100 ergab einen Fake-Gesamt-100. null bleibt nur, wenn GAR
  // keine Kategorie Daten hat (frischer Nutzer).
  const gewichtGesamt = teile.reduce((s, t) => s + t.gewicht, 0);
  const score = mitDaten.length
    ? clamp(teile.reduce((s, t) => s + (t.wert ?? 0) * t.gewicht, 0) / gewichtGesamt)
    : null;
  return { score, teile, stufe: lifeScoreStufe(score), aktiv: mitDaten.length, gesamt: teile.length };
}

/** Mutator: heutigen Score in DB.redOs.lifeScore speichern (1 Eintrag/Tag, max. 60). */
export function speichereLifeScoreHeute(jetzt = new Date()) {
  return (db: DB) => {
    const ergebnis = berechneLifeScore(db, jetzt);
    if (ergebnis.score === null) return;
    const r = ros(db);
    if (!r.lifeScore) r.lifeScore = [];
    const heute = iso(jetzt);
    const teile: Record<string, number> = {};
    for (const t of ergebnis.teile) if (t.wert !== null) teile[t.id] = t.wert;
    const eintrag: LifeScoreTag = { datum: heute, score: ergebnis.score, teile };
    const idx = r.lifeScore.findIndex((e) => e.datum === heute);
    if (idx >= 0) r.lifeScore[idx] = eintrag;
    else r.lifeScore = [...r.lifeScore, eintrag].sort((a, b) => a.datum.localeCompare(b.datum)).slice(-60);
  };
}

/** Verlauf lesen (ohne Mutation), älteste zuerst. */
export function lifeScoreVerlauf(db: DB): LifeScoreTag[] {
  return leseRedOs(db).lifeScore ?? [];
}
