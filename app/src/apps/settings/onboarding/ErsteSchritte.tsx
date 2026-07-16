import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import {
  schritte,
  fortschritt,
  zeigeOnboarding,
  onboardingSchliessen,
  beispieleAnlegen,
} from "./services/OnboardingService";

/* ============================================================
 * 🚀 Erste-Schritte-Banner (Onboarding 2.0). Erscheint oben im Dashboard
 * NUR für neue Nutzer und blendet sich aus, sobald alle Schritte erledigt
 * sind oder der Nutzer schließt. Reine Ableitung aus den Daten.
 * ============================================================ */

const AKZENT = "#f59e0b";

export function ErsteSchritte({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const [db, update] = useDB();
  const sichtbar = useMemo(() => zeigeOnboarding(db), [db]);
  const liste = useMemo(() => schritte(db), [db]);
  const fp = useMemo(() => fortschritt(db), [db]);

  if (!sichtbar) return null;

  return (
    <div className="wow-card" style={{ padding: 18, marginBottom: 16, borderLeft: `3px solid ${AKZENT}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
        <div style={{ fontSize: 24 }}>🚀</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 16 }}>Willkommen — deine ersten Schritte</div>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>{fp.erledigt}/{fp.gesamt} erledigt · RED wächst mit dir</div>
        </div>
        <button className="wow-chip" style={{ fontSize: 12 }} onClick={() => update(onboardingSchliessen())}>
          Ausblenden
        </button>
      </div>

      <div role="progressbar" aria-valuenow={Math.round(fp.prozent)} aria-valuemin={0} aria-valuemax={100} aria-label="Onboarding-Fortschritt" style={{ height: 6, borderRadius: 999, background: "var(--panel-2)", marginBottom: 12, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${fp.prozent}%`, background: AKZENT, transition: "width .3s" }} />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {liste.map((s) => (
          <button key={s.id} onClick={() => onNavigate(s.tab)}
            style={{
              display: "flex", alignItems: "center", gap: 12, textAlign: "left", padding: "10px 12px",
              borderRadius: 12, opacity: s.erledigt ? 0.6 : 1,
              border: "1px solid var(--panel-2)", background: "transparent", cursor: "pointer",
            }}>
            <span style={{ fontSize: 18 }}>{s.erledigt ? "✅" : s.icon}</span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ fontWeight: 600, fontSize: 14, textDecoration: s.erledigt ? "line-through" : "none" }}>{s.titel}</span>
              <span style={{ display: "block", fontSize: 12, opacity: 0.6 }}>{s.detail}</span>
            </span>
            {!s.erledigt && <span style={{ fontSize: 12, opacity: 0.6 }}>→</span>}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
        <button className="wow-btn" style={{ fontWeight: 600 }}
          onClick={() => { update(beispieleAnlegen()); }}>
          ✨ Beispiele anlegen
        </button>
        <span style={{ fontSize: 11.5, opacity: 0.55, alignSelf: "center" }}>
          Legt je ein Beispiel (Notiz, Karte, Ziel, Gewohnheit) an — zum Ausprobieren.
        </span>
      </div>
    </div>
  );
}
