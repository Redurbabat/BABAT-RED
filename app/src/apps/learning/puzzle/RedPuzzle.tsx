import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import { baueDiagnose } from "./services/PuzzleService";

/* ============================================================
 * 🧩 RED Puzzle — Selbst-Diagnose & Aufräum-Assistent.
 * Zeigt, was im System „nicht ganz rund" ist (Duplikate, kaputte
 * Links, Waisen, Karten-Probleme, veraltete Notizen) — jeder Befund
 * mit Sprung dorthin, wo man ihn beheben kann. Reine Ableitung.
 * ============================================================ */

const AKZENT = "#a78bfa";

const FARBE: Record<number, string> = { 1: "#7dd3fc", 2: "#e8b339", 3: "#f87171" };

export function RedPuzzle({ onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const diag = useMemo(() => baueDiagnose(db), [db]);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 760, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 4 }} role="img"
          aria-label={`System-Gesundheit ${diag.gesundheit} Prozent, ${diag.geprueft} Objekte geprüft`}>
          <GlowRing value={diag.gesundheit} size={58} color={AKZENT} />
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>🧩 RED Puzzle</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>
              Selbst-Diagnose · {diag.geprueft} Objekte geprüft · Gesundheit {diag.gesundheit}%
            </div>
          </div>
        </div>

        {diag.befunde.length === 0 ? (
          <div className="wow-card" style={{ padding: 28, textAlign: "center", marginTop: 16 }}>
            <div style={{ fontSize: 40 }}>✨</div>
            <h2 style={{ marginTop: 8 }}>Alles aufgeräumt</h2>
            <p style={{ opacity: 0.7, fontSize: 14 }}>
              RED hat keine Duplikate, kaputten Links oder verwaisten Karten gefunden.
              Je mehr du verknüpfst, desto genauer wird die Prüfung.
            </p>
            <button onClick={() => onNavigate("wissen")} style={{ fontWeight: 600 }}>Zum Brain</button>
          </div>
        ) : (
          <>
            <p style={{ fontSize: 13, opacity: 0.7, margin: "14px 0 12px" }}>
              {diag.befunde.length} Befund{diag.befunde.length === 1 ? "" : "e"} · {diag.gesamt} Punkte
              zum Aufräumen — Wichtigstes zuerst.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {diag.befunde.map((b) => (
                <div key={b.kategorie} className="wow-card"
                  style={{ padding: 16, borderLeft: `3px solid ${FARBE[b.schwere]}` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ fontSize: 24, lineHeight: 1 }}>{b.icon}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{b.titel}</div>
                      <div style={{ fontSize: 12.5, opacity: 0.65, marginTop: 2 }}>{b.detail}</div>
                    </div>
                    <button onClick={() => onNavigate(b.zielTab)} style={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                      Beheben →
                    </button>
                  </div>
                  {b.beispiele.length > 0 && (
                    <ul style={{ margin: "10px 0 0", paddingLeft: 20, fontSize: 12, opacity: 0.7 }}>
                      {b.beispiele.map((e, i) => (
                        <li key={i} style={{ marginBottom: 2 }}>{e}</li>
                      ))}
                      {b.anzahl > b.beispiele.length && (
                        <li style={{ listStyle: "none", opacity: 0.6, marginLeft: -20 }}>
                          … und {b.anzahl - b.beispiele.length} weitere
                        </li>
                      )}
                    </ul>
                  )}
                </div>
              ))}
            </div>
            <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 16 }}>
              RED Puzzle liest nur — es verändert oder löscht nichts von selbst.
            </div>
          </>
        )}
      </div>
    </div>
  );
}
