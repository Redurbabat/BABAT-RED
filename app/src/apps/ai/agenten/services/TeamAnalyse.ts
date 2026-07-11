import type { DB } from "../../../../database/schema";
import { coreSnapshot } from "../../../../core/CoreSnapshot";

/* ============================================================
 * Team-Analyse: Jeder Agent wertet sein Fachgebiet aus den ECHTEN
 * Daten aus (rein abgeleitet, keine erfundenen Zahlen). Liest seit
 * R2 ausschliesslich über die Core-Read-API (core/CoreSnapshot.ts) —
 * damit gilt die Consent-Matrix automatisch auch im Council.
 * ============================================================ */

export interface AgentBefund {
  text: string;       // kurze Statuszeile aus echten Daten
  dringlich: boolean; // hebt kritische Befunde hervor
  bereich?: string;   // Tab-ID zum Reinspringen
}

export function teamBefund(db: DB): Record<string, AgentBefund> {
  const s = coreSnapshot(db);
  const avg = s.schule.notenschnitt;
  const aufgaben = s.schule.offeneHausaufgaben;
  const habitsOffen = s.alltag.habitsGesamt - s.alltag.habitsErledigt;

  const ceoTeile = [`${aufgaben} Aufgaben`, `Schnitt ${avg !== null ? avg.toFixed(1) : "—"}`];
  if (s.finanzen) ceoTeile.push(`Bilanz ${s.finanzen.monatsBilanz >= 0 ? "+" : ""}${s.finanzen.monatsBilanz.toFixed(0)} CHF`);

  return {
    ceo: {
      text: ceoTeile.join(" · "),
      dringlich: false, bereich: "council",
    },
    pm: {
      text: aufgaben ? `${aufgaben} offene Aufgaben heute` : "Keine offenen Aufgaben — sauber.",
      dringlich: aufgaben > 3, bereich: "schule",
    },
    cto: {
      text: s.alltag.offeneZiele ? `${s.alltag.offeneZiele} aktive Projekte/Ziele` : "Keine aktiven Ziele erfasst",
      dringlich: false, bereich: "ziele",
    },
    teacher: {
      text: avg !== null ? `Notenschnitt ${avg.toFixed(2)} · Richtung Note 6` : "Noch keine Noten erfasst",
      dringlich: avg !== null && avg < 4, bereich: "learning",
    },
    lyra: {
      text: "Bereit für Texte, Nachrichten & Sprachen",
      dringlich: false, bereich: "lexis",
    },
    reber: {
      text: "Sprachbegleiter für Kurmancî — Wörter, Training & Kultur",
      dringlich: false, bereich: "lexis",
    },
    research: {
      text: `${s.wissen.notizen} Notizen als Wissensquelle`,
      dringlich: false, bereich: "knowledge",
    },
    developer: {
      text: "Bereit für Features & Fehlerbehebung",
      dringlich: false, bereich: "council",
    },
    vault: {
      text: s.system.backupAktiv ? "Cloud-Backup aktiv · Daten geschützt" : "Backup empfohlen (noch nicht aktiv)",
      dringlich: !s.system.backupAktiv, bereich: "settings",
    },
    designer: {
      text: "Design ruhig & konsistent gehalten",
      dringlich: false, bereich: "council",
    },
    finance: {
      text: s.finanzen
        ? `Monatsbilanz ${s.finanzen.monatsBilanz >= 0 ? "+" : ""}${s.finanzen.monatsBilanz.toFixed(0)} CHF`
        : "Finanz-Freigabe aus — im CEO-Briefing aktivierbar",
      dringlich: !!s.finanzen && s.finanzen.monatsBilanz < 0, bereich: "finance",
    },
    qa: {
      text: s.alltag.habitsGesamt
        ? `${s.alltag.habitsGesamt - habitsOffen}/${s.alltag.habitsGesamt} Gewohnheiten heute`
        : "Noch keine Gewohnheiten",
      dringlich: false, bereich: "health",
    },
    echo: {
      text: s.wissen.notizen ? `${s.wissen.notizen} Notizen im Brain vernetzt` : "Brain noch leer — erste Notiz anlegen",
      dringlich: false, bereich: "knowledge",
    },
    /* Die 8 neuen Handbuch-Agenten (2026-07-04) — Basis-Befunde. */
    crypto: {
      text: "Krypto nüchtern im Blick — Kurse & Alarme im Invest AI",
      dringlich: false, bereich: "investai",
    },
    investment: {
      text: "Bereit für Unternehmens-Tiefenanalysen (Burggraben, Zahlen)",
      dringlich: false, bereich: "investai",
    },
    marketing: {
      text: "Bereit für realistische Content-Pläne",
      dringlich: false, bereich: "redai",
    },
    youtube: {
      text: "Bereit für Ideen, Skripte, Titel & SEO",
      dringlich: false, bereich: "redai",
    },
    dokumente: {
      text: "Ablage bereit — Rechnungen, Verträge, Fristen",
      dringlich: false, bereich: "dokumente",
    },
    automation: {
      text: "Daily/Weekly-Automatik im Blick",
      dringlich: false, bereich: "redai",
    },
    navigator: {
      text: "Kennt jeden Ort im System — einfach fragen, wo etwas liegt",
      dringlich: false, bereich: "dashboard",
    },
    voice: {
      text: "Die Stimme von RED — bereit fürs Gespräch",
      dringlich: false, bereich: "redai",
    },
  };
}

/** Kompakter Text fürs Verdichten durch den CEO (KI). */
export function befundAlsText(db: DB, agentNamen: Record<string, string>): string {
  const b = teamBefund(db);
  return Object.entries(b)
    .map(([id, v]) => `${agentNamen[id] || id}: ${v.text}${v.dringlich ? " (WICHTIG)" : ""}`)
    .join("\n");
}
