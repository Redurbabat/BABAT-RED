import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { baueSchatten } from "./services/ShadowService";

const AKZENT = "#94a3b8";

export function RedShadow({ onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const befunde = useMemo(() => baueSchatten(db), [db]);
  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🕶 Dein Schatten</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>RED erkennt Muster in deinem Schreiben — auch die, die dir selbst nicht bewusst sind. Ehrlich und ohne Wertung.</div>
        </div>
        {befunde.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Noch zu wenige Notizen, um Muster zu erkennen. Ab ein paar Einträgen zeigt dir RED deinen Schatten.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {befunde.map((b, i) => (
              <div key={i} className="wow-card" style={{ padding: 15 }}>
                <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 6 }}><span style={{ marginRight: 8 }}>{b.icon}</span>{b.titel}</div>
                <div style={{ fontSize: 13, opacity: 0.85, lineHeight: 1.5 }}>{b.text}</div>
              </div>
            ))}
          </div>
        )}
        <button className="wow-chip" onClick={() => onNavigate("wissen")} style={{ marginTop: 12 }}>→ Zu den Notizen</button>
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>Alles lokal. Tagebuch/Tresor/Intima bleiben außen vor.</div>
      </div>
    </div>
  );
}
