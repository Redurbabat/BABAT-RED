import type { DB, KalenderEvent } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import type { EinkaufPos, Rezept as PlanRezept } from "../data/ernaehrungsplan";
import { type Tageseintrag, hauptmahlzeiten } from "./ErnaehrungService";

/* ============================================================
 * 🍽 ErnaehrungBridge — Übernahme des Plans in die Nutzer-Daten
 * (Kalender, Einkaufsliste, Rezepte). Jede Funktion ist ein
 * deduplizierender Mutator `(db) => void` (Muster addEvent/addEinkauf).
 * Kalender-Events tragen die stabile Id `mahlzeit_<datum>` → kein
 * Doppel bei erneutem Übernehmen; sie bleiben normal editier-/löschbar.
 * ============================================================ */

const KAT_NAME = "🍽 Ernährung";
const KAT_COLOR = "#dd7f6e";

function ensureKat(db: DB): string {
  let k = db.kategorien.find((c) => c.name === KAT_NAME);
  if (!k) { k = { id: uid(), name: KAT_NAME, color: KAT_COLOR }; db.kategorien.push(k); }
  return k.id;
}

export function eventIdFuer(datum: string): string { return `mahlzeit_${datum}`; }

/** Tage, die noch NICHT im Kalender stehen (für die Zählung im Toast). */
export function neueKalenderTage(db: DB, tage: Tageseintrag[]): Tageseintrag[] {
  const drin = new Set(db.kalender.map((e) => e.id));
  return tage.filter((t) => !drin.has(eventIdFuer(t.datum)));
}

/** Mahlzeiten der Tage als Kalender-Termine übernehmen (dedupliziert). */
export function mahlzeitenInKalender(tage: Tageseintrag[]) {
  return (db: DB) => {
    const katId = ensureKat(db);
    const drin = new Set(db.kalender.map((e) => e.id));
    for (const t of tage) {
      const id = eventIdFuer(t.datum);
      if (drin.has(id)) continue;
      const haupt = hauptmahlzeiten(t.tag);
      const note = [
        ...t.tag.mahlzeiten.map((m) => `${m.position}: ${m.name}${m.kcal ? ` (${m.kcal} kcal)` : ""}`),
        `Fokus: ${t.tag.fokus}`,
        `Tag ${t.tag.tag}/14 · ${Math.round(t.tag.summe.kcal)} kcal · ${Math.round(t.tag.summe.protein)} g Protein`,
      ].join("\n");
      const ev: KalenderEvent = {
        id, title: `🍽 ${haupt.map((m) => m.name).join(" · ")}`.slice(0, 140),
        date: t.datum, endDate: "", time: "", endTime: "",
        ort: "", catId: katId, recur: "none", recurUntil: "", note,
      };
      db.kalender.push(ev);
      drin.add(id);
    }
  };
}

function einkaufKey(name: string): string { return name.trim().toLowerCase(); }
function mengeText(p: EinkaufPos): string { return `${p.menge} ${p.einheit}`.trim(); }

/** Einkaufs-Positionen, die noch NICHT auf der Liste stehen. */
export function neueEinkauf(db: DB, positionen: EinkaufPos[]): EinkaufPos[] {
  const drin = new Set(db.einkaufsliste.map((e) => einkaufKey(e.name)));
  return positionen.filter((p) => !drin.has(einkaufKey(p.name)));
}

/** Positionen, die schon (als Plan-Eintrag) auf der Liste stehen, aber mit anderer Menge
 *  (z. B. Woche A→B: gleicher Name, andere 7-Tage-Menge). */
export function geaenderteEinkauf(db: DB, positionen: EinkaufPos[]): EinkaufPos[] {
  return positionen.filter((p) => {
    const vorhanden = db.einkaufsliste.find((e) => einkaufKey(e.name) === einkaufKey(p.name) && e.kat === KAT_NAME && !e.done);
    return !!vorhanden && vorhanden.menge !== mengeText(p);
  });
}

/** Wochen-Einkauf auf die RED-Einkaufsliste übernehmen: neue Zutaten anlegen,
 *  Mengen eigener (offener) Plan-Einträge auf die aktive Woche auffrischen.
 *  Nutzer-Einträge (andere Kategorie) und schon erledigte werden NIE verändert. */
export function einkaufAufListe(positionen: EinkaufPos[]) {
  return (db: DB) => {
    for (const p of positionen) {
      const key = einkaufKey(p.name);
      const vorhanden = db.einkaufsliste.find((e) => einkaufKey(e.name) === key);
      if (vorhanden) {
        if (vorhanden.kat === KAT_NAME && !vorhanden.done) vorhanden.menge = mengeText(p);
        continue;
      }
      db.einkaufsliste.push({ id: uid(), name: p.name, menge: mengeText(p), kat: KAT_NAME, done: false });
    }
  };
}

/** Rezepte, die noch NICHT in RED Rezepte sind. */
export function neueRezepte(db: DB, rezepte: PlanRezept[]): PlanRezept[] {
  const drin = new Set(db.rezepte.map((r) => r.name.trim().toLowerCase()));
  return rezepte.filter((r) => !drin.has(r.name.trim().toLowerCase()));
}

/** Die 18 Plan-Rezepte in RED Rezepte übernehmen (dedupliziert). */
export function rezepteUebernehmen(rezepte: PlanRezept[]) {
  return (db: DB) => {
    const drin = new Set(db.rezepte.map((r) => r.name.trim().toLowerCase()));
    for (const r of rezepte) {
      const key = r.name.trim().toLowerCase();
      if (drin.has(key)) continue;
      db.rezepte.push({
        id: uid(), name: r.name, kat: r.kategorie, port: "1", zeit: "",
        zutaten: r.zutaten.join("\n"),
        anleitung: `${r.zubereitung}\n\nMakros/Portion: ${r.kcal} kcal · ${r.protein} g Protein · ${r.kh} g KH · ${r.fett} g Fett`,
      });
      drin.add(key);
    }
  };
}
