import { useMemo, useState } from "react";
import { Bar, BarChart, Cell, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useDB } from "../../../../hooks/useDB";
import { chartAchse, chartGitter, chartTooltip } from "../../../../components/standard/chartTheme";
import { fachSchnitt } from "../services/SchuleService";
import {
  gesamtSchnitt, rundeZehntel, notenVerteilung, besteUndSchwaechste,
  risikoFaecher, bestandenQuote, szenario, gesamtNotenProMonat,
} from "../services/NotenAnalyse";

/* ============================================================
 * 📊 Noten-Analyse-Karte — visualisiert die Rollups aus NotenAnalyse.ts
 * (Regel 35: Recharts + chartTheme). Enthält einen interaktiven
 * Was-wäre-wenn-Rechner. Gold-Graphit-Palette. Additiv im Schule-Bericht.
 * ============================================================ */

function balkenFarbe(bucket: number): string {
  if (bucket < 4) return "#b5675f"; // ungenügend
  if (bucket === 4) return "#e0404d"; // knapp genügend
  return "#3fb950"; // gut
}

export function NotenAnalyseKarte() {
  const [db] = useDB();
  const [semFilter, setSemFilter] = useState("");
  // Welle L3 (Härtung, CLAUDE.md §7): Deps auf db statt db.faecher — der Store
  // mutiert in place, db.faecher behält die Referenz und Memos würden nach
  // einem Noten-Eintrag nicht neu rechnen (Muster KartenTabelle).
  const faecher = useMemo(
    () => (semFilter ? db.faecher.filter((f) => f.semesterId === semFilter) : db.faecher),
    [db, semFilter],
  );

  const verlauf = useMemo(() => gesamtNotenProMonat(faecher), [db, faecher]);
  const gesamt = useMemo(() => gesamtSchnitt(faecher), [db, faecher]);
  const quote = useMemo(() => bestandenQuote(faecher), [db, faecher]);
  const risiko = useMemo(() => risikoFaecher(faecher), [db, faecher]);
  const { beste, schwaechste } = useMemo(() => besteUndSchwaechste(faecher), [db, faecher]);
  const verteilung = useMemo(() => {
    const v = notenVerteilung(faecher);
    return [1, 2, 3, 4, 5, 6].map((n) => ({ note: String(n), anzahl: v[n] }));
  }, [db, faecher]);

  const benotete = faecher.filter((f) => f.noten.some((n) => !n.dispensiert));
  const [wwFach, setWwFach] = useState(benotete[0]?.id || "");
  const [wwWert, setWwWert] = useState("5");
  const [wwGew, setWwGew] = useState("1");

  const wwZielFach = benotete.find((f) => f.id === wwFach) || benotete[0];
  const wwNeu = wwZielFach ? szenario(wwZielFach, parseFloat(wwWert) || 0, parseFloat(wwGew) || 1) : 0;
  const wwAlt = wwZielFach ? fachSchnitt(wwZielFach) : 0;

  if (!benotete.length) {
    return (
      <div style={{ border: "1px solid var(--border-c)", borderRadius: 12, padding: 16, color: "var(--muted-c)" }}>
        📊 Noch keine Noten für die Analyse. Trage in einem Fach die erste Note ein.
      </div>
    );
  }

  return (
    <div style={{ border: "1px solid var(--border-c)", borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <strong style={{ fontSize: 15 }}>📊 Noten-Analyse</strong>
        {db.semester.length > 1 && (
          <select value={semFilter} onChange={(e) => setSemFilter(e.target.value)} aria-label="Semester filtern" style={{ fontSize: 12.5 }}>
            <option value="">Alle Semester</option>
            {db.semester.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        )}
      </div>

      {/* Kennzahlen */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <div style={{ padding: "8px 14px", borderRadius: 8, background: "var(--panel-2)", borderLeft: "3px solid #e0404d" }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#e0404d" }}>{gesamt ? rundeZehntel(gesamt).toFixed(1) : "—"}</div>
          <div style={{ fontSize: 11, color: "var(--muted-c)" }}>Gesamtschnitt</div>
        </div>
        <div style={{ padding: "8px 14px", borderRadius: 8, background: "var(--panel-2)", borderLeft: "3px solid #3fb950" }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#3fb950" }}>{quote}%</div>
          <div style={{ fontSize: 11, color: "var(--muted-c)" }}>Fächer ≥ 4</div>
        </div>
        <div style={{ padding: "8px 14px", borderRadius: 8, background: "var(--panel-2)", borderLeft: `3px solid ${risiko.length ? "#b5675f" : "#8fa5ae"}` }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: risiko.length ? "var(--red-ink-schlecht)" : "#8fa5ae" }}>{risiko.length}</div>
          <div style={{ fontSize: 11, color: "var(--muted-c)" }}>Risiko-Fächer</div>
        </div>
      </div>

      {/* Beste / schwächste */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", fontSize: 13 }}>
        {beste && <span>🏅 Stärkstes Fach: <strong>{beste.name}</strong> ({fachSchnitt(beste).toFixed(2)})</span>}
        {schwaechste && beste?.id !== schwaechste.id && <span>🎯 Schwächstes Fach: <strong>{schwaechste.name}</strong> ({fachSchnitt(schwaechste).toFixed(2)})</span>}
      </div>

      {/* Notenverteilung */}
      <div>
        <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>Notenverteilung (alle Fächer)</div>
        <div style={{ width: "100%", height: 150 }}>
          <ResponsiveContainer>
            <BarChart data={verteilung} margin={{ top: 6, right: 8, bottom: 0, left: -24 }}>
              <CartesianGrid {...chartGitter} />
              <XAxis dataKey="note" {...chartAchse} />
              <YAxis {...chartAchse} allowDecimals={false} />
              <Tooltip {...chartTooltip} formatter={(v) => [`${v}× Note`, ""]} />
              <Bar dataKey="anzahl" radius={[3, 3, 0, 0]} isAnimationActive={false}>
                {verteilung.map((d) => <Cell key={d.note} fill={balkenFarbe(Number(d.note))} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Monats-Verlauf (Gesamtschnitt über die Zeit) */}
      {verlauf.length >= 2 && (
        <div>
          <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>Schnitt-Verlauf (alle Fächer)</div>
          <div style={{ width: "100%", height: 150 }}>
            <ResponsiveContainer>
              <LineChart data={verlauf} margin={{ top: 6, right: 8, bottom: 0, left: -24 }}>
                <CartesianGrid {...chartGitter} />
                <XAxis dataKey="monat" {...chartAchse} />
                <YAxis {...chartAchse} domain={[1, 6]} ticks={[1, 2, 3, 4, 5, 6]} />
                <Tooltip {...chartTooltip} formatter={(v) => [`Ø ${Number(v).toFixed(2)}`, ""]} />
                <Line type="monotone" dataKey="schnitt" stroke="#e0404d" strokeWidth={2} dot={{ r: 3, fill: "#e0404d", strokeWidth: 0 }} activeDot={{ r: 5 }} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Risiko-Fächer */}
      {risiko.length > 0 && (
        <div style={{ padding: "8px 12px", borderRadius: 8, background: "rgba(181,103,95,0.10)", border: "1px solid var(--border-c)", fontSize: 12.5 }}>
          ⚠️ Unter 4: {risiko.map((f) => `${f.name} (${fachSchnitt(f).toFixed(2)})`).join(" · ")}
        </div>
      )}

      {/* Was-wäre-wenn-Rechner */}
      <div style={{ padding: "10px 12px", borderRadius: 8, background: "var(--panel-2)" }}>
        <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>🔮 Was-wäre-wenn</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", fontSize: 13 }}>
          <span>Wenn</span>
          <select value={wwFach} onChange={(e) => setWwFach(e.target.value)} aria-label="Fach für Was-wäre-wenn">
            {benotete.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
          <span>eine</span>
          <input type="number" step="0.1" min="1" max="6" value={wwWert} onChange={(e) => setWwWert(e.target.value)} aria-label="Hypothetische Note" style={{ width: 66 }} />
          <span>mit Gewicht</span>
          <input type="number" step="0.1" min="0" value={wwGew} onChange={(e) => setWwGew(e.target.value)} aria-label="Gewichtung" style={{ width: 60 }} />
          <span>bekommt:</span>
        </div>
        <div style={{ marginTop: 8, fontSize: 14 }}>
          Neuer Schnitt: <strong style={{ color: wwNeu >= 4 ? "#3fb950" : "var(--red-ink-schlecht)" }}>{wwNeu.toFixed(2)}</strong>
          <span style={{ color: "var(--muted-c)", marginLeft: 8, fontSize: 12.5 }}>
            (aktuell {wwAlt.toFixed(2)}, {wwNeu >= wwAlt ? "+" : ""}{(wwNeu - wwAlt).toFixed(2)})
          </span>
        </div>
      </div>
    </div>
  );
}
