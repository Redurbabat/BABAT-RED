import type { DB, ConductorState, ConductorAufgabe } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";
import { iso } from "../../../../utils/date";
import { baueMorningBrief, schreibeMorningBrief, vaultDiagnose } from "../../../brain/reasoning/services/ReasoningService";
import { baueEntdeckungen } from "../../../home/discover/services/DiscoverService";
import { fsrsFaellige } from "../../../learning/recall/services/FsrsService";
import { autopilotBefunde } from "../../autopilot/AutopilotService";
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

/** Ein Tick: fährt alle Workflows durch das Verify-Gate. Mutator; 1×/Tag,
 * mit `erzwinge` per Button jederzeit wiederholbar. */
export function tick(opts?: { erzwinge?: boolean }) {
  return (db: DB) => {
    const heute = iso(new Date());
    const s = conductorState(db);
    if (!opts?.erzwinge && s.letzterTag === heute) return;

    const aufgaben: ConductorAufgabe[] = [];

    // 1) Morning Brief → schreibt (durch das Gate)
    try {
      const brief = baueMorningBrief(db);
      const erg = mitVerifizierung(db, "conductor:morningBrief", "🌅 Morning Brief", "text", { text: brief }, (d) => schreibeMorningBrief()(d));
      aufgaben.push({ name: "🌅 Morning Brief", ok: erg.ok, detail: erg.ok ? "in Daily-Notiz geschrieben" : erg.gruende[0] });
    } catch {
      aufgaben.push({ name: "🌅 Morning Brief", ok: false, detail: "Fehler" });
    }

    // 2) Vault Cleanup → Diagnose (kein Schreiben)
    try {
      const d = vaultDiagnose(db);
      const total = d.duplikate.length + d.waisen.length + d.veraltet.length + d.ghosts.length;
      verbucheAktion(db, "conductor:vaultCleanup", "🧹 Vault Cleanup", true, [`${total} Fundstellen`]);
      aufgaben.push({ name: "🧹 Vault Cleanup", ok: true, detail: total ? `${total} Fundstellen` : "alles sauber" });
    } catch { aufgaben.push({ name: "🧹 Vault Cleanup", ok: false, detail: "Fehler" }); }

    // 3) Discover
    try {
      const ent = baueEntdeckungen(db);
      verbucheAktion(db, "conductor:discover", "✨ Discover", true, [`${ent.length} Insights`]);
      aufgaben.push({ name: "✨ Discover", ok: true, detail: `${ent.length} Insights` });
    } catch { aufgaben.push({ name: "✨ Discover", ok: false, detail: "Fehler" }); }

    // 4) Recall fällig
    try {
      const faellig = fsrsFaellige(db.flashcards || []).length;
      verbucheAktion(db, "conductor:recall", "🔁 Recall", true, [`${faellig} fällig`]);
      aufgaben.push({ name: "🔁 Recall", ok: true, detail: `${faellig} Karten fällig` });
    } catch { aufgaben.push({ name: "🔁 Recall", ok: false, detail: "Fehler" }); }

    // 5) Autopilot-Befunde
    try {
      const bef = autopilotBefunde(db).length;
      verbucheAktion(db, "conductor:autopilot", "🧹 Autopilot", true, [`${bef} Befunde`]);
      aufgaben.push({ name: "🧹 Autopilot", ok: true, detail: `${bef} Aufräum-Befunde` });
    } catch { aufgaben.push({ name: "🧹 Autopilot", ok: false, detail: "Fehler" }); }

    s.letzterTag = heute;
    s.ticks = [{ zeit: new Date().toISOString(), aufgaben }, ...s.ticks].slice(0, CAP);
  };
}
