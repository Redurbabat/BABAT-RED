import { useMemo } from "react";
import { Bar, BarChart, Cell, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Flashcard } from "../../../database/schema";
import { chartAchse, chartGitter, chartTooltip } from "../../../components/standard/chartTheme";
import {
  workloadVorschau, masteryVerteilung, prognoseRetention, recallProFach,
  empfohleneTagesmenge, MASTERY_LABEL, type MasteryStufe,
} from "./services/RecallAnalytik";

/* ============================================================
 * 📊 Recall-Analytics-Panel — visualisiert die abgeleiteten Kennzahlen aus
 * RecallAnalytik.ts (Regel 35: Recharts + gemeinsames chartTheme). Gold-
 * Graphit-Palette, keine Neon-Serien. Additiv unter RED Recall.
 * ============================================================ */

const STUFE_FARBE: Record<MasteryStufe, string> = {
  neu: "#8fa5ae", lernend: "#b5675f", jung: "#e0404d", reif: "#f2a7ab", gefestigt: "#3fb950",
};

function kurzTag(datum: string): string {
  const d = new Date(datum + "T12:00:00");
  return d.toLocaleDateString("de-CH", { weekday: "short" });
}

export function RecallAnalytikPanel({ karten, fachName }: { karten: Flashcard[]; fachName: (id: string) => string }) {
  const workload = useMemo(() => workloadVorschau(karten, undefined, 7).map((w) => ({ ...w, tag: kurzTag(w.datum) })), [karten]);
  const mastery = useMemo(() => {
    const v = masteryVerteilung(karten);
    return (Object.keys(v) as MasteryStufe[]).map((s) => ({ stufe: s, label: MASTERY_LABEL[s], anzahl: v[s] }));
  }, [karten]);
  const prognose = useMemo(() => prognoseRetention(karten, new Date(), 7), [karten]);
  const proFach = useMemo(() => recallProFach(karten, new Date()).slice(0, 6), [karten]);
  const pensum = useMemo(() => empfohleneTagesmenge(karten, undefined, 7), [karten]);

  const workloadMax = Math.max(1, ...workload.map((w) => w.faellig));

  // A11y: die recharts-SVGs haben ohne Text-Alternative keinen Sinn für
  // Screenreader — knappe, aber datenvollständige Beschriftung (Muster: Daten-
  // grafiken als role="img" mit aria-label, wie im übrigen RED OS).
  const workloadLabel = `Balkendiagramm — fällige Karten je Tag: ${workload.map((w) => `${w.tag} ${w.faellig}`).join(", ")}`;
  const masteryLabel = `Balkendiagramm — Reifegrad der Karten: ${mastery.map((m) => `${m.label} ${m.anzahl}`).join(", ")}`;

  return (
    <div className="wow-card" style={{ padding: 16, marginTop: 16, display: "flex", flexDirection: "column", gap: 18 }} data-e2e="recall-analytik">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, flexWrap: "wrap" }}>
        <div>
          <strong style={{ fontSize: 14 }}>📊 Recall-Analyse</strong>
          <div style={{ fontSize: 11.5, opacity: 0.6, marginTop: 2 }}>Deine Erinnerungs-Gesundheit auf einen Blick — abgeleitet aus der FSRS-Schicht.</div>
        </div>
        {pensum > 0 && (
          <span style={{ fontSize: 12, padding: "4px 10px", borderRadius: 999, background: "rgba(224,64,77,0.12)", border: "1px solid var(--border-c)", whiteSpace: "nowrap" }}
            title="Empfohlene Karten pro Tag, um die nächsten 7 Tage gleichmäßig abzuarbeiten">
            🎯 {pensum} Karten/Tag
          </span>
        )}
      </div>

      {/* Retentions-Prognose */}
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", padding: "10px 14px", borderRadius: 10, background: "var(--panel-2)" }}>
        <div>
          <div style={{ fontSize: 11, opacity: 0.6 }}>Ø Recall jetzt</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#3fb950" }}>{prognose.jetzt}%</div>
        </div>
        <div style={{ fontSize: 20, opacity: 0.5 }}>→</div>
        <div>
          <div style={{ fontSize: 11, opacity: 0.6 }}>in {prognose.tage} Tagen ohne Üben</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: prognose.spaeter < 70 ? "var(--red-ink-schlecht)" : "#e0404d" }}>{prognose.spaeter}%</div>
        </div>
        <div style={{ flex: 1, minWidth: 140, fontSize: 11.5, opacity: 0.65 }}>
          {prognose.jetzt - prognose.spaeter >= 10
            ? `Ohne Wiederholung verlierst du ${prognose.jetzt - prognose.spaeter} Prozentpunkte — dranbleiben lohnt sich.`
            : "Dein Wissen bleibt stabil. Weiter so."}
        </div>
      </div>

      {/* Workload-Vorschau */}
      <div>
        <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>Fällige Karten — nächste 7 Tage</div>
        <div style={{ width: "100%", height: 150 }} role="img" aria-label={workloadLabel}>
          <ResponsiveContainer>
            <BarChart data={workload} margin={{ top: 6, right: 8, bottom: 0, left: -22 }}>
              <CartesianGrid {...chartGitter} />
              <XAxis dataKey="tag" {...chartAchse} />
              <YAxis {...chartAchse} allowDecimals={false} />
              <Tooltip {...chartTooltip} formatter={(v) => [`${v} fällig`, ""]} labelFormatter={(l) => `${l}`} />
              <Bar dataKey="faellig" radius={[3, 3, 0, 0]} isAnimationActive={false}>
                {workload.map((w, i) => (
                  <Cell key={i} fill={w.faellig >= workloadMax && workloadMax > 3 ? "#b5675f" : "#e0404d"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Mastery-Verteilung */}
      <div>
        <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>Reifegrad deiner Karten</div>
        <div style={{ width: "100%", height: 150 }} role="img" aria-label={masteryLabel}>
          <ResponsiveContainer>
            <BarChart data={mastery} margin={{ top: 6, right: 8, bottom: 0, left: -22 }}>
              <CartesianGrid {...chartGitter} />
              <XAxis dataKey="label" {...chartAchse} />
              <YAxis {...chartAchse} allowDecimals={false} />
              <Tooltip {...chartTooltip} formatter={(v) => [`${v} Karten`, ""]} />
              <Bar dataKey="anzahl" radius={[3, 3, 0, 0]} isAnimationActive={false}>
                {mastery.map((m) => <Cell key={m.stufe} fill={STUFE_FARBE[m.stufe]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recall je Fach */}
      {proFach.length > 1 && (
        <div>
          <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>Recall je Fach</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {proFach.map((f) => (
              <div key={f.fachId} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5 }}>
                <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{fachName(f.fachId)}</span>
                <span style={{ opacity: 0.6, whiteSpace: "nowrap", fontSize: 11 }}>{f.faellig} fällig</span>
                <div role="progressbar" aria-valuenow={f.oRecall} aria-valuemin={0} aria-valuemax={100} aria-label={`Recall ${fachName(f.fachId)}`} style={{ width: 90, height: 7, borderRadius: 99, background: "var(--panel-2)" }}>
                  <div style={{ height: "100%", width: `${f.oRecall}%`, borderRadius: 99, background: f.oRecall < 60 ? "#b5675f" : "#3fb950" }} />
                </div>
                <span style={{ width: 34, textAlign: "right", fontWeight: 600 }}>{f.oRecall}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
