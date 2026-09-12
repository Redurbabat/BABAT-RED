import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { baueReplay } from "./services/LifeReplayService";

/* ============================================================
 * ⏳ RED Zeitmaschine — „Zeig mir alles aus dem März". Dein Leben als Zeitleiste
 * aus allen nicht-privaten Daten. Tagebuch/Tresor/Intima bleiben unsichtbar.
 * ============================================================ */

const AKZENT = "#f08b95";

export function RedZeitmaschine({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  // Startmonat aus dem jüngsten Notiz-Datum ableiten (kein Date.now nötig fürs Rendern)
  const start = useMemo(() => {
    const alle = (db.redOs?.notizen || []).map((n) => (n.geaendert || n.erstellt || "").slice(0, 7)).filter(Boolean).sort();
    const neuest = alle[alle.length - 1] || "2026-07";
    const [j, m] = neuest.split("-");
    return { jahr: Number(j), monat: Number(m) };
  }, [db]);
  const [pos, setPos] = useState(start);
  const replay = useMemo(() => baueReplay(db, pos.jahr, pos.monat), [db, pos]);

  const blaettern = (d: number) => setPos((p) => {
    let m = p.monat + d, j = p.jahr;
    if (m < 1) { m = 12; j -= 1; } if (m > 12) { m = 1; j += 1; }
    return { jahr: j, monat: m };
  });

  const tage = [...replay.proTag.keys()];

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>⏳ Zeitmaschine</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Dein Leben Monat für Monat — aus Notizen, Gewohnheiten, Finanzen, Terminen und Zielen.
          </div>
        </div>

        {/* Monats-Navigator */}
        <div className="wow-card" style={{ padding: 12, marginBottom: 12, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <button className="wow-chip" onClick={() => blaettern(-1)} aria-label="Vorheriger Monat">← Zurück</button>
          <div style={{ fontWeight: 800, fontSize: 17 }}>{replay.label}</div>
          <button className="wow-chip" onClick={() => blaettern(1)} aria-label="Nächster Monat">Weiter →</button>
        </div>

        {/* Zusammenfassung */}
        {replay.zusammenfassung.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 14 }}>
            {replay.zusammenfassung.map((z) => (
              <span key={z.label} className="wow-chip" style={{ fontSize: 12.5 }}>{z.icon} {z.label}: <b>{z.anzahl}</b></span>
            ))}
          </div>
        )}

        {tage.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Für {replay.label} gibt es noch keine Spuren. Blättere zu einem anderen Monat — oder halte heute etwas fest.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {tage.map((tag) => (
              <div key={tag} className="wow-card" style={{ padding: 14 }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: AKZENT, marginBottom: 8 }}>
                  {new Date(tag + "T12:00:00").toLocaleDateString("de-CH", { weekday: "long", day: "numeric", month: "long" })}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  {replay.proTag.get(tag)!.map((e, i) => (
                    <button key={i} className="wow-chip" style={{ textAlign: "left", fontSize: 12.5, width: "100%", display: "flex", gap: 8 }}
                      onClick={() => { showToast(e.quelle); onNavigate(e.tab as TabId); }}>
                      <span>{e.icon}</span>
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>{e.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          Alles lokal. Tagebuch, Tresor und Intima erscheinen hier bewusst NIE.
        </div>
      </div>
    </div>
  );
}
