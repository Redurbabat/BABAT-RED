import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { baueMentorFragen, mentorIcon } from "./services/MentorService";

const AKZENT = "#f97316";

export function RedMentor({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const fragen = useMemo(() => baueMentorFragen(db), [db]);
  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧑‍🏫 Dein Mentor</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>RED stellt dir Fragen statt Antworten — sokratisch, aus deinen Themen, Lücken und Zielen. Antworte in einer Notiz.</div>
        </div>
        {fragen.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Noch zu wenig Material. Lege Notizen und Ziele an — dann fordert dich RED mit den richtigen Fragen heraus.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {fragen.map((f, i) => (
              <button key={i} className="wow-card" onClick={() => { showToast("→ Notiz"); onNavigate(f.tab as TabId || "wissen"); }} style={{ padding: 14, textAlign: "left", cursor: "pointer", display: "flex", gap: 11, alignItems: "flex-start" }}>
                <span style={{ fontSize: 18, lineHeight: 1.3 }}>{mentorIcon(f.art)}</span>
                <span style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14.5, lineHeight: 1.4 }}>{f.frage}</div>
                  <div style={{ fontSize: 11.5, opacity: 0.55, marginTop: 4 }}>{f.anlass}</div>
                </span>
              </button>
            ))}
          </div>
        )}
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>Alles lokal aus deinem Wissen abgeleitet — keine KI nötig.</div>
      </div>
    </div>
  );
}
