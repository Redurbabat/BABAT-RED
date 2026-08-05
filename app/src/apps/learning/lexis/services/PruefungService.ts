/* 🎓 RED Lexis Wortschatz-Check (CEFR-Niveaustufen A1-C2; LEXIS-AUFTRAG P0.7:
 * ehrlicher Name — geprüft wird Wortschatz, kein volles Sprachniveau).
 * Bewusst ehrlich: KEINE offizielle Goethe/telc-Zertifizierung — ein eigener,
 * ZUFÄLLIG aus dem PERSÖNLICHEN Wörterbuch gezogener Check (Multiple-Choice +
 * Lückentext; Fisher-Yates-Shuffle unten), damit er ohne Internet/KI
 * funktioniert und exakt zum eigenen Lernstand passt. */

import type { DB, LexisNiveau, LexisPruefungErgebnis, LexisWort } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { lex, leseLexis } from "./LexisService";

export type PruefungsFrage =
  | { typ: "wahl"; wort: LexisWort; optionen: string[]; korrekt: string }
  | { typ: "luecke"; wort: LexisWort; satz: string; korrekt: string };

const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** Reicht das Wörterbuch für eine Prüfung im gewählten Niveau? (min. 8 Wörter) */
export function pruefungMoeglich(woerter: LexisWort[], niveau: LexisNiveau): boolean {
  return woerter.filter((w) => w.niveau === niveau).length >= 8;
}

/** Erzeugt einen ZUFÄLLIG aus dem Wörterbuch gezogenen Check (P0: Doku an die
 * Realität angepasst — Math.random-Shuffle war nie deterministisch):
 * Lückentext für Wörter mit Beispielsatz, sonst Multiple-Choice
 * (3 Distraktoren aus demselben Niveau, sonst Rest-Wörterbuch). */
export function generierePruefung(woerter: LexisWort[], niveau: LexisNiveau, anzahl = 15): PruefungsFrage[] {
  const pool = shuffle(woerter.filter((w) => w.niveau === niveau)).slice(0, anzahl);
  const distraktorPool = woerter.filter((w) => w.niveau === niveau);
  const restPool = woerter;
  return pool.map((w): PruefungsFrage => {
    if (w.bsp && w.bsp.toLowerCase().includes(w.wort.toLowerCase())) {
      const re = new RegExp(w.wort.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      return { typ: "luecke", wort: w, satz: w.bsp.replace(re, "____"), korrekt: w.wort };
    }
    const quelle = distraktorPool.length >= 4 ? distraktorPool : restPool;
    const falsche = shuffle(quelle.filter((x) => x.id !== w.id)).slice(0, 3).map((x) => x.uebers);
    return { typ: "wahl", wort: w, optionen: shuffle([w.uebers, ...falsche]), korrekt: w.uebers };
  });
}

/** Antwort prüfen (Lückentext: tolerant gegenüber Groß-/Kleinschreibung + Leerraum). */
export function antwortRichtig(frage: PruefungsFrage, antwort: string): boolean {
  const norm = (s: string) => s.trim().toLowerCase().normalize("NFC");
  return norm(antwort) === norm(frage.korrekt);
}

const BESTEHENS_QUOTE = 0.7;

export function speicherePruefungsErgebnis(sprache: string, niveau: LexisNiveau, richtig: number, gesamt: number, dauerSek: number) {
  return (db: DB) => {
    const l = lex(db);
    if (!Array.isArray(l.pruefungen)) l.pruefungen = [];
    const ergebnis: LexisPruefungErgebnis = {
      id: uid(), datum: new Date().toISOString(), sprache, niveau, richtig, gesamt, dauerSek,
      bestanden: gesamt > 0 && richtig / gesamt >= BESTEHENS_QUOTE,
    };
    l.pruefungen.unshift(ergebnis);
    if (l.pruefungen.length > 50) l.pruefungen = l.pruefungen.slice(0, 50);
  };
}

export function pruefungsVerlauf(db: DB, sprache?: string): LexisPruefungErgebnis[] {
  const l = leseLexis(db);
  return (l.pruefungen ?? []).filter((p) => !sprache || p.sprache === sprache);
}
