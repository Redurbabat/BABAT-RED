import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { DB } from "../../../database/schema";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { leseConductor, tick, WORKFLOWS, workflowAktiv, setzeWorkflow, setzeAutoStart } from "./services/ConductorService";
import { baueVorschlaege } from "../autopilot/VorschlagService";

/* ============================================================
 * 🔁 RED Conductor — der lokale autonome Tick (RED-Max-Report „loop/conductor").
 * Fährt die deterministischen Workflows durch das Verify-Gate und protokolliert
 * jeden Lauf. „Jetzt ticken" oder automatisch beim App-Start (1×/Tag).
 * ============================================================ */

const AKZENT = "#8fa5ae";

export function RedConductor({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const c = leseConductor(db);
  const letzter = c.ticks[0];
  const autoStart = c.autoStart !== false;

  // 🤖 Proaktive „RED denkt mit"-Vorschläge (rein deterministisch aus redOs.notizen).
  // Sicher = nur Tag-Vorschläge (additiv, idempotent); Termine/Ausbauen bleiben zur Prüfung.
  const proaktiv = useMemo(() => baueVorschlaege(db), [db]);
  const sichere = useMemo(() => proaktiv.filter((v) => v.typ === "tag" && v.aktion), [proaktiv]);
  const zuPruefen = proaktiv.length - sichere.length;

  const jetztTicken = () => {
    update(tick({ erzwinge: true }));
    showToast("🔁 Conductor-Tick ausgeführt.");
  };

  // Übernimmt in EINEM Schritt NUR die risikoarmen Tag-Vorschläge über deren
  // vorhandene (idempotente) Aktion aus VorschlagService — keine Termin-Anlage,
  // nichts Destruktives. Schon Getaggtes fasst die Aktion selbst nicht erneut an.
  const sichereUebernehmen = () => {
    const anwendbar = baueVorschlaege(db).filter((v) => v.typ === "tag" && v.aktion);
    if (!anwendbar.length) {
      showToast("🤖 Keine sicheren Vorschläge — nichts zu übernehmen.");
      return;
    }
    update((d: DB) => anwendbar.forEach((v) => v.aktion?.(d)));
    showToast(`🤖 ${anwendbar.length} sichere(r) Tag-Vorschlag übernommen.`);
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🔁 RED Conductor</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Der autonome Tick: RED fährt deine deterministischen Workflows durch das Verify-Gate — Morning Brief, Vault-Cleanup, Discover, Recall, Autopilot.
          </div>
        </div>

        <div className="wow-card" style={{ padding: 16, marginBottom: 12, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontWeight: 700 }}>Letzter Tick</div>
            <div style={{ fontSize: 12.5, opacity: 0.7 }}>
              {letzter ? new Date(letzter.zeit).toLocaleString("de-CH") : "noch nie — starte den ersten Tick"}
            </div>
            {/* ⏭ 500er #418: nächster geplanter Tick — ehrlich: RED läuft nur bei offener App */}
            <div style={{ fontSize: 11.5, opacity: 0.55, marginTop: 2 }} data-e2e="naechster-tick">
              ⏭ Nächster Tick: {!autoStart
                ? "Auto-Start ist aus — nur manuell (⚡ Jetzt ticken)"
                : letzter && new Date(letzter.zeit).toDateString() === new Date().toDateString()
                  ? "morgen beim ersten App-Start (1×/Tag)"
                  : "beim nächsten App-Start"}
            </div>
          </div>
          <button className="wow-btn" style={{ fontWeight: 600 }} onClick={jetztTicken}>⚡ Jetzt ticken →</button>
        </div>

        {/* 🤖 RED denkt mit — proaktive Vorschläge sichtbar machen + sichere automatisch übernehmen. */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 12 }} data-e2e="denkt-mit-status">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{
                fontSize: 22, fontWeight: 800, minWidth: 34, textAlign: "center",
                color: proaktiv.length ? "#e0404d" : "#8fa5ae",
              }} data-e2e="denkt-mit-anzahl">{proaktiv.length}</span>
              <div>
                <div style={{ fontWeight: 700 }}>🤖 RED denkt mit</div>
                <div style={{ fontSize: 12, opacity: 0.7 }}>
                  {proaktiv.length
                    ? <>proaktive Vorschläge offen — <span style={{ color: "#e0404d" }}>{sichere.length} sicher (Tags)</span>{zuPruefen > 0 && <> · <span style={{ color: "#8fa5ae" }}>{zuPruefen} zum Prüfen (Termine/Ausbauen)</span></>}</>
                    : "aktuell nichts vorzuschlagen — dein Wissen ist gepflegt"}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                className="wow-btn"
                style={{ fontWeight: 600, opacity: sichere.length ? 1 : 0.5 }}
                onClick={sichereUebernehmen}
                disabled={!sichere.length}
                data-e2e="sichere-uebernehmen"
              >
                ✓ Sichere übernehmen ({sichere.length})
              </button>
              <button className="wow-chip" style={{ fontSize: 12 }} onClick={() => onNavigate("autopilot")}>
                Alle ansehen →
              </button>
            </div>
          </div>
          <div style={{ fontSize: 11, opacity: 0.5, marginTop: 8 }}>
            „Sichere übernehmen" hängt nur fehlende #Tags an (additiv, idempotent) — Termine und Ausbau-Hinweise bleiben zur Prüfung im Autopilot.
          </div>
        </div>

        {/* Konfiguration: welche Workflows + Auto-Start */}
        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <div style={{ fontWeight: 700 }}>⚙️ Welche Workflows?</div>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, cursor: "pointer" }}>
              <input type="checkbox" checked={autoStart} onChange={(e) => update(setzeAutoStart(e.target.checked))} />
              beim App-Start automatisch ticken
            </label>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 8 }}>
            {WORKFLOWS.map((wf) => {
              const an = workflowAktiv(db, wf.id);
              return (
                <label key={wf.id} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, padding: "6px 8px", borderRadius: 8, background: "rgba(255,255,255,0.03)", cursor: "pointer", opacity: an ? 1 : 0.55 }}>
                  <input type="checkbox" checked={an} onChange={(e) => update(setzeWorkflow(wf.id, e.target.checked))} />
                  <span style={{ fontWeight: 600 }}>{wf.name}</span>
                  <span style={{ opacity: 0.65, fontSize: 11.5 }}>{wf.beschreibung}</span>
                </label>
              );
            })}
          </div>
        </div>

        {letzter && (
          <div className="wow-card" style={{ padding: 14, marginBottom: 12 }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Aufgaben des letzten Ticks</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {letzter.aufgaben.map((a, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 13, padding: "6px 10px", borderRadius: 8, background: "rgba(255,255,255,0.04)" }}>
                  <span>{a.ok ? "✓" : "✗"} {a.name}</span>
                  <span style={{ opacity: 0.7, flexShrink: 0 }}>{a.detail}</span>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
              <button className="wow-chip" style={{ fontSize: 12 }} onClick={() => onNavigate("wissen")}>Morning Brief ansehen →</button>
              <button className="wow-chip" style={{ fontSize: 12 }} onClick={() => onNavigate("trust")}>🛡 Trust-Ledger →</button>
              <button className="wow-chip" style={{ fontSize: 12 }} onClick={() => onNavigate("ops")}>⚙️ Ops →</button>
            </div>
          </div>
        )}

        {c.ticks.length > 1 && (
          <div className="wow-card" style={{ padding: 14 }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Frühere Ticks</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {c.ticks.slice(1, 12).map((t, i) => {
                const ok = t.aufgaben.filter((a) => a.ok).length;
                return (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, padding: "3px 8px", borderRadius: 6, background: "rgba(255,255,255,0.03)" }}>
                    <span>{new Date(t.zeit).toLocaleString("de-CH")}</span>
                    <span style={{ opacity: 0.6 }}>{ok}/{t.aufgaben.length} ok</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          Kein Server, keine KI-Pflicht — der Conductor bündelt nur deine lokalen, deterministischen Workflows durch das Verify-Gate.
        </div>
      </div>
    </div>
  );
}
