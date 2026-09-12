import { useMemo, useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  nettoMinuten, formatStd, dezimalStd, wocheNetto, ueberzeitMinuten, formatDiff,
  leereWoche, lese, speichere, type TagEintrag,
} from "./services/ArbeitszeitService";

/* ============================================================
 * 🗓 RED Arbeitszeit (neuer Bereich, projects-Domäne).
 * Wochentabelle Start/Ende/Pause → Netto je Tag, Wochensumme,
 * Über-/Unterzeit gegen Tages-Soll. Gerätelokaler Store, reine
 * Logik in ArbeitszeitService (getestet).
 * ============================================================ */

const AKZENT = "#c57c53";

export function RedArbeitszeit() {
  const [woche, setWoche] = useState<TagEintrag[]>(() => lese());
  const [sollTag, setSollTag] = useState(8.4);

  const setzen = (i: number, feld: keyof TagEintrag, wert: string) => {
    setWoche((w) => {
      const next = w.map((t, j) => j === i ? { ...t, [feld]: feld === "pauseMin" ? (parseInt(wert) || 0) : wert } : t);
      speichere(next);
      return next;
    });
  };
  const zuruecksetzen = () => { const leer = leereWoche(); setWoche(leer); speichere(leer); };

  const gesamt = useMemo(() => wocheNetto(woche), [woche]);
  const arbeitstage = woche.filter((t) => (nettoMinuten(t.start, t.ende, t.pauseMin) ?? 0) > 0).length;
  const sollWoche = arbeitstage * sollTag;
  const diff = ueberzeitMinuten(gesamt, sollWoche);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🗓 RED Arbeitszeit</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Trage Start, Ende und Pause ein — RED rechnet Netto, Wochensumme und Über-/Unterzeit. Gerätelokal.</div>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginBottom: 12 }}>
          <label style={{ fontSize: 12.5 }}>Soll pro Arbeitstag (h){" "}
            <input type="number" step="0.1" min="0" max="24" value={sollTag} onChange={(e) => setSollTag(Math.max(0, Math.min(24, parseFloat(e.target.value) || 0)))} style={{ width: 70 }} />
          </label>
          <button onClick={zuruecksetzen}>↺ Woche leeren</button>
        </div>

        <div className="wow-card" style={{ padding: 12, overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5, minWidth: 480 }}>
            <thead>
              <tr style={{ textAlign: "left", opacity: 0.7, fontSize: 12 }}>
                <th scope="col" style={{ padding: "4px 8px" }}>Tag</th>
                <th scope="col" style={{ padding: "4px 8px" }}>Start</th>
                <th scope="col" style={{ padding: "4px 8px" }}>Ende</th>
                <th scope="col" style={{ padding: "4px 8px" }}>Pause (min)</th>
                <th scope="col" style={{ padding: "4px 8px", textAlign: "right" }}>Netto</th>
              </tr>
            </thead>
            <tbody>
              {woche.map((t, i) => {
                const netto = nettoMinuten(t.start, t.ende, t.pauseMin);
                return (
                  <tr key={t.tag} style={{ borderTop: "1px solid rgba(255,255,255,.06)" }}>
                    <td style={{ padding: "5px 8px", fontWeight: 700 }}>{t.tag}</td>
                    <td style={{ padding: "5px 8px" }}><input type="time" value={t.start} onChange={(e) => setzen(i, "start", e.target.value)} aria-label={`${t.tag} Start`} style={{ width: 110 }} /></td>
                    <td style={{ padding: "5px 8px" }}><input type="time" value={t.ende} onChange={(e) => setzen(i, "ende", e.target.value)} aria-label={`${t.tag} Ende`} style={{ width: 110 }} /></td>
                    <td style={{ padding: "5px 8px" }}><input type="number" min="0" max="600" value={t.pauseMin || ""} onChange={(e) => setzen(i, "pauseMin", e.target.value)} aria-label={`${t.tag} Pause in Minuten`} placeholder="0" style={{ width: 70 }} /></td>
                    <td style={{ padding: "5px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums", fontWeight: netto ? 700 : 400, opacity: netto ? 1 : 0.5 }}>{netto != null && netto > 0 ? formatStd(netto) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="wow-card" style={{ padding: 16, marginTop: 12, display: "flex", flexWrap: "wrap", gap: 20 }} role="status" aria-live="polite">
          <div>
            <div style={{ fontSize: 11.5, opacity: 0.6 }}>Woche gesamt</div>
            <div style={{ fontSize: 22, fontWeight: 800 }}>{formatStd(gesamt)}</div>
            <div style={{ fontSize: 11.5, opacity: 0.6 }}>{dezimalStd(gesamt)} h · {arbeitstage} Arbeitstage</div>
          </div>
          <div>
            <div style={{ fontSize: 11.5, opacity: 0.6 }}>Soll ({dezimalStd(sollWoche * 60)} h)</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: diff >= 0 ? "#7ea88b" : "#c98a6a" }}>{formatDiff(diff)}</div>
            <div style={{ fontSize: 11.5, opacity: 0.6 }}>{diff >= 0 ? "Überzeit" : "Unterzeit"}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
