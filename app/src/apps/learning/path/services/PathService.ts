import type { DB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { fsrsFaellige } from "../../recall/services/FsrsService";
import { anstehendePruefungen, noteSechsFortschritt } from "../../lernen/services/LernenService";
import { heutePlan } from "../../lexis/services/LexisService";
import { getNextRecommendedNodes } from "../../lexisgraph/services/LexisGraphService";

/* ============================================================
 * RED Path — die geführte Tages-Lern-Session.
 *
 * Reine ABLEITUNG aus den vorhandenen Daten (kein neuer Speicher):
 * fällige Recall-Karten, nahe Prüfungen, schwächstes Fach, LEXIS-Tagesziel —
 * priorisiert zu EINER „Heute"-Liste, jede Zeile mit Begründung. Nutzt die
 * bestehenden Services (FsrsService, LernenService, LexisService) wieder.
 * ============================================================ */

export type PathTyp = "pruefung" | "recall" | "fach" | "lexis" | "graph";
export type PathZiel = "recall" | "flashcards" | "pruefungscoach" | "schule" | "lexis" | "lexisgraph";

export interface PathSchritt {
  typ: PathTyp;
  icon: string;
  titel: string;
  grund: string;      // „warum jetzt?"
  zielTab: PathZiel;
  anzahl?: number;
  prio: number;       // kleiner = dringender (nur intern zum Sortieren)
}

/** Baut die priorisierte Tages-Session. Leeres Array = heute nichts Dringendes. */
export function baueTagesplan(db: DB, heute = iso(new Date())): PathSchritt[] {
  const schritte: PathSchritt[] = [];
  const karten = db.flashcards || [];

  // 1) Nahe Prüfung (Zeitdruck gewinnt)
  const pruefungen = anstehendePruefungen(db, heute);
  const naechste = pruefungen[0];
  if (naechste && naechste.inTagen <= 30) {
    schritte.push({
      typ: "pruefung",
      icon: "📝",
      titel: `${naechste.fachName}-Prüfung in ${naechste.inTagen} Tag${naechste.inTagen === 1 ? "" : "en"}`,
      grund: naechste.faelligImFach > 0
        ? `${naechste.faelligImFach} Karte${naechste.faelligImFach === 1 ? "" : "n"} im Fach fällig`
        : `${naechste.kartenImFach} Karten im Fach — jetzt üben`,
      zielTab: "pruefungscoach",
      anzahl: naechste.faelligImFach || naechste.kartenImFach,
      prio: naechste.inTagen <= 7 ? 0 : 2,
    });
  }

  // 2) Fällige Recall-Karten (der größte Lernhebel)
  const faellig = fsrsFaellige(karten, heute).length;
  if (faellig > 0) {
    schritte.push({
      typ: "recall",
      icon: "🧠",
      titel: `${faellig} Karte${faellig === 1 ? "" : "n"} wiederholen`,
      grund: "im FSRS-Scheduler heute fällig",
      zielTab: "recall",
      anzahl: faellig,
      prio: 1,
    });
  }

  // 3) Schwächstes Fach mit echten Noten (größte Lücke zur 6)
  const schwach = noteSechsFortschritt(db).find((f) => f.schnitt > 0 && f.luecke > 0);
  if (schwach) {
    schritte.push({
      typ: "fach",
      icon: "🎯",
      titel: `${schwach.name} stärken (Ø ${schwach.schnitt})`,
      grund: `größte Lücke zur 6: ${schwach.luecke}`,
      zielTab: "schule",
      prio: 3,
    });
  }

  // 4) LEXIS-Tagesziel (Vokabeln)
  const lex = heutePlan(db);
  const lexAnzahl = lex.neu.length + lex.wdh.length;
  if (lexAnzahl > 0) {
    schritte.push({
      typ: "lexis",
      icon: "📖",
      titel: `${lexAnzahl} Vokabel${lexAnzahl === 1 ? "" : "n"} lernen`,
      grund: lex.wdh.length > 0 ? `${lex.wdh.length} fällig · ${lex.neu.length} neu` : `${lex.neu.length} neue Wörter`,
      zielTab: "lexis",
      anzahl: lexAnzahl,
      prio: 4,
    });
  }

  // 5) Lern-Graph: der nächste freigeschaltete Baustein (LX-015)
  const empf = getNextRecommendedNodes(db, 1)[0];
  if (empf) {
    schritte.push({
      typ: "graph",
      icon: "🕸",
      titel: `Lern-Netz: ${empf.node.title}`,
      grund: "freigeschaltet — alle Voraussetzungen sitzen",
      zielTab: "lexisgraph",
      prio: 5,
    });
  }

  return schritte.sort((a, b) => a.prio - b.prio);
}

export interface PathStatus {
  schritte: number;
  faelligGesamt: number; // Karten + LEXIS zusammen, grober „heute"-Umfang
  minuten: number;       // kuratiert: grobe Zeit-Schätzung der ganzen Session
}

/** Kuratiert: grobe Minuten je Schritt (ehrliche Schätzwerte). */
export function schrittMinuten(s: PathSchritt): number {
  switch (s.typ) {
    case "recall": return Math.min(30, Math.ceil((s.anzahl ?? 0) * 0.25) + 1); // ~15 s/Karte
    case "lexis": return Math.min(25, Math.ceil((s.anzahl ?? 0) * 0.3) + 1);
    case "pruefung": return 15;
    case "fach": return 20;
    case "graph": return 10;
    default: return 5;
  }
}

export function pathStatus(plan: PathSchritt[]): PathStatus {
  return {
    schritte: plan.length,
    faelligGesamt: plan.reduce((s, x) => s + (x.anzahl ?? 0), 0),
    minuten: plan.reduce((s, x) => s + schrittMinuten(x), 0),
  };
}
