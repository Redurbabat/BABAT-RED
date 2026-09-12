import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { baueWrapped, wrappedFazit, type Zeitraum } from "./services/WrappedService";

/* ============================================================
 * 🎁 RED Wrapped — dein RED-Rückblick in Zahlen.
 * ============================================================ */

const AKZENT = "#e0404d";

export function RedWrapped({ onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const [zeitraum, setZeitraum] = useState<Zeitraum>("jahr");
  const karten = useMemo(() => baueWrapped(db, zeitraum), [db, zeitraum]);
  const fazit = useMemo(() => wrappedFazit(karten), [karten]);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🎁 RED Wrapped</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Dein RED-Rückblick in Zahlen — rein aus deinen Daten.</div>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {([["monat", "Dieser Monat"], ["jahr", "Dieses Jahr"], ["alles", "Alles"]] as [Zeitraum, string][]).map(([z, l]) => (
            <button key={z} className={zeitraum === z ? "wow-btn" : "wow-chip"} onClick={() => setZeitraum(z)} style={zeitraum === z ? { fontWeight: 700 } : undefined}>{l}</button>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12 }}>
          {karten.map((k, i) => (
            <div key={i} className="wow-card" style={{ padding: 16, textAlign: "center", borderTop: `3px solid ${k.farbe}` }}>
              <div style={{ fontSize: 26 }}>{k.icon}</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: k.farbe, margin: "4px 0", lineHeight: 1 }}>{k.wert}</div>
              <div style={{ fontSize: 12, opacity: 0.7 }}>{k.label}</div>
            </div>
          ))}
        </div>

        <div className="wow-card" style={{ padding: 18, marginTop: 16, textAlign: "center", background: `${AKZENT}14` }}>
          <div style={{ fontSize: 15, fontWeight: 600 }}>{fazit}</div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 12, flexWrap: "wrap" }}>
            <button className="wow-chip" onClick={() => onNavigate("lernlabor")}>🔬 Lern-Analytik</button>
            <button className="wow-chip" onClick={() => onNavigate("arena")}>🎮 RED Arena</button>
            <button className="wow-chip" onClick={() => onNavigate("dashboard")}>Zum Dashboard</button>
          </div>
        </div>
      </div>
    </div>
  );
}
