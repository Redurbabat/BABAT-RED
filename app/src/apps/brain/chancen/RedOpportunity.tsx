import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { findeChancen } from "./services/OpportunityService";

const AKZENT = "#4ade80";
const ICON = { "ziel-notiz": "🎯", "ziel-person": "🤝", "projekt-combo": "📌" } as const;

export function RedOpportunity({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const chancen = useMemo(() => findeChancen(db), [db]);
  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>💡 Chancen</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>RED erkennt Kombinationen: Ziele × passende Notizen/Personen und Projekte, die zusammenpassen.</div>
        </div>
        {chancen.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Noch keine Chancen erkannt. Setze <button className="wow-chip" onClick={() => onNavigate("ziele")}>🎯 Ziele</button> und lege Notizen mit Typ <b>Person</b>/<b>Projekt</b> an — dann findet RED Verbindungen.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {chancen.map((c, i) => (
              <button key={i} className="wow-card" onClick={() => { showToast("→"); onNavigate(c.tabZiel); }} style={{ padding: 13, textAlign: "left", cursor: "pointer", display: "flex", gap: 10, alignItems: "center" }}>
                <span style={{ fontSize: 18 }}>{ICON[c.typ]}</span>
                <span style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 650, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.titel}</div>
                  <div style={{ fontSize: 12, opacity: 0.65 }}>{c.detail}</div>
                </span>
              </button>
            ))}
          </div>
        )}
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>Alles lokal aus deinen Zielen & Notizen abgeleitet.</div>
      </div>
    </div>
  );
}
