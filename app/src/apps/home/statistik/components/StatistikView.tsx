import { useDB } from "../../../../hooks/useDB";
import { LifeScorePanel } from "../../lifescore/components/LifeScoreView";
import { gradeColor } from "../../../learning/schule/services/SchuleService";
import { computeStatistik } from "../services/StatistikService";
import { redInZahlen } from "../services/redInZahlen";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";

export function StatistikView() {
  const [db] = useDB();
  const s = computeStatistik(db);
  const zahlen = redInZahlen(db);
  const maxH = Math.max(1, ...s.monatsDaten.map((m) => m.h));
  const maxND = Math.max(1, ...s.notenVerteilung.map((x) => x.c));

  return (
    <div className="wow-view">
      <AuroraBackground accent="#8fa5ae" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Einblicke · Auswertung</p>
          <h1>📊 Statistik</h1>
          <p>Life Score, Monatsverlauf und Notenverteilung auf einen Blick.</p>
        </div>
      </section>

      {/* 🏆 RED Life Score (RED Universe Stufe 1) */}
      <LifeScorePanel />

      {/* 🌐 Dein RED in Zahlen (R2 Welle 5) — Gesamt-Kennzahlen über alle Bereiche */}
      <section style={{ marginBottom: 16 }}>
        <h3>🌐 Dein RED in Zahlen</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12 }}>
          {zahlen.map((z) => (
            <div key={z.label} className="wow-card" style={{ padding: 14 }}>
              <div style={{ fontSize: 22, lineHeight: 1 }}>{z.icon}</div>
              <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>{z.big}</div>
              <div style={{ fontSize: 12, color: "var(--muted-c)" }}>{z.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Kennzahlen */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginBottom: 16 }}>
        <Kennzahl big={`${s.totalH.toFixed(0)} h`} label="Arbeitsstunden gesamt" />
        {s.lohn > 0 && <Kennzahl big={`${s.verdienst.toFixed(0)} €`} label="Verdienst gesamt" />}
        <Kennzahl big={s.avgNote ? s.avgNote.toFixed(2) : "–"} label="Noten-Ø gesamt" color={s.avgNote ? gradeColor(s.avgNote) : undefined} />
        <Kennzahl big={String(s.offeneHAs)} label="Offene Hausaufgaben" />
        <Kennzahl big={String(s.offeneTodos)} label="Offene To-Dos" />
        <Kennzahl big={String(s.naechsteTermine)} label="Termine (nächste 30 Tage)" />
      </div>

      {/* Arbeitsstunden letzte 6 Monate */}
      <section style={{ marginBottom: 16 }}>
        <h3>📈 Arbeitsstunden – letzte 6 Monate</h3>
        <div style={{ display: "flex", gap: 8, alignItems: "flex-end", height: 120 }}>
          {s.monatsDaten.map((m, i) => (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <div style={{ flex: 1, display: "flex", alignItems: "flex-end", width: "100%" }}>
                <div style={{ width: "100%", background: "#4f5bd5", borderRadius: "6px 6px 0 0", height: Math.max(4, (m.h / maxH) * 100) }} />
              </div>
              <div style={{ fontSize: 11, color: "var(--muted-c)" }}>{m.lbl}</div>
              <div style={{ fontSize: 11, fontWeight: 700 }}>{m.h.toFixed(0)}h</div>
            </div>
          ))}
        </div>
      </section>

      {/* Notenverteilung */}
      {s.alleNotenAnzahl > 0 && (
        <section style={{ marginBottom: 16 }}>
          <h3>📊 Notenverteilung (alle Fächer)</h3>
          <div style={{ display: "flex", gap: 8, alignItems: "flex-end", height: 100 }}>
            {s.notenVerteilung.map((x) => (
              <div key={x.g} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{ width: "100%", background: gradeColor(x.g), borderRadius: "6px 6px 0 0", height: Math.max(4, (x.c / maxND) * 80) }} />
                <div style={{ fontSize: 12, fontWeight: 700 }}>{x.g}</div>
                <div style={{ fontSize: 11, color: "var(--muted-c)" }}>{x.c}×</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Fächer-Übersicht */}
      <section style={{ marginBottom: 16 }}>
        <h3>🎓 Fächer-Übersicht</h3>
        {s.faecher.length ? (
          <table>
            <thead>
              <tr><th scope="col">Fach</th><th scope="col">Noten</th><th scope="col">Ø</th></tr>
            </thead>
            <tbody>
              {s.faecher.map((f, i) => (
                <tr key={i}>
                  <td>
                    <span style={{ display: "inline-block", width: 10, height: 10, borderRadius: "50%", background: f.color, marginRight: 6 }} />
                    <strong>{f.name}</strong>
                  </td>
                  <td>{f.anzahl}</td>
                  <td style={{ color: f.schnitt ? gradeColor(f.schnitt) : "var(--muted-c)" }}>
                    <strong>{f.schnitt ? f.schnitt.toFixed(2) : "–"}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ color: "var(--muted-c)" }}>Noch keine Fächer.</div>
        )}
      </section>
    </div>
  );
}

function Kennzahl({ big, label, color }: { big: string; label: string; color?: string }) {
  return (
    <div style={{ minWidth: 120 }}>
      <div style={{ fontSize: 24, fontWeight: 800, color }}>{big}</div>
      <div style={{ fontSize: 12, color: "var(--muted-c)" }}>{label}</div>
    </div>
  );
}
