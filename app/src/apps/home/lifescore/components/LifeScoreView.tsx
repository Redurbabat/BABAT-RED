import { useEffect } from "react";
import { useDB } from "../../../../hooks/useDB";
import {
  berechneLifeScore,
  lifeScoreVerlauf,
  speichereLifeScoreHeute,
} from "../services/LifeScoreService";

/* ============================================================
 * 🏆 RED Life Score — Anzeige (RED Universe Stufe 1).
 * Grosser Score-Ring + Bereichs-Balken + 14-Tage-Verlauf.
 * Speichert beim Öffnen still den heutigen Snapshot (1×/Tag,
 * idempotent). Ruhiges, dunkles Design im Stil der Statistik.
 * ============================================================ */
export function LifeScorePanel() {
  const [db, update] = useDB();
  const ergebnis = berechneLifeScore(db);
  const verlauf = lifeScoreVerlauf(db).slice(-14);

  // Heutigen Snapshot persistieren (idempotent — überschreibt nur den Tag).
  useEffect(() => {
    if (ergebnis.score !== null) update(speichereLifeScoreHeute());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const s = ergebnis.stufe;
  const R = 52;
  const umfang = 2 * Math.PI * R;
  const anteil = (ergebnis.score ?? 0) / 100;

  return (
    <section style={{ marginBottom: 20 }}>
      <h2>🏆 RED Life Score</h2>
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap", alignItems: "stretch" }}>
        {/* Score-Ring */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, minWidth: 150 }}>
          <svg width="132" height="132" viewBox="0 0 132 132" role="img"
            aria-label={`Life Score: ${ergebnis.score ?? "keine Daten"} von 100`}>
            <circle cx="66" cy="66" r={R} fill="none" stroke="var(--border-c)" strokeWidth="10" />
            <circle
              cx="66" cy="66" r={R} fill="none"
              stroke={s.farbe} strokeWidth="10" strokeLinecap="round"
              strokeDasharray={`${umfang * anteil} ${umfang}`}
              transform="rotate(-90 66 66)"
              style={{ transition: "stroke-dasharray .8s ease" }}
            />
            <text x="66" y="62" textAnchor="middle" style={{ fill: "var(--text-c, #e2e8f0)", fontSize: 30, fontWeight: 800 }}>
              {ergebnis.score ?? "–"}
            </text>
            <text x="66" y="82" textAnchor="middle" style={{ fill: "var(--muted-c)", fontSize: 11 }}>
              von 100
            </text>
          </svg>
          <div style={{ fontWeight: 700, color: s.farbe }}>{s.ico} {s.label}</div>
          {/* Ehrlichkeit: wie viel Datenbasis steckt hinter dem Score? */}
          <div style={{ fontSize: 12, opacity: 0.65 }} data-e2e="lifescore-aktiv">
            {ergebnis.aktiv}/{ergebnis.gesamt} Bereiche aktiv
            {ergebnis.aktiv < ergebnis.gesamt && " — leere Bereiche zählen als 0"}
          </div>
        </div>

        {/* Bereichs-Balken */}
        <div style={{ flex: 1, minWidth: 260, display: "flex", flexDirection: "column", gap: 8, justifyContent: "center" }}>
          {ergebnis.teile.map((t) => (
            <div key={t.id}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 3 }}>
                <span style={{ fontWeight: 600 }}>{t.ico} {t.label}</span>
                <span style={{ color: "var(--muted-c)" }}>
                  {t.wert === null ? "—" : `${t.wert}`}<span style={{ opacity: .6 }}> · {t.detail}</span>
                </span>
              </div>
              <div role="progressbar" aria-valuenow={Math.round(t.wert ?? 0)} aria-valuemin={0} aria-valuemax={100} aria-label={t.label} style={{ height: 6, background: "var(--border-c)", borderRadius: 99, overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${t.wert ?? 0}%`,
                    background: t.wert === null ? "transparent" : s.farbe,
                    opacity: t.wert === null ? 0 : 0.45 + (t.wert / 100) * 0.55,
                    borderRadius: 99,
                    transition: "width .6s ease",
                  }}
                />
              </div>
            </div>
          ))}
          <p className="red-muted" style={{ fontSize: 11, marginTop: 2 }}>
            Bereiche ohne erfasste Daten (—) zählen nicht mit — keine Strafe fürs Nicht-Tracken. Alles wird lokal berechnet.
          </p>
          {/* 500er #363: Erklär-Karte — so setzt sich der Score zusammen */}
          <details style={{ fontSize: 12, marginTop: 4 }} data-e2e="lifescore-erklaerung">
            <summary style={{ cursor: "pointer", opacity: 0.8 }}>ℹ️ So setzt sich der Score zusammen</summary>
            <div style={{ marginTop: 6, opacity: 0.8, lineHeight: 1.6 }}>
              Jeder Bereich liefert 0–100 Punkte und geht mit seinem Gewicht in den Schnitt ein:{" "}
              {ergebnis.teile.map((t) => `${t.label} ${t.gewicht}%`).join(" · ")}.
              Bereiche ohne Daten werden aus der Rechnung genommen (das Gewicht verteilt sich auf die aktiven).
              Der Score ist eine lokale Momentaufnahme — kein Urteil.
            </div>
          </details>
        </div>

        {/* 14-Tage-Verlauf */}
        {verlauf.length > 1 && (
          <div style={{ minWidth: 190 }}>
            <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 6 }}>Verlauf (14 Tage)</div>
            <div style={{ display: "flex", gap: 3, alignItems: "flex-end", height: 84 }}>
              {verlauf.map((v) => (
                <div
                  key={v.datum}
                  title={`${v.datum}: ${v.score}`}
                  style={{
                    flex: 1,
                    height: Math.max(6, (v.score / 100) * 84),
                    background: v.score >= 65 ? "#37b24d" : v.score >= 50 ? "#f59f00" : "#f76707",
                    opacity: 0.85,
                    borderRadius: "4px 4px 0 0",
                  }}
                />
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "var(--muted-c)", marginTop: 4 }}>
              <span>{verlauf[0].datum.slice(5)}</span>
              <span>{verlauf[verlauf.length - 1].datum.slice(5)}</span>
            </div>
            <div style={{ fontSize: 12, marginTop: 8 }}>
              Ø <strong>{Math.round(verlauf.reduce((s, v) => s + v.score, 0) / verlauf.length)}</strong>
              <span style={{ color: "var(--muted-c)" }}>
                {" "}· Bester Tag: <strong>{[...verlauf].sort((a, b) => b.score - a.score)[0].score}</strong>
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
