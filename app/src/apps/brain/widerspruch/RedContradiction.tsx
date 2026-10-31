import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { findeWidersprueche } from "./services/ContradictionService";

const AKZENT = "#e0404d";

export function RedContradiction({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const w = useMemo(() => findeWidersprueche(db), [db]);
  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>⚖️ Widersprüche</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Mögliche Spannungen: zwei Notizen zum selben Thema mit gegensätzlicher Haltung. Konservativ — bitte selbst prüfen.</div>
        </div>
        {w.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Keine offensichtlichen Widersprüche gefunden. (Erkannt wird eine Haltung über Signalwörter wie „dafür/dagegen".)
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {w.map((x, i) => (
              <div key={i} className="wow-card" style={{ padding: 14 }}>
                <div style={{ fontSize: 11, opacity: 0.6, marginBottom: 6 }}>Thema #{x.thema} · {x.monate === null ? "Zeitraum unbekannt" : x.monate > 0 ? `${x.monate} Monat(e) auseinander` : "gleicher Zeitraum"}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <button className="wow-chip" onClick={() => { showToast(`„${x.a.titel}"`); onNavigate("wissen"); }} style={{ color: x.polA > 0 ? "var(--red-ink-gut)" : "#f7a8cf", fontWeight: 650 }}>{x.polA > 0 ? "👍" : "👎"} {x.a.titel}</button>
                  <span style={{ opacity: 0.5 }}>↔</span>
                  <button className="wow-chip" onClick={() => { showToast(`„${x.b.titel}"`); onNavigate("wissen"); }} style={{ color: x.polB > 0 ? "var(--red-ink-gut)" : "#f7a8cf", fontWeight: 650 }}>{x.polB > 0 ? "👍" : "👎"} {x.b.titel}</button>
                </div>
              </div>
            ))}
          </div>
        )}
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>Alles lokal. Tagebuch/Tresor/Intima bleiben außen vor.</div>
      </div>
    </div>
  );
}
