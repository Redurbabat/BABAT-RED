import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { formatCHF } from "../../../../utils/format";
import { fmtDate } from "../../../../utils/date";
import { ausgabenHeatmap, jahresvergleich, verfuegbareJahre } from "../services/FinanzStatistikService";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { chartAchse, chartGitter, chartTooltip } from "../../../../components/standard/chartTheme";

const WOCHENTAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const MONATE_KURZ = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];

/** 📊 Ausgaben-Heatmap (12 Wochen, GitHub-Stil) + Jahresvergleich
 * (Ausgaben je Monat, Jahr vs. Vorjahr). Rein abgeleitet, kein Speicher. */
export function FinanzStatistik() {
  const [db] = useDB();
  const eintraege = db.finanzen.eintraege;
  const jahre = verfuegbareJahre(eintraege);
  const [jahr, setJahr] = useState(jahre[0] ?? new Date().getFullYear());
  const [tagOffen, setTagOffen] = useState<string | null>(null); // 500er #261
  const tagesBuchungen = tagOffen ? eintraege.filter((e) => e.date === tagOffen && e.typ === "aus") : [];

  const heatmap = ausgabenHeatmap(eintraege, 12);
  const maxTag = Math.max(1, ...heatmap.flat().map((z) => z.betrag));
  const vergleich = jahresvergleich(eintraege, jahr);
  const jvChart = vergleich.map((v) => ({ monat: MONATE_KURZ[v.monat - 1], aktuell: v.aktuell, vorjahr: v.vorjahr }));
  const hatVorjahr = vergleich.some((v) => v.vorjahr > 0);
  const summeAktuell = vergleich.reduce((s, v) => s + v.aktuell, 0);
  const summeVorjahr = vergleich.reduce((s, v) => s + v.vorjahr, 0);

  function farbe(betrag: number): string {
    if (betrag <= 0) return "var(--panel-2)";
    const stufe = betrag / maxTag;
    if (stufe < 0.25) return "#4f5bd533";
    if (stufe < 0.5) return "#4f5bd566";
    if (stufe < 0.75) return "#4f5bd5aa";
    return "#4f5bd5";
  }

  return (
    <div className="panel">
      <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>
        📊 Ausgaben-Muster
      </div>

      {/* Heatmap */}
      <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 6 }}>Letzte 12 Wochen (dunkler = mehr ausgegeben)</div>
      <div style={{ overflowX: "auto", marginBottom: 16 }}>
        <table style={{ borderCollapse: "separate", borderSpacing: 3 }}>
          <tbody>
            {heatmap.map((zeile, t) => (
              <tr key={t}>
                <td style={{ fontSize: 10, color: "var(--muted-c)", paddingRight: 4 }}>{WOCHENTAGE[t]}</td>
                {zeile.map((z) => (
                  <td
                    key={z.date}
                    title={`${fmtDate(z.date)}: ${z.betrag ? formatCHF(z.betrag) : "keine Ausgaben"}`}
                    onClick={() => setTagOffen(tagOffen === z.date ? null : z.date)}
                    style={{ width: 14, height: 14, borderRadius: 3, background: farbe(z.betrag), cursor: "pointer", outline: tagOffen === z.date ? "2px solid var(--accent-c)" : "none" }}
                  />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 500er #261: Klick auf einen Heatmap-Tag zeigt die Buchungen des Tages */}
      {tagOffen && (
        <div style={{ marginBottom: 16, padding: 10, borderRadius: 10, background: "var(--panel-2)" }} data-e2e="heatmap-tag">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5 }}>
            <b>📅 {fmtDate(tagOffen)} — {tagesBuchungen.length} Ausgabe{tagesBuchungen.length === 1 ? "" : "n"}</b>
            <button onClick={() => setTagOffen(null)} aria-label="Tages-Detail schließen" title="Tages-Detail schließen" style={{ fontSize: 11 }}>✕</button>
          </div>
          {tagesBuchungen.length === 0 && <div style={{ fontSize: 12, color: "var(--muted-c)", marginTop: 4 }}>Keine Ausgaben an diesem Tag.</div>}
          {tagesBuchungen.map((e) => (
            <div key={e.id} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 12.5, marginTop: 4 }}>
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.note || e.kat}</span>
              <span style={{ color: "var(--muted-c)" }}>{e.kat}</span>
              <strong>−{formatCHF(e.betrag)}</strong>
            </div>
          ))}
        </div>
      )}

      {/* Jahresvergleich */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, flexWrap: "wrap", gap: 8 }}>
        <div style={{ fontSize: 12, color: "var(--muted-c)" }}>
          Jahresvergleich: Ausgaben {jahr}{hatVorjahr ? ` vs. ${jahr - 1}` : ""}
          {" — "}{formatCHF(summeAktuell)}{hatVorjahr ? ` vs. ${formatCHF(summeVorjahr)}` : ""}
        </div>
        {jahre.length > 1 && (
          <select value={jahr} onChange={(e) => setJahr(parseInt(e.target.value, 10))} style={{ width: "auto" }} aria-label="Jahr">
            {jahre.map((j) => <option key={j} value={j}>{j}</option>)}
          </select>
        )}
      </div>
      <div style={{ width: "100%", height: 210, marginTop: 4 }} data-e2e="jahresvergleich-chart">
        <ResponsiveContainer>
          <BarChart data={jvChart} margin={{ top: 6, right: 8, bottom: 0, left: -14 }}>
            <CartesianGrid {...chartGitter} />
            <XAxis dataKey="monat" {...chartAchse} />
            <YAxis {...chartAchse} />
            <Tooltip {...chartTooltip} />
            {hatVorjahr && <Bar dataKey="vorjahr" name={`${jahr - 1}`} fill="var(--muted-c)" fillOpacity={0.45} radius={[3, 3, 0, 0]} />}
            <Bar dataKey="aktuell" name={`${jahr}`} fill="var(--accent-c)" radius={[3, 3, 0, 0]} />
            {hatVorjahr && <Legend wrapperStyle={{ fontSize: 11 }} />}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
