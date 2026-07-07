/* 📡 RED LEXIS — Wort-Scanner (Vision 2.0, Säule 15 „RED Ecosystem").
 *
 * Nutzer-Vision wörtlich: „Wenn du einen Artikel liest, erkennt RED
 * automatisch unbekannte Wörter und fügt sie deinem Lernplan hinzu."
 * Der Scanner liest die WISSENS-NOTIZEN (redOs.notizen) und matcht sie
 * gegen die 11'000+ Lemmata des Basis-Lexikons.
 *
 * Privatsphäre (harte Regel): NUR redOs.notizen — Tagebuch und
 * Passwort-Tresor werden hier NIE gelesen, wie bei allen Agenten.
 *
 * Gegen False-Positives (KU/DE-Homographen wie „mal", „dar", „gel"
 * würden sonst jede deutsche Notiz fluten) arbeitet der Scanner
 * konservativ auf zwei Ebenen:
 *  1. Notiz-Ebene: nur Notizen mit kurdischer Evidenz (mind. ein
 *     Hawar-Sonderzeichen ê î û ş ç) werden überhaupt gescannt.
 *  2. Lemma-Ebene: Lemma ≥ 3 Zeichen, mit deutscher Übersetzung,
 *     nicht auf der DE-Stoppwortliste (für gemischte Notizen). */

import type { DB } from "../../../../database/schema";
import { leseRedOs } from "../../../../features/wissen/services/WissenService";
import type { LexikonEintrag } from "./LexikonService";

export type ScanFund = {
  eintrag: LexikonEintrag;
  notizId: string;
  notizTitel: string;
};

/** Kurdische Evidenz: Hawar-Sonderzeichen im Text. */
const HAT_HAWAR = /[êîûşçÊÎÛŞÇ]/;

/* Häufige deutsche Wörter, die auch als Kurmancî-Lemmata existieren können
 * (Lehnwörter/Homographen) — in gemischten Notizen nie als Fund werten. */
const DE_STOPP = new Set([
  "der", "die", "das", "und", "ist", "ich", "wir", "sie", "mit", "von", "aus",
  "bei", "nach", "was", "wer", "wie", "auch", "noch", "schon", "aber", "oder",
  "dann", "denn", "wenn", "als", "nur", "man", "kann", "hat", "war", "sind",
  "haben", "nicht", "eine", "einer", "einem", "einen", "dem", "den", "des",
  "für", "über", "unter", "vor", "bis", "per", "pro", "sein", "ihr", "ihre",
  "mein", "dein", "alle", "viel", "mehr", "sehr", "gut", "neu", "alt",
  "mal", "dar", "gel", "tag", "zeit", "jahr", "name", "art", "land", "stadt",
  "haus", "wasser", "essen", "brot", "hotel", "sport", "auto", "bank", "plan",
]);

const norm = (s: string) => s.toLowerCase().normalize("NFC");

/** Text in Wort-Tokens zerlegen (Unicode-Buchstaben inkl. Hawar). */
function tokens(text: string): string[] {
  return norm(text).split(/[^\p{L}\p{M}]+/u).filter(Boolean);
}

/** Notizen gegen das Basis-Lexikon scannen. Liefert unbekannte Wörter
 * (noch nicht im persönlichen Wörterbuch), dedupliziert, max. `kappe`. */
export function scanneNotizen(db: DB, eintraege: LexikonEintrag[], kappe = 30): ScanFund[] {
  if (!eintraege.length) return [];

  // Lemma-Index (nur lernbare, konservativ gefilterte Einträge)
  const index = new Map<string, LexikonEintrag>();
  for (const e of eintraege) {
    const lemma = norm(e.w);
    if (lemma.length < 3) continue;
    if (!e.ue.length) continue;              // ohne DE-Übersetzung nicht lernbar
    if (DE_STOPP.has(lemma)) continue;
    if (/\s/.test(lemma)) continue;          // Mehrwort-Lemmata: Token-Match unmöglich
    if (!index.has(lemma)) index.set(lemma, e);
  }

  // Bereits Gelerntes/Übernommenes ausschließen
  const drin = new Set(
    (db.redOs?.lexis?.sprachen["kurmanci"]?.woerter ?? []).map((w) => norm(w.wort)),
  );

  const funde: ScanFund[] = [];
  const gefunden = new Set<string>();
  for (const n of leseRedOs(db).notizen) {
    if (n.vorlage) continue;                 // Templates sind kein Lesestoff
    const text = `${n.titel}\n${n.inhalt}`;
    if (!HAT_HAWAR.test(text)) continue;     // keine kurdische Evidenz → überspringen
    for (const t of tokens(text)) {
      if (gefunden.has(t) || drin.has(t)) continue;
      const e = index.get(t);
      if (!e) continue;
      gefunden.add(t);
      funde.push({ eintrag: e, notizId: n.id, notizTitel: n.titel || "(ohne Titel)" });
      if (funde.length >= kappe) return funde;
    }
  }
  return funde;
}
