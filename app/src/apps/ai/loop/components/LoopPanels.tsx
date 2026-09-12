import { useState } from "react";
import type { DB, LoopTraceEintrag, LoopPhase } from "../../../../database/schema";
import { leseTrust, TIER_LABEL } from "../../trust/services/TrustService";
import { werteOpsAus, leseOps, BUDGET_TIERS } from "../../ops/services/OpsService";
import { leseLoop, leseRegeln, setzeRegeln } from "../services/LoopKernService";
import { leseWiederkehrend, addWiederkehrend, delWiederkehrend, loopStatistik } from "../services/LoopWerkzeugeService";
import { loopAgenten } from "../services/LoopAgentsService";

/* ============================================================
 * 🔄 RED Loop OS — Trace- + Governance-Panel (TEAM LOOP, Block 5).
 * Rein lesend aus den BESTEHENDEN Quellen: Trust-Ledger (Stufen je
 * Aufgabentyp, Erfolgsquote) + RED Ops (Kosten heute/Monat).
 * ============================================================ */

const PHASE_ICON: Record<LoopPhase, string> = { plan: "🧭", handeln: "⚙️", validieren: "🛡", gate: "✋", stopp: "⛔" };

export function LoopTracePanel({ trace }: { trace: LoopTraceEintrag[] }) {
  if (!trace.length) {
    return <div style={{ fontSize: 12.5, opacity: 0.55, padding: "6px 2px" }}>Noch kein Trace — starte eine Aufgabe, jeder Zyklus wird hier protokolliert.</div>;
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }} data-e2e="loop-trace">
      {trace.slice(0, 18).map((t) => (
        <div key={t.id} style={{ display: "flex", gap: 8, fontSize: 12, padding: "5px 8px", borderRadius: 8, background: "rgba(255,255,255,0.03)", alignItems: "baseline" }}>
          <span style={{ flexShrink: 0 }}>{PHASE_ICON[t.phase]}</span>
          <span style={{ opacity: 0.55, flexShrink: 0 }}>Z{t.zyklus}</span>
          {t.agent && <span className="wow-chip" style={{ fontSize: 10.5, padding: "1px 6px", flexShrink: 0 }}>{t.agent}</span>}
          {t.model && <span style={{ opacity: 0.6, fontSize: 11, flexShrink: 0 }}>{t.model}</span>}
          <span style={{ opacity: 0.85, overflowWrap: "anywhere" }}>{t.text}</span>
          {t.ok === false && <span style={{ color: "var(--red-ink-schlecht)", flexShrink: 0 }}>✗</span>}
        </div>
      ))}
    </div>
  );
}

/** 🔁 Wiederkehrende Loop-Aufgaben: der Conductor-Tick legt Fälliges als „offen"
 * in die Queue — angelegt wird hier nur die Regel, gestartet wird NIE automatisch. */
export function LoopWiederkehrendPanel({ db, update }: { db: DB; update: (m: (db: DB) => void) => void }) {
  const [ziel, setZiel] = useState("");
  const [agent, setAgent] = useState("pm");
  const [tage, setTage] = useState(7);
  const eintraege = leseWiederkehrend(db);
  const agenten = loopAgenten(db);
  const inp: React.CSSProperties = { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 8, color: "inherit", padding: "6px 8px", fontSize: 12.5 };
  return (
    <div data-e2e="loop-wiederkehrend">
      {eintraege.length === 0 && (
        <div style={{ fontSize: 12.5, opacity: 0.55, marginBottom: 8 }}>
          Noch keine wiederkehrende Aufgabe. Der 🔁 Conductor legt Fälliges beim Tick als „offen" in die Queue — gestartet wird immer sichtbar von dir.
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 8 }}>
        {eintraege.map((w) => (
          <div key={w.id} style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center", fontSize: 12.5, padding: "5px 10px", borderRadius: 8, background: "rgba(255,255,255,0.04)" }}>
            <span style={{ overflowWrap: "anywhere" }}>{w.ziel}</span>
            <span style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
              <span className="wow-chip" style={{ fontSize: 11 }}>{w.agent}</span>
              <span className="wow-chip" style={{ fontSize: 11 }}>alle {w.tage} Tag{w.tage === 1 ? "" : "e"}</span>
              {w.letzter && <span style={{ fontSize: 11, opacity: 0.5 }}>zuletzt {w.letzter}</span>}
              <button className="wow-chip" aria-label={`${w.ziel} entfernen`} title={`${w.ziel} entfernen`} style={{ fontSize: 11.5, cursor: "pointer" }} onClick={() => update(delWiederkehrend(w.id))}>✕</button>
            </span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <input value={ziel} onChange={(e) => setZiel(e.target.value)} placeholder="z. B. Fasse meine Woche zusammen" aria-label="Ziel" data-e2e="wdk-ziel" autoComplete="off"
          style={{ ...inp, flex: "1 1 220px" }} />
        <select value={agent} onChange={(e) => setAgent(e.target.value)} aria-label="Agent" style={inp}>
          {agenten.map((e) => <option key={e.agent.id} value={e.agent.id}>{e.agent.emoji} {e.agent.name}</option>)}
        </select>
        <label style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 12.5 }}>
          alle
          <input type="number" min={1} max={90} value={tage} onChange={(e) => setTage(Math.max(1, Number(e.target.value) || 1))} style={{ ...inp, width: 56 }} />
          Tage
        </label>
        <button className="wow-btn" data-e2e="wdk-add" style={{ fontSize: 12.5 }} disabled={!ziel.trim()}
          onClick={() => { update(addWiederkehrend(ziel.trim(), agent, tage)); setZiel(""); }}>
          + Anlegen
        </button>
      </div>
    </div>
  );
}

export function LoopGovernancePanel({ db, update }: { db: DB; update: (m: (db: DB) => void) => void }) {
  const stats = loopStatistik(leseLoop(db).aufgaben);
  const trust = leseTrust(db);
  const loopAktionen = Object.values(trust.aktionen).filter((a) => a.id.startsWith("loop:"));
  const laeufe = loopAktionen.reduce((s, a) => s + a.laeufe, 0);
  const ok = loopAktionen.reduce((s, a) => s + a.ok, 0);
  const ops = werteOpsAus(db);
  const tier = leseOps(db).tier;
  const regeln = leseRegeln(db);
  const zahl = (v: string, min: number) => Math.max(min, Number(v) || min);
  return (
    <div data-e2e="loop-governance">
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
        <span className="wow-chip" style={{ fontSize: 12 }}>Kosten heute: ${ops.heuteKosten.toFixed(4)}</span>
        <span className="wow-chip" style={{ fontSize: 12 }}>Monat: ${ops.monatKosten.toFixed(2)} / ${BUDGET_TIERS[tier].monat}</span>
        <span className="wow-chip" style={{ fontSize: 12 }}>Erfolgsquote: {laeufe ? Math.round((ok / laeufe) * 100) + "%" : "—"} ({laeufe} Läufe)</span>
      </div>
      <div style={{ fontWeight: 600, fontSize: 12.5, marginBottom: 6 }}>Trust-Stufen je Aufgabentyp (RED Trust)</div>
      {loopAktionen.length === 0 && <div style={{ fontSize: 12, opacity: 0.55 }}>Noch keine Läufe — jeder neue Aufgabentyp startet bei 👀 Watch.</div>}
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {loopAktionen.map((a) => (
          <div key={a.id} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 12.5, padding: "5px 10px", borderRadius: 8, background: "rgba(255,255,255,0.04)" }}>
            <span>{a.id.replace("loop:", "")} <span style={{ opacity: 0.5 }}>({a.ok}/{a.laeufe} ok)</span></span>
            <span>{TIER_LABEL[a.tier]}</span>
          </div>
        ))}
      </div>
      {stats.length > 0 && (
        <div data-e2e="loop-statistik">
          <div style={{ fontWeight: 600, fontSize: 12.5, margin: "12px 0 6px" }}>📈 Statistik je Aufgabentyp (beendete Läufe)</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {stats.map((s) => (
              <div key={s.typ} style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap", fontSize: 12, padding: "5px 10px", borderRadius: 8, background: "rgba(255,255,255,0.03)" }}>
                <span style={{ fontWeight: 600 }}>{s.typ} <span style={{ opacity: 0.5, fontWeight: 400 }}>({s.laeufe} Läufe, {Math.round(s.quote * 100)}% fertig)</span></span>
                <span style={{ opacity: 0.7 }}>
                  Ø {s.mittelZyklen.toFixed(1)} Zyklen · Ø ${s.mittelKostenUsd.toFixed(4)}{s.mittelDauerMin !== null ? ` · Ø ${s.mittelDauerMin < 1 ? "<1" : Math.round(s.mittelDauerMin)} Min` : ""}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      <div style={{ fontWeight: 600, fontSize: 12.5, margin: "12px 0 6px" }}>Stopp-Bedingungen (Pflicht — kein Loop ohne)</div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", fontSize: 12.5, alignItems: "center" }}>
        <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
          Max. Zyklen
          <input type="number" min={1} max={50} value={regeln.maxZyklen} data-e2e="regel-zyklen"
            onChange={(e) => update(setzeRegeln({ maxZyklen: zahl(e.target.value, 1) }))}
            style={{ width: 58, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 6, color: "inherit", padding: "3px 6px" }} />
        </label>
        <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
          Max. Minuten
          <input type="number" min={1} max={120} value={regeln.maxMinuten}
            onChange={(e) => update(setzeRegeln({ maxMinuten: zahl(e.target.value, 1) }))}
            style={{ width: 58, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 6, color: "inherit", padding: "3px 6px" }} />
        </label>
        <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
          Budget/Lauf ($)
          <input type="number" min={0.05} step={0.05} value={regeln.maxKostenUsd}
            onChange={(e) => update(setzeRegeln({ maxKostenUsd: Math.max(0.05, Number(e.target.value) || 0.05) }))}
            style={{ width: 68, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 6, color: "inherit", padding: "3px 6px" }} />
        </label>
        <span className="wow-chip" style={{ fontSize: 11.5 }}>Stopp nach {regeln.maxFehlerFolge} Fehlern in Folge</span>
      </div>
    </div>
  );
}
