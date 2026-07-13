import type { DB, ConductorState, ConductorAufgabe } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";
import { iso } from "../../../../utils/date";
import { baueMorningBrief, schreibeMorningBrief, vaultDiagnose } from "../../../brain/reasoning/services/ReasoningService";
import { baueEntdeckungen } from "../../../home/discover/services/DiscoverService";
import { fsrsFaellige } from "../../../learning/recall/services/FsrsService";
import { autopilotBefunde } from "../../autopilot/AutopilotService";
import { legeFaelligeAufgabenAn } from "../../loop/services/LoopWerkzeugeService";
import { mitVerifizierung, verbucheAktion } from "../../trust/services/TrustService";

export type { ConductorState, ConductorAufgabe };

/* ============================================================
 * 🔁 RED Conductor — der lokale autonome Tick (Report „loop/conductor").
 * Bündelt die bestehenden DETERMINISTISCHEN Workflows (Morning Brief, Vault-
 * Cleanup, Discover, Recall, Autopilot) und fährt jeden durch das Verify-Gate
 * (RED Trust) — protokolliert im Trust-Ledger. „Keine Autonomie ohne Ledger."
 * Kein Wall-Clock-Scheduler: Tick = App-Start (1×/Tag) ODER „Jetzt ticken".
 * Rein lokal; schreibt nur redOs.notizen (Morning Brief) über das Gate.
 * ============================================================ */

const CAP = 30;

export function conductorState(db: DB): ConductorState {
  const r = ros(db);
  if (!r.conductor) r.conductor = { ticks: [] };
  if (!Array.isArray(r.conductor.ticks)) r.conductor.ticks = [];
  return r.conductor;
}

export function leseConductor(db: DB): ConductorState {
  return leseRedOs(db).conductor ?? { ticks: [] };
}

/** Die konfigurierbaren Workflows des Conductors. Jeder liefert eine Aufgabe
 * und verbucht sich im Trust-Ledger (Morning Brief zusätzlich durch das Gate). */
export interface ConductorWorkflow {
  id: string;
  name: string;
  beschreibung: string;
  lauf: (db: DB) => ConductorAufgabe;
}

export const WORKFLOWS: ConductorWorkflow[] = [
  {
    id: "morningBrief", name: "🌅 Morning Brief", beschreibung: "Schreibt den Tages-Brief in die Daily-Notiz (durch das Verify-Gate).",
    lauf: (db) => {
      const brief = baueMorningBrief(db);
      const erg = mitVerifizierung(db, "conductor:morningBrief", "🌅 Morning Brief", "text", { text: brief }, (d) => schreibeMorningBrief()(d));
      return { name: "🌅 Morning Brief", ok: erg.ok, detail: erg.ok ? "in Daily-Notiz geschrieben" : erg.gruende[0] };
    },
  },
  {
    id: "vaultCleanup", name: "🧹 Vault Cleanup", beschreibung: "Prüft Duplikate/Waisen/veraltete Notizen/Ghost-Links.",
    lauf: (db) => {
      const d = vaultDiagnose(db);
      const total = d.duplikate.length + d.waisen.length + d.veraltet.length + d.ghosts.length;
      verbucheAktion(db, "conductor:vaultCleanup", "🧹 Vault Cleanup", true, [`${total} Fundstellen`]);
      return { name: "🧹 Vault Cleanup", ok: true, detail: total ? `${total} Fundstellen` : "alles sauber" };
    },
  },
  {
    id: "discover", name: "✨ Discover", beschreibung: "Leitet abgeleitete Tages-Insights ab.",
    lauf: (db) => {
      const ent = baueEntdeckungen(db);
      verbucheAktion(db, "conductor:discover", "✨ Discover", true, [`${ent.length} Insights`]);
      return { name: "✨ Discover", ok: true, detail: `${ent.length} Insights` };
    },
  },
  {
    id: "recall", name: "🔁 Recall", beschreibung: "Zählt heute fällige Wiederholungs-Karten.",
    lauf: (db) => {
      const faellig = fsrsFaellige(db.flashcards || []).length;
      verbucheAktion(db, "conductor:recall", "🔁 Recall", true, [`${faellig} fällig`]);
      return { name: "🔁 Recall", ok: true, detail: `${faellig} Karten fällig` };
    },
  },
  {
    id: "autopilot", name: "🧹 Autopilot", beschreibung: "Sammelt Aufräum-Befunde (leere/verwaiste/veraltete Einträge).",
    lauf: (db) => {
      const bef = autopilotBefunde(db).length;
      verbucheAktion(db, "conductor:autopilot", "🧹 Autopilot", true, [`${bef} Befunde`]);
      return { name: "🧹 Autopilot", ok: true, detail: `${bef} Aufräum-Befunde` };
    },
  },
  {
    id: "loopqueue", name: "🔄 Loop-Queue", beschreibung: "Legt fällige wiederkehrende Loop-Aufgaben in die Queue (nur anlegen — gestartet wird sichtbar im Loop OS).",
    lauf: (db) => {
      const n = legeFaelligeAufgabenAn(db);
      verbucheAktion(db, "conductor:loopqueue", "🔄 Loop-Queue", true, [`${n} Aufgabe(n) angelegt`]);
      return { name: "🔄 Loop-Queue", ok: true, detail: n ? `${n} Aufgabe(n) in die Queue gelegt` : "nichts fällig" };
    },
  },
];

/** Ist ein Workflow aktiv? (fehlende Config = an) */
export function workflowAktiv(db: DB, id: string): boolean {
  return leseConductor(db).config?.[id] !== false;
}

export function setzeWorkflow(id: string, aktiv: boolean) {
  return (db: DB) => { const s = conductorState(db); if (!s.config) s.config = {}; s.config[id] = aktiv; };
}

export function setzeAutoStart(an: boolean) {
  return (db: DB) => { conductorState(db).autoStart = an; };
}

/** Ein Tick: fährt die AKTIVEN Workflows durch das Verify-Gate. Mutator; 1×/Tag,
 * mit `erzwinge` per Button jederzeit wiederholbar. Beim App-Boot respektiert es
 * `autoStart` (Standard an). */
export function tick(opts?: { erzwinge?: boolean; ausBoot?: boolean }) {
  return (db: DB) => {
    const heute = iso(new Date());
    const s = conductorState(db);
    if (opts?.ausBoot && s.autoStart === false) return;
    if (!opts?.erzwinge && s.letzterTag === heute) return;

    const aufgaben: ConductorAufgabe[] = [];
    for (const wf of WORKFLOWS) {
      if (s.config?.[wf.id] === false) continue;
      try { aufgaben.push(wf.lauf(db)); }
      catch (e) {
        // Fehlermeldung mitnehmen — „Fehler" allein sagt dem Nutzer nicht, WELCHER Workflow warum brach.
        aufgaben.push({ name: wf.name, ok: false, detail: `Fehler: ${e instanceof Error ? e.message.slice(0, 120) : "unbekannt"}` });
      }
    }

    s.letzterTag = heute;
    s.ticks = [{ zeit: new Date().toISOString(), aufgaben }, ...s.ticks].slice(0, CAP);
  };
}
