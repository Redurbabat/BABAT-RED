import type { DB } from "../../../../database/schema";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";
import { verbucheItemAntwort } from "../../lexis/services/LernItemService";

/* 📸 RED Foto-Vokabeln (Welle L1) — Wörter mit ECHTEN Fotos lernen.
 *
 * Zwei-Schichten-Muster wie LexikonService:
 *  - Schicht 1 (gross, read-only): public/lernbilder/woerter.json + die
 *    Foto-Assets (<id>.jpg, 480px, Wikipedia/Wikimedia Commons inkl.
 *    Lizenz/Urheber je Bild). Lazy per fetch, Modul-Cache — NIE in die DB.
 *  - Schicht 2 (klein, persönlich): db.redOs.fotoVokabeln = nur Fortschritt
 *    (gelernt-Ids + Quiz-Zähler), selbstheilend. */

export interface FotoWort {
  id: string;
  wort: string;        // Deutsch mit Artikel ("das Haus") bzw. Verb ("lachen")
  fr: string;
  en: string;
  ku?: string;         // Kurmancî aus dem RED-Lexikon (wo vorhanden)
  kategorie: string;
  beschreibung?: string;
  lizenz?: string;     // Bild-Lizenz (Wikimedia Commons)
  urheber?: string;    // Bild-Urheber (Attribution)
}

export const FOTO_KATEGORIEN: { id: string; label: string }[] = [
  { id: "zuhause", label: "🏠 Zuhause" },
  { id: "natur", label: "🌳 Natur" },
  { id: "tiere", label: "🐾 Tiere" },
  { id: "essen", label: "🍽 Essen" },
  { id: "koerper", label: "👤 Körper" },
  { id: "kleidung", label: "👕 Kleidung" },
  { id: "stadt", label: "🏙 Stadt & Verkehr" },
  { id: "alltag", label: "🎒 Alltag" },
  { id: "werkzeug", label: "🔧 Werkzeug & Elektro" },
  { id: "verben", label: "🏃 Tätigkeiten" },
  { id: "menschen", label: "👪 Menschen" },
];

type FotoDatei = { stand: string; quelle: string; eintraege: FotoWort[] };

/* Modul-Cache: eine Fetch-Runde pro Session (Muster LexikonService). */
let cache: FotoDatei | null = null;
let laufend: Promise<FotoDatei | null> | null = null;

export function ladeFotoWoerter(): Promise<FotoDatei | null> {
  if (cache) return Promise.resolve(cache);
  if (laufend) return laufend;
  laufend = fetch("lernbilder/woerter.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((d: FotoDatei | null) => {
      if (d && Array.isArray(d.eintraege)) { cache = d; return d; }
      return null;
    })
    .catch(() => null)
    .finally(() => { laufend = null; });
  return laufend;
}

/** Relative Foto-URL (Basis /react/ übernimmt der Browser wie beim Lexikon). */
export function fotoUrl(id: string): string {
  return `lernbilder/${id}.jpg`;
}

/* ---------- Schicht 2: persönlicher Fortschritt (selbstheilend) ---------- */

function leereWerte() {
  return { gelernt: [] as string[], richtig: 0, falsch: 0 };
}

export function leseFotoFortschritt(db: DB): { gelernt: string[]; richtig: number; falsch: number } {
  const r = leseRedOs(db);
  const f = r.fotoVokabeln;
  if (!f) return leereWerte();
  return {
    gelernt: Array.isArray(f.gelernt) ? f.gelernt : [],
    richtig: typeof f.richtig === "number" ? f.richtig : 0,
    falsch: typeof f.falsch === "number" ? f.falsch : 0,
  };
}

function inPlace(db: DB) {
  const r = ros(db);
  if (!r.fotoVokabeln || !Array.isArray(r.fotoVokabeln.gelernt)) r.fotoVokabeln = leereWerte();
  if (typeof r.fotoVokabeln.richtig !== "number") r.fotoVokabeln.richtig = 0;
  if (typeof r.fotoVokabeln.falsch !== "number") r.fotoVokabeln.falsch = 0;
  return r.fotoVokabeln;
}

/** Wort als gelernt markieren / Markierung entfernen (Toggle). */
export function toggleGelernt(id: string) {
  return (db: DB) => {
    const f = inPlace(db);
    const i = f.gelernt.indexOf(id);
    if (i >= 0) f.gelernt.splice(i, 1);
    else f.gelernt.push(id);
  };
}

/** Quiz-Antwort verbuchen. P1 (Auftrag §9): zusätzlich zum globalen Zähler
 * wird — wenn das Foto-Wort im persönlichen Kurmancî-Wörterbuch existiert —
 * der fertigkeits-spezifische Lernzustand geführt: Bild→Wort trainiert
 * Erkennen (recognition), Wort→Bild aktiven Abruf (recall). */
export function zaehleQuizAntwort(korrekt: boolean, fotoWort?: FotoWort, richtungBildWort?: boolean) {
  return (db: DB) => {
    const f = inPlace(db);
    if (korrekt) f.richtig += 1;
    else f.falsch += 1;
    if (!fotoWort?.ku) return;
    const ku = fotoWort.ku.toLowerCase();
    const w = (leseRedOs(db).lexis?.sprachen?.kurmanci?.woerter ?? []).find((x) => x.wort.toLowerCase() === ku);
    if (!w) return;
    verbucheItemAntwort(
      w.id,
      richtungBildWort ? "recognition" : "recall",
      richtungBildWort ? "ziel-basis" : "basis-ziel",
      korrekt ? 2 : 0, "foto", "kurmanci",
    )(db);
  };
}

/** Fisher-Yates (P1, Auftrag §9 — der frühere sort(random)-Trick mischt
 * nachweislich schief); optional seedbar für reproduzierbare Tests. */
export function mische<T>(arr: T[], zufall: () => number = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** N zufällige Quiz-Aufgaben: je 1 Ziel + 3 Ablenker — SEMANTISCH gewählt
 * (P1, Auftrag §9): bevorzugt gleiche Kategorie (ähnliche Schwierigkeit,
 * keine offensichtlich unpassenden Optionen), aufgefüllt aus dem Rest. */
export function baueQuizRunde(
  woerter: FotoWort[], anzahl: number, zufall: () => number = Math.random,
): { ziel: FotoWort; optionen: FotoWort[] }[] {
  if (woerter.length < 4) return [];
  const pool = mische(woerter, zufall).slice(0, anzahl);
  return pool.map((ziel) => {
    const gleicheKategorie = mische(woerter.filter((w) => w.id !== ziel.id && w.kategorie === ziel.kategorie), zufall);
    const rest = mische(woerter.filter((w) => w.id !== ziel.id && w.kategorie !== ziel.kategorie), zufall);
    const ablenker = [...gleicheKategorie, ...rest].slice(0, 3);
    return { ziel, optionen: mische([ziel, ...ablenker], zufall) };
  });
}
