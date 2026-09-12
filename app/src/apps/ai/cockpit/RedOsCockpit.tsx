import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { werteOpsAus, leseOps, BUDGET_TIERS } from "../ops/services/OpsService";
import { trustUebersicht } from "../trust/services/TrustService";
import { leseConductor, tick } from "../conductor/services/ConductorService";

/* ============================================================
 * 🖥 RED OS Cockpit — der „control"-Überblick aus dem RED-Max-Report: Ops (Kosten)
 * + Trust (Governance) + Conductor (Autonomie) auf einen Blick. Landing der
 * AI-Domäne. Rein lokal, verlinkt in die Detail-Bereiche.
 * ============================================================ */

const AKZENT = "#8fa5ae";
const usd = (n: number) => "$" + n.toFixed(n < 1 ? 3 : 2);

export function RedOsCockpit({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const ops = useMemo(() => werteOpsAus(db), [db]);
  const trust = useMemo(() => trustUebersicht(db), [db]);
  const cond = leseConductor(db);
  const tier = BUDGET_TIERS[leseOps(db).tier];
  const letzter = cond.ticks[0];

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 25 }}>🖥 RED OS</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Dein Autonomous-AI-OS auf einen Blick — Kosten, Vertrauen, Autonomie. Kein Agent ohne Trace, kein Commit ohne Verifier.
          </div>
        </div>

        {/* Conductor-Hero */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 12, borderLeft: `3px solid ${AKZENT}`, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 1, opacity: 0.6 }}>🔁 CONDUCTOR</div>
            <div style={{ fontWeight: 700 }}>{letzter ? `Letzter Tick: ${new Date(letzter.zeit).toLocaleString("de-CH")}` : "Noch kein Tick gelaufen"}</div>
            {letzter && <div style={{ fontSize: 12, opacity: 0.7 }}>{letzter.aufgaben.filter((a) => a.ok).length}/{letzter.aufgaben.length} Workflows ok</div>}
          </div>
          <button className="wow-btn" style={{ fontWeight: 600 }} onClick={() => { update(tick({ erzwinge: true })); showToast("🔁 Conductor-Tick ausgeführt."); }}>⚡ Jetzt ticken →</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
          {/* Ops */}
          <button className="wow-card" style={{ padding: 16, textAlign: "left", cursor: "pointer" }} onClick={() => onNavigate("ops")}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>⚙️ Ops — Kosten & Traces</div>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
              <Stat label="Monat" wert={usd(ops.monatKosten)} />
              <Stat label="Aufrufe" wert={String(ops.gesamt)} />
              <Stat label="Fehler" wert={String(ops.fehler)} farbe={ops.fehler ? "#e0404d" : "#4ade80"} />
            </div>
            <div style={{ fontSize: 11.5, opacity: 0.6, marginTop: 8 }}>Budget-Tier: {tier.label} ({usd(tier.monat)}/Monat) →</div>
          </button>

          {/* Trust */}
          <button className="wow-card" style={{ padding: 16, textAlign: "left", cursor: "pointer" }} onClick={() => onNavigate("trust")}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>🛡 Trust — Governance</div>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
              <Stat label="Trefferquote" wert={`${Math.round(trust.okRate * 100)} %`} farbe={trust.okRate >= 0.9 ? "#4ade80" : "#fbbf24"} />
              <Stat label="⚡ Auto" wert={String(trust.proTier.auto)} farbe="#4ade80" />
              <Stat label="👀 Watch" wert={String(trust.proTier.watch)} />
            </div>
            <div style={{ fontSize: 11.5, opacity: 0.6, marginTop: 8 }}>{trust.aktionen.length} Aktionen im Ledger →</div>
          </button>
        </div>

        {letzter && (
          <div className="wow-card" style={{ padding: 14, marginTop: 12 }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Letzter Conductor-Lauf</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {letzter.aufgaben.map((a, i) => (
                <span key={i} className="wow-chip" style={{ fontSize: 12 }}>{a.ok ? "✓" : "✗"} {a.name} <span style={{ opacity: 0.6 }}>· {a.detail}</span></span>
              ))}
            </div>
            <button className="wow-chip" style={{ fontSize: 12, marginTop: 10 }} onClick={() => onNavigate("conductor")}>🔁 Zum Conductor →</button>
          </div>
        )}

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          RED-Max-Architektur, local-first: kein Server für private Daten, alles unter deiner Kontrolle.
        </div>
      </div>
    </div>
  );
}

function Stat({ label, wert, farbe }: { label: string; wert: string; farbe?: string }) {
  return (
    <div>
      <div style={{ fontSize: 18, fontWeight: 800, color: farbe || "#e8ecf5" }}>{wert}</div>
      <div style={{ fontSize: 10.5, opacity: 0.55 }}>{label}</div>
    </div>
  );
}
