import type { DB } from "../../../database/schema";
import { computeHome } from "../../home/services/HomeService";
import { iso } from "../../../utils/date";

/* ============================================================
 * Team-Analyse: Jeder Agent wertet sein Fachgebiet aus den ECHTEN
 * Daten aus (rein abgeleitet, keine erfundenen Zahlen). Wird beim
 * Öffnen berechnet und im RED Council angezeigt — so „arbeitet das
 * Team im Hintergrund und analysiert alles".
 * ============================================================ */

export interface AgentBefund {
  text: string;       // kurze Statuszeile aus echten Daten
  dringlich: boolean; // hebt kritische Befunde hervor
  bereich?: string;   // Tab-ID zum Reinspringen
}

export function teamBefund(db: DB): Record<string, AgentBefund> {
  const home = computeHome(db);
  const heute = iso(new Date());
  const avg = home.avgNote;
  const bilanz = home.monat.bilanz;
  const aufgaben = home.hausaufgaben.length;
  const habitsOffen = (db.gewohnheiten ?? []).filter((h) => !h.checks.includes(heute)).length;
  const habitsGesamt = (db.gewohnheiten ?? []).length;
  const notizen = (db.redOs?.notizen ?? []).filter((n) => !n.vorlage).length;
  const offeneZiele = (db.ziele ?? []).filter((z) => !z.done).length;
  const backupAktiv = !!db.settings?.sync?.auto;

  return {
    ceo: {
      text: `${aufgaben} Aufgaben · Schnitt ${avg ? avg.toFixed(1) : "—"} · Bilanz ${bilanz >= 0 ? "+" : ""}${bilanz.toFixed(0)} CHF`,
      dringlich: false, bereich: "council",
    },
    pm: {
      text: aufgaben ? `${aufgaben} offene Aufgaben heute` : "Keine offenen Aufgaben — sauber.",
      dringlich: aufgaben > 3, bereich: "schule",
    },
    cto: {
      text: offeneZiele ? `${offeneZiele} aktive Projekte/Ziele` : "Keine aktiven Ziele erfasst",
      dringlich: false, bereich: "ziele",
    },
    teacher: {
      text: avg ? `Notenschnitt ${avg.toFixed(2)} · Richtung Note 6` : "Noch keine Noten erfasst",
      dringlich: !!avg && avg < 4, bereich: "learning",
    },
    lyra: {
      text: "Bereit für Texte, Nachrichten & Sprachen",
      dringlich: false, bereich: "sprachen",
    },
    research: {
      text: `${notizen} Notizen als Wissensquelle`,
      dringlich: false, bereich: "knowledge",
    },
    developer: {
      text: "Bereit für Features & Fehlerbehebung",
      dringlich: false, bereich: "council",
    },
    vault: {
      text: backupAktiv ? "Cloud-Backup aktiv · Daten geschützt" : "Backup empfohlen (noch nicht aktiv)",
      dringlich: !backupAktiv, bereich: "settings",
    },
    designer: {
      text: "Design ruhig & konsistent gehalten",
      dringlich: false, bereich: "council",
    },
    finance: {
      text: `Monatsbilanz ${bilanz >= 0 ? "+" : ""}${bilanz.toFixed(0)} CHF`,
      dringlich: bilanz < 0, bereich: "finance",
    },
    qa: {
      text: habitsGesamt ? `${habitsGesamt - habitsOffen}/${habitsGesamt} Gewohnheiten heute` : "Noch keine Gewohnheiten",
      dringlich: false, bereich: "health",
    },
    echo: {
      text: notizen ? `${notizen} Notizen im Brain vernetzt` : "Brain noch leer — erste Notiz anlegen",
      dringlich: false, bereich: "knowledge",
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
