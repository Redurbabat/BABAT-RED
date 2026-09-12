import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { baueHandbuch } from "./services/ManualService";

const AKZENT = "#fbbf24";

export function RedManual({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const hb = useMemo(() => baueHandbuch(db), [db]);
  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>📘 Bedienungsanleitung für mich</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>{hb.einleitung}</div>
        </div>
        {hb.leer ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Noch nicht genug Daten. Lege Notizen, Gewohnheiten und Ziele an — RED schreibt daraus deine persönliche Anleitung.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {hb.abschnitte.map((a, i) => (
              <div key={i} className="wow-card" style={{ padding: 15 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                  <div style={{ fontWeight: 700, fontSize: 15 }}><span style={{ marginRight: 8 }}>{a.icon}</span>{a.titel}</div>
                  {a.tab && <button className="wow-chip" onClick={() => { showToast("→"); onNavigate(a.tab as TabId); }} style={{ fontSize: 11 }}>öffnen</button>}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  {a.zeilen.map((z, j) => <div key={j} style={{ fontSize: 13, opacity: 0.85, lineHeight: 1.5 }}>{z}</div>)}
                </div>
              </div>
            ))}
          </div>
        )}
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>Alles lokal abgeleitet. Tagebuch/Tresor/Intima bleiben außen vor.</div>
      </div>
    </div>
  );
}
