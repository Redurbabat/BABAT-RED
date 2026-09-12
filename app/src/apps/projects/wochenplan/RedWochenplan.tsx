import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { baueWochenplan } from "./services/WochenplanService";

/* 🗓 RED Wochenplan (Path 2.0) — 7-Tage-Lernplan, rein abgeleitet. */
const AKZENT = "#34d399";

export function RedWochenplan({ onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const tage = useMemo(() => baueWochenplan(db), [db]);
  const gesamt = tage.reduce((s, t) => s + t.punkte.length, 0);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🗓 RED Wochenplan</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Dein Lernplan für 7 Tage — abgeleitet aus Prüfungen, Recall & LEXIS. {gesamt} Vorschläge.</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {tage.map((t) => (
            <div key={t.datum} className="wow-card" style={{ padding: 14, borderLeft: t.heute ? `3px solid ${AKZENT}` : "3px solid var(--panel-2)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: t.punkte.length ? 8 : 0 }}>
                <span style={{ fontWeight: 700 }}>{t.wochentag}</span>
                <span style={{ fontSize: 11.5, opacity: 0.6 }}>{t.datum.slice(5)}</span>
                {t.heute && <span className="wow-chip" style={{ fontSize: 10, color: AKZENT }}>heute</span>}
              </div>
              {t.punkte.length === 0 ? (
                <div style={{ fontSize: 12.5, opacity: 0.5 }}>Frei — oder kurz wiederholen.</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {t.punkte.map((p, i) => (
                    <button key={i} onClick={() => onNavigate(p.tab)}
                      style={{ display: "flex", alignItems: "center", gap: 10, textAlign: "left", padding: "8px 10px", borderRadius: 10, border: "1px solid var(--panel-2)", background: "transparent", cursor: "pointer" }}>
                      <span style={{ fontSize: 17 }}>{p.icon}</span>
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ display: "block", fontWeight: 600, fontSize: 13.5 }}>{p.titel}</span>
                        <span style={{ display: "block", fontSize: 11.5, opacity: 0.6 }}>{p.detail}</span>
                      </span>
                      <span style={{ opacity: 0.5 }}>→</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
          <button className="wow-chip" onClick={() => onNavigate("path")}>Heute-Session (RED Path) →</button>
        </div>
      </div>
    </div>
  );
}
