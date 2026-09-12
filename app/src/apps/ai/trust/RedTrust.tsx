import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import type { TrustTier } from "../../../database/schema";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { trustUebersicht, TIER_LABEL } from "./services/TrustService";

/* ============================================================
 * 🛡 RED Trust — Verify-Gate + Trust-Ledger (RED-Max-Report „loop/verify").
 * „Kein Commit ohne Verifier, keine Autonomie ohne Ledger." Zeigt je autonomer
 * Aktion ihr Vertrauens-Tier (watch→queue→auto), Trefferquote und die letzten
 * verifizierten Ereignisse. Alles lokal.
 * ============================================================ */

const AKZENT = "#8fa5ae";
const TIER_FARBE: Record<TrustTier, string> = { watch: "#94a3b8", queue: "#fbbf24", auto: "#4ade80" };

export function RedTrust({ onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const u = useMemo(() => trustUebersicht(db), [db]);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🛡 RED Trust</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Kein Commit ohne Verifier, keine Autonomie ohne Ledger. Jede autonome Aktion wird geprüft und steigt mit der Trefferquote von <b>watch</b> über <b>queue</b> zu <b>auto</b>.
          </div>
        </div>

        {/* Status */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 12, borderLeft: `3px solid ${AKZENT}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <Stat label="Aktionen" wert={String(u.aktionen.length)} />
            <Stat label="Läufe gesamt" wert={String(u.gesamtLaeufe)} />
            <Stat label="Trefferquote" wert={`${Math.round(u.okRate * 100)} %`} farbe={u.okRate >= 0.9 ? "#4ade80" : u.okRate >= 0.7 ? "#fbbf24" : "#e0404d"} />
            <Stat label="👀 Watch" wert={String(u.proTier.watch)} />
            <Stat label="📋 Queue" wert={String(u.proTier.queue)} />
            <Stat label="⚡ Auto" wert={String(u.proTier.auto)} farbe={TIER_FARBE.auto} />
          </div>
          <div style={{ fontSize: 11.5, opacity: 0.6, marginTop: 10 }}>
            Regel: ≥10 Läufe & ≥90 % ok → <b>auto</b>. Ein Fehler/Drift stuft zurück. Der Privat-Leak-Wächter (Passwort/Key/Tresor) blockiert IMMER.
          </div>
        </div>

        {/* Aktionen (Ledger) */}
        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>📒 Trust-Ledger — Aktionen</div>
          {u.aktionen.length === 0 ? (
            <div style={{ fontSize: 12.5, opacity: 0.6 }}>
              Noch keine autonomen Aktionen verbucht. Aktiviere Regeln in <button className="wow-chip" onClick={() => onNavigate("automationen")}>⚙️ Automationen</button> oder lass den <button className="wow-chip" onClick={() => onNavigate("conductor")}>🔁 Conductor</button> ticken.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {u.aktionen.map((a) => {
                const rate = a.laeufe ? a.ok / a.laeufe : 0;
                return (
                  <div key={a.id} style={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: 10, alignItems: "center", padding: "6px 8px", borderRadius: 8, background: "rgba(255,255,255,0.04)" }}>
                    <span title={a.label} style={{ fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.label}</span>
                    <span style={{ fontSize: 11.5, opacity: 0.65 }}>{a.ok}/{a.laeufe} ok ({Math.round(rate * 100)} %)</span>
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: TIER_FARBE[a.tier], padding: "2px 8px", borderRadius: 7, background: `color-mix(in srgb, ${TIER_FARBE[a.tier]} 15%, transparent)` }}>
                      {TIER_LABEL[a.tier]}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Ereignisse */}
        {u.ereignisse.length > 0 && (
          <div className="wow-card" style={{ padding: 14 }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>🧾 Letzte Verifikationen</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {u.ereignisse.map((e) => (
                <div key={e.id} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 12, padding: "3px 8px", borderRadius: 6, background: "rgba(255,255,255,0.03)" }}>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {e.ok ? "✓" : "✗"} {e.aktion} — {e.gruende[0]}
                  </span>
                  <span style={{ flexShrink: 0, opacity: 0.6 }}>{(e.zeit || "").slice(11, 16)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          Governance-Layer aus dem RED-Max-Report, lokal umgesetzt — kein Server, kein Zwang.
        </div>
      </div>
    </div>
  );
}

function Stat({ label, wert, farbe }: { label: string; wert: string; farbe?: string }) {
  return (
    <div>
      <div style={{ fontSize: 19, fontWeight: 800, color: farbe || "#e8ecf5" }}>{wert}</div>
      <div style={{ fontSize: 10.5, opacity: 0.55 }}>{label}</div>
    </div>
  );
}
