import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { aktivitaetsHeatmap, heatmapStufe, schwaechenRadar, leitnerBoxen } from "./services/LernlaborService";
import { lernMomentum, wochentagVerteilung, besterWochentag } from "./services/LernTrendService";

/* ============================================================
 * 🔬 RED Lernlabor — Aktivitäts-Heatmap, Lern-Momentum, Wochen-Rhythmus,
 * Schwächen-Radar, Leitner-Box.
 * Rein abgeleitete Visualisierungen deiner Lerndaten (nichts wird gespeichert).
 * ============================================================ */

const AKZENT = "#8fa5ae";
const GOLD = "#e0404d";
const CHAMP = "#f2a7ab";
const GRUEN = "#3fb950";
const ZIEGEL = "#b5675f";
const STAHL = "#8fa5ae";
const HEAT = ["rgba(255,255,255,0.06)", "#3a3222", "#6b5836", "#a8894f", "#f2a7ab"];

export function RedLernlabor({ onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const heat = useMemo(() => aktivitaetsHeatmap(db), [db]);
  const radar = useMemo(() => schwaechenRadar(db), [db]);
  const boxen = useMemo(() => leitnerBoxen(db), [db]);
  const momentum = useMemo(() => lernMomentum(db), [db]);
  const verteilung = useMemo(() => wochentagVerteilung(db), [db]);
  const bester = useMemo(() => besterWochentag(verteilung), [verteilung]);
  const maxHeat = useMemo(() => Math.max(1, ...heat.map((h) => h.wert)), [heat]);
  const aktiveTage = heat.filter((h) => h.wert > 0).length;
  const maxBox = Math.max(1, ...boxen.map((b) => b.anzahl));

  const trendFarbe = momentum.richtung === "hoch" ? GRUEN : momentum.richtung === "runter" ? ZIEGEL : STAHL;
  const trendPfeil = momentum.richtung === "hoch" ? "▲" : momentum.richtung === "runter" ? "▼" : "▬";
  const trendText = momentum.richtung === "hoch" ? "steigend" : momentum.richtung === "runter" ? "fallend" : "stabil";
  const trendSatz = momentum.richtung === "hoch"
    ? "Du legst gerade zu — dranbleiben!"
    : momentum.richtung === "runter"
      ? "Etwas ruhiger als letzte Woche."
      : "Gleichmäßiges Tempo.";

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🔬 RED Lernlabor</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Deine Lerndaten sichtbar gemacht · {aktiveTage} aktive Tage (12 Wochen)
          </div>
        </div>

        {/* Aktivitäts-Heatmap */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>🔥 Aktivitäts-Heatmap</div>
          <div aria-label="Lern-Heatmap" style={{ display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: 4 }}>
            {chunk(heat, 7).map((woche, wi) => (
              <div key={wi} style={{ display: "grid", gridTemplateRows: "repeat(7, 1fr)", gap: 4 }}>
                {woche.map((t) => (
                  <div key={t.datum} title={`${t.datum}: ${t.wert} Fragen`}
                    style={{ width: "100%", paddingTop: "100%", position: "relative", borderRadius: 3,
                      background: HEAT[heatmapStufe(t.wert, maxHeat)] }} />
                ))}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, opacity: 0.6, marginTop: 8 }}>
            weniger {HEAT.map((c, i) => <span key={i} style={{ width: 12, height: 12, borderRadius: 3, background: c, display: "inline-block" }} />)} mehr
          </div>
        </div>

        {/* Lern-Momentum (7 vs. 7 Tage) */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ fontWeight: 700 }}>📈 Lern-Momentum</div>
            <span aria-label={`Trend ${trendText}`} style={{
              fontSize: 12, fontWeight: 700, padding: "2px 10px", borderRadius: 999,
              color: trendFarbe, background: `${trendFarbe}22`, border: `1px solid ${trendFarbe}55` }}>
              {trendPfeil} {momentum.richtung === "gleich" ? "stabil" : `${momentum.prozent > 0 ? "+" : ""}${momentum.prozent}%`}
            </span>
          </div>
          {momentum.letzte7 === 0 && momentum.davor7 === 0 ? (
            <div style={{ opacity: 0.6, fontSize: 13 }}>
              Noch keine Aktivität in den letzten zwei Wochen.{" "}
              <button className="wow-chip" onClick={() => onNavigate("recall")}>Jetzt üben →</button>
            </div>
          ) : (
            <>
              <div style={{ display: "flex", gap: 18, alignItems: "baseline" }}>
                <div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: GOLD }}>{momentum.letzte7}</div>
                  <div style={{ fontSize: 11, opacity: 0.6 }}>diese Woche</div>
                </div>
                <div style={{ fontSize: 15, opacity: 0.45 }}>vs</div>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 700, opacity: 0.8 }}>{momentum.davor7}</div>
                  <div style={{ fontSize: 11, opacity: 0.6 }}>Woche davor</div>
                </div>
              </div>
              <div style={{ fontSize: 12, opacity: 0.7, marginTop: 8 }}>
                {momentum.aktiveTage7} von 7 Tagen aktiv · {trendSatz}
              </div>
            </>
          )}
        </div>

        {/* Wochen-Rhythmus (Aktivität je Wochentag) */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 4 }}>🗓 Wochen-Rhythmus</div>
          <div style={{ fontSize: 12, opacity: 0.65, marginBottom: 12 }}>
            {bester
              ? <>Dein stärkster Lerntag ist <strong style={{ color: GOLD }}>{bester.name}</strong>.</>
              : "Noch kein Muster — lern ein paar Tage, dann zeigt sich dein Rhythmus."}
          </div>
          <div aria-label="Aktivität nach Wochentag" style={{ display: "flex", gap: 8, alignItems: "flex-end", height: 96 }}>
            {verteilung.map((w) => {
              const top = !!bester && w.tag === bester.tag;
              return (
                <div key={w.tag} style={{ flex: 1, textAlign: "center" }} title={`${w.name}: ${w.wert}`}>
                  <div style={{
                    height: `${Math.round((w.prozent / 100) * 78)}px`, minHeight: 3, borderRadius: "5px 5px 0 0",
                    background: top ? `linear-gradient(180deg, ${CHAMP}, ${GOLD})` : "rgba(143,165,174,0.4)" }} />
                  <div style={{ fontSize: 11, opacity: 0.7, marginTop: 4, fontWeight: top ? 700 : 400 }}>{w.kurz}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Schwächen-Radar */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>🎯 Schwächen-Radar (Fächer)</div>
          {radar.length === 0 ? (
            <div style={{ opacity: 0.6, fontSize: 13 }}>Noch keine Noten erfasst. <button className="wow-chip" onClick={() => onNavigate("schule")}>Zur Schule →</button></div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {radar.map((r) => (
                <div key={r.name}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 3 }}>
                    <span>{r.name}</span>
                    <span style={{ opacity: 0.7 }}>Ø {r.schnitt} · Lücke {r.luecke}</span>
                  </div>
                  <div style={{ height: 8, borderRadius: 999, background: "var(--panel-2)", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${r.prozent}%`, background: r.schnitt >= 4.5 ? "#4ade80" : r.schnitt >= 4 ? "#e8b339" : "#f87171" }} />
                  </div>
                </div>
              ))}
              <button className="wow-chip" style={{ alignSelf: "flex-start", marginTop: 4 }} onClick={() => onNavigate("recall")}>Schwächen üben →</button>
            </div>
          )}
        </div>

        {/* Leitner-Box */}
        <div className="wow-card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>🗃 Leitner-Box (Karten-Reife)</div>
          <div style={{ display: "flex", gap: 8, alignItems: "flex-end", height: 120 }}>
            {boxen.map((b) => (
              <div key={b.stufe} style={{ flex: 1, textAlign: "center" }} title={`${b.anzahl} Karten`}>
                <div style={{ height: `${Math.round((b.anzahl / maxBox) * 90)}px`, minHeight: 4, borderRadius: "6px 6px 0 0",
                  background: `hsl(${230 + b.stufe * 10} 70% ${45 + b.stufe * 5}%)` }} />
                <div style={{ fontSize: 15, fontWeight: 700, marginTop: 4 }}>{b.anzahl}</div>
                <div style={{ fontSize: 10, opacity: 0.6, lineHeight: 1.2 }}>{b.label}</div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 11, opacity: 0.5, marginTop: 8 }}>
            Ziel: Karten von links nach rechts wandern lassen — je weiter rechts, desto länger sitzt das Wissen.
          </div>
        </div>
      </div>
    </div>
  );
}

function chunk<T>(arr: T[], n: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}
