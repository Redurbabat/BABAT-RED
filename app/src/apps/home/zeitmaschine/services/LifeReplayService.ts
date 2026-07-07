import type { DB } from "../../../../database/schema";
import { leseRedOs } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * ⏳ Life Replay / Zeitmaschine — „Zeig mir alles aus dem März" (Nutzer-Vision
 * #2 & #6). Rekonstruiert ein Zeitfenster aus ALLEN nicht-privaten Daten:
 * Notizen, Gewohnheiten, Finanzen, Termine, Ziele. Rein abgeleitet, lokal.
 * Privat & AUSGESCHLOSSEN: Tagebuch (db.tagebuch), Tresor (Passwörter),
 * Intima (redOs.intima). Diese tauchen im Replay NIE auf.
 * ============================================================ */

export interface ReplayEreignis {
  datum: string;      // YYYY-MM-DD
  icon: string;
  text: string;
  quelle: string;     // Kategorie-Label
  tab: string;        // Sprungziel
}

export interface ReplayMonat {
  jahr: number;
  monat: number;                 // 1..12
  label: string;                 // „Juli 2026"
  ereignisse: ReplayEreignis[];  // absteigend nach Datum
  proTag: Map<string, ReplayEreignis[]>;
  zusammenfassung: { icon: string; label: string; anzahl: number }[];
}

const MONATE = ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
const iso10 = (s: string | undefined) => (s || "").slice(0, 10);

export function baueReplay(db: DB, jahr: number, monat: number): ReplayMonat {
  const mm = String(monat).padStart(2, "0");
  const prefix = `${jahr}-${mm}`;
  const imMonat = (datum: string) => iso10(datum).startsWith(prefix);
  const ev: ReplayEreignis[] = [];

  // 📝 Notizen (erstellt) — Tagebuch/Tresor/Intima liegen NICHT in redOs.notizen
  for (const n of leseRedOs(db).notizen) {
    if (n.vorlage) continue;
    if (imMonat(n.erstellt)) ev.push({ datum: iso10(n.erstellt), icon: "📝", text: `Notiz angelegt: „${n.titel}"`, quelle: "Wissen", tab: "wissen" });
    else if (imMonat(n.geaendert) && iso10(n.geaendert) !== iso10(n.erstellt)) ev.push({ datum: iso10(n.geaendert), icon: "✏️", text: `Notiz bearbeitet: „${n.titel}"`, quelle: "Wissen", tab: "wissen" });
  }

  // ✅ Gewohnheiten (Checks im Monat)
  for (const g of db.gewohnheiten || []) {
    for (const d of g.checks || []) {
      if (imMonat(d)) ev.push({ datum: iso10(d), icon: g.ico || "✅", text: `Erledigt: ${g.name}`, quelle: "Gewohnheit", tab: "gewohnheiten" });
    }
  }

  // 💰 Finanzen
  for (const f of db.finanzen?.eintraege || []) {
    if (imMonat(f.date)) ev.push({ datum: iso10(f.date), icon: f.typ === "ein" ? "💰" : "💸", text: `${f.typ === "ein" ? "+" : "−"}${Math.abs(f.betrag)} · ${f.kat}${f.note ? " · " + f.note : ""}`, quelle: "Finanzen", tab: "finanzen" });
  }

  // 📅 Termine
  for (const k of db.kalender || []) {
    if (imMonat(k.date)) ev.push({ datum: iso10(k.date), icon: "📅", text: `Termin: ${k.title}${k.ort ? " · " + k.ort : ""}`, quelle: "Kalender", tab: "kalender" });
  }

  // 🎯 Ziele (angelegt)
  for (const z of db.ziele || []) {
    if (imMonat(z.date)) ev.push({ datum: iso10(z.date), icon: "🎯", text: `Ziel gesetzt: ${z.txt}`, quelle: "Ziele", tab: "ziele" });
  }

  ev.sort((a, b) => (a.datum < b.datum ? 1 : a.datum > b.datum ? -1 : 0));

  const proTag = new Map<string, ReplayEreignis[]>();
  for (const e of ev) { const arr = proTag.get(e.datum); if (arr) arr.push(e); else proTag.set(e.datum, [e]); }

  const zMap = new Map<string, { icon: string; anzahl: number }>();
  for (const e of ev) { const c = zMap.get(e.quelle) || { icon: e.icon, anzahl: 0 }; c.anzahl += 1; zMap.set(e.quelle, c); }
  const zusammenfassung = [...zMap.entries()].map(([label, v]) => ({ icon: v.icon, label, anzahl: v.anzahl })).sort((a, b) => b.anzahl - a.anzahl);

  return { jahr, monat, label: `${MONATE[monat - 1]} ${jahr}`, ereignisse: ev, proTag, zusammenfassung };
}
