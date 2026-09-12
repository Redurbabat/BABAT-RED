import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { baueGedankenketten } from "./services/ThinkingGraphService";

const AKZENT = "#a3e635";

export function RedThinkingGraph({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const { ketten, ursprunge } = useMemo(() => baueGedankenketten(db), [db]);
  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧩 Gedankenketten</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Nicht nur was du weißt, sondern wie ein Gedanke aus dem anderen entstand — aus [[Verlinkungen]] und Zeitverlauf. {ursprunge > 0 ? `${ursprunge} Ursprungs-Idee(n).` : ""}</div>
        </div>
        {ketten.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Noch keine Ketten. Verlinke neuere Notizen mit älteren über <b>[[Wikilinks]]</b> — RED zeigt dann, wie deine Ideen auseinander hervorgehen.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {ketten.map((k, i) => (
              <div key={i} className="wow-card" style={{ padding: 15 }}>
                <div style={{ fontSize: 11, opacity: 0.55, marginBottom: 8 }}>{k.laenge} Glieder</div>
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
                  {k.glieder.map((n, j) => (
                    <span key={n.id} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <button className="wow-chip" onClick={() => { showToast(`„${n.titel}"`); onNavigate("wissen"); }} style={{ fontWeight: 600 }}>{n.titel}</button>
                      {j < k.glieder.length - 1 && <span style={{ opacity: 0.5, color: AKZENT }}>→</span>}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>Älteste Idee links, jüngster Gedanke rechts. Alles lokal.</div>
      </div>
    </div>
  );
}
