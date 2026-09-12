import type React from "react";
import { useState } from "react";
import type { Entscheidung } from "../../../database/schema";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { TiltCard } from "../../../components/wow/TiltCard";
import { MicButton } from "../voice/MicButton";
import {
  addEntscheidung, analysiereEntscheidung, entferneEntscheidung, kiVerfuegbar,
  leseEntscheidungen, optionScore, speichereKiAnalyse, waehleOption,
} from "./SimulatorService";
import type { TabId } from "../../../app/redOsSpaces";
import { KiOfflineHinweis } from "../agenten/components/KiOfflineHinweis";

type Builder = { id: string; text: string; proText: string; contraText: string; gewicht: number };
const leererBuilder = (): Builder => ({ id: Math.random().toString(36).slice(2), text: "", proText: "", contraText: "", gewicht: 3 });

/* 🔮 RED Was-wäre-wenn-Simulator: Entscheidung + Optionen eingeben, RED ordnet
 * ein (deterministischer Score + optional KI-Szenarien), Nutzer wählt. Archiv. */
export function RedSimulator({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate?: (t: TabId) => void }) {
  const [db, update] = useDB();
  const entscheidungen = leseEntscheidungen(db);

  const [frage, setFrage] = useState("");
  const [builder, setBuilder] = useState<Builder[]>([leererBuilder(), leererBuilder()]);
  const [analysiere, setAnalysiere] = useState<string | null>(null);
  const [offen, setOffen] = useState<string | null>(null);

  const setB = (id: string, k: keyof Builder, v: string | number) =>
    setBuilder((cur) => cur.map((b) => (b.id === id ? { ...b, [k]: v } : b)));

  const speichern = () => {
    const optionen = builder
      .filter((b) => b.text.trim())
      .map((b) => ({
        id: Math.random().toString(36).slice(2),
        text: b.text.trim(),
        pro: b.proText.split("\n").map((s) => s.trim()).filter(Boolean),
        contra: b.contraText.split("\n").map((s) => s.trim()).filter(Boolean),
        gewicht: b.gewicht,
      }));
    if (!frage.trim() || optionen.length < 2) {
      showToast("Bitte eine Frage und mindestens 2 Optionen eingeben.");
      return;
    }
    update(addEntscheidung(frage, optionen));
    setFrage(""); setBuilder([leererBuilder(), leererBuilder()]);
    showToast("🔮 Entscheidung angelegt.");
  };

  const analyse = async (e: Entscheidung) => {
    setAnalysiere(e.id);
    try {
      if (!kiVerfuegbar(db)) {
        showToast("Für KI-Szenarien einen Anbieter im RED-AI-Panel einrichten (z. B. Groq, kostenlos). Der Score funktioniert auch ohne.");
        return;
      }
      const res = await analysiereEntscheidung(db, e);
      update(speichereKiAnalyse(e.id, res.optionen, res.empfehlung));
      setOffen(e.id);
      showToast("🤖 Szenarien erstellt.");
    } catch (err) {
      showToast(`⚠️ Analyse fehlgeschlagen: ${err instanceof Error ? err.message : "KI nicht erreichbar"}`);
    } finally {
      setAnalysiere(null);
    }
  };

  return (
    <div className="wow-view">
      <AuroraBackground accent="#e0404d" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: "#e0404d" }}>🔮 WAS-WÄRE-WENN</p>
          <h1>Entscheidungs-Simulator</h1>
          <p>Gib eine Entscheidung und ihre Optionen ein. RED vergleicht sie im Kontext deiner Ziele — mit Score und Szenarien. Entscheiden tust du.</p>
        </div>
      </section>

      {/* 🔌 500er #380: einheitlicher Hinweis, wenn kein KI-Anbieter eingerichtet ist (Score läuft trotzdem). */}
      {!kiVerfuegbar(db) && (
        <KiOfflineHinweis aktion={onNavigate ? () => onNavigate("redai") : undefined} />
      )}

      {/* Neue Entscheidung */}
      <TiltCard intensity={5} glow={false} style={{ marginTop: 20 }}>
        <h2 className="wow-section-title" style={{ margin: "0 0 12px" }}>➕ Neue Entscheidung</h2>
        <label className="wow-field" style={{ marginBottom: 14 }}>
          <span>Deine Frage</span>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input value={frage} onChange={(e) => setFrage(e.target.value)} style={{ flex: 1 }} placeholder="z. B. Soll ich ein neues Auto kaufen oder das alte behalten?" />
            <MicButton onText={setFrage} titel="Frage sprechen" />
          </div>
        </label>
        <div className="wow-grid cols-2" style={{ gap: 14 }}>
          {builder.map((b, i) => (
            <div key={b.id} style={{ border: "1px solid var(--wow-stroke)", borderRadius: 14, padding: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <strong style={{ flex: 1 }}>Option {i + 1}</strong>
                {builder.length > 2 && (
                  <button className="wow-chip" aria-label="Entfernen" title="Entfernen" onClick={() => setBuilder((c) => c.filter((x) => x.id !== b.id))}>✕</button>
                )}
              </div>
              <label className="wow-field" style={{ marginBottom: 10 }}>
                <span>Beschreibung</span>
                <input value={b.text} onChange={(e) => setB(b.id, "text", e.target.value)} placeholder="z. B. Neues Auto kaufen" />
              </label>
              <label className="wow-field" style={{ marginBottom: 10 }}>
                <span>Pro (eine pro Zeile)</span>
                <textarea value={b.proText} onChange={(e) => setB(b.id, "proText", e.target.value)} rows={3}
                  placeholder={"zuverlässiger\nweniger Werkstatt"} style={txtStyle} />
              </label>
              <label className="wow-field" style={{ marginBottom: 10 }}>
                <span>Contra (eine pro Zeile)</span>
                <textarea value={b.contraText} onChange={(e) => setB(b.id, "contraText", e.target.value)} rows={3}
                  placeholder={"teuer\nWertverlust"} style={txtStyle} />
              </label>
              <label className="wow-field">
                <span>Zuversicht: {["sehr unsicher", "unsicher", "neutral", "sicher", "sehr sicher"][b.gewicht - 1]}</span>
                <input type="range" min={1} max={5} value={b.gewicht} onChange={(e) => setB(b.id, "gewicht", parseInt(e.target.value))} />
              </label>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
          {builder.length < 4 && <button className="wow-btn" onClick={() => setBuilder((c) => [...c, leererBuilder()])}>＋ Option</button>}
          <button className="wow-btn primary" onClick={speichern}>🔮 Entscheidung anlegen</button>
        </div>
      </TiltCard>

      {/* Archiv / laufende Entscheidungen */}
      <h3 className="wow-section-title" style={{ marginTop: 24 }}>🗂 Deine Entscheidungen · {entscheidungen.length}</h3>
      {!entscheidungen.length && <p style={{ color: "var(--wow-muted)" }}>Noch keine Entscheidung angelegt.</p>}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {entscheidungen.map((e) => {
          const auf = offen === e.id;
          const beste = [...e.optionen].sort((a, b) => (b.kiScore ?? optionScore(b)) - (a.kiScore ?? optionScore(a)))[0];
          return (
            <TiltCard key={e.id} intensity={4} glow={false}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: 16 }}>{e.frage}</strong>
                  <p style={{ color: "var(--wow-muted)", fontSize: 12, margin: "2px 0 0" }}>{e.datum}{e.gewaehlt ? " · entschieden" : ""}</p>
                </div>
                <button className="wow-btn" onClick={() => analyse(e)} disabled={analysiere === e.id}>
                  {analysiere === e.id ? "🤖 …" : e.empfehlung ? "↻ Szenarien" : "🤖 Szenarien mit KI"}
                </button>
                <button className="wow-chip" aria-label="Entfernen" title="Entfernen" onClick={() => update(entferneEntscheidung(e.id))}>✕</button>
              </div>

              <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
                {e.optionen.map((o) => {
                  const score = o.kiScore ?? optionScore(o);
                  const gewaehlt = e.gewaehlt === o.id;
                  const empf = beste && beste.id === o.id;
                  return (
                    <div key={o.id} style={{ border: `1px solid ${gewaehlt ? "#34d399" : "var(--wow-stroke)"}`, borderRadius: 12, padding: "12px 14px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <strong style={{ flex: 1 }}>{o.text} {empf && <span className="wow-chip active" style={{ fontSize: 11 }}>bester Score</span>}</strong>
                        <span style={{ fontWeight: 800, fontVariantNumeric: "tabular-nums", color: "#e0404d" }}>{score}</span>
                        <button className={`wow-btn${gewaehlt ? " primary" : ""}`} style={{ padding: "6px 12px" }} onClick={() => update(waehleOption(e.id, o.id))}>
                          {gewaehlt ? "✓ gewählt" : "wählen"}
                        </button>
                      </div>
                      <div style={{ height: 6, borderRadius: 4, background: "rgba(255,255,255,0.08)", marginTop: 8, overflow: "hidden" }}>
                        <div style={{ width: `${score}%`, height: "100%", background: "linear-gradient(90deg,#8f2d38,#e0404d)" }} />
                      </div>
                      {(o.pro.length > 0 || o.contra.length > 0) && (
                        <div style={{ display: "flex", gap: 18, marginTop: 8, fontSize: 12, flexWrap: "wrap" }}>
                          {o.pro.length > 0 && <span style={{ color: "var(--red-ink-gut)" }}>＋ {o.pro.join(", ")}</span>}
                          {o.contra.length > 0 && <span style={{ color: "var(--red-ink-schlecht)" }}>− {o.contra.join(", ")}</span>}
                        </div>
                      )}
                      {auf && o.szenarien && (
                        <div className="invest-analyse-raster" style={{ marginTop: 10 }}>
                          <div><small>🟢 Optimistisch</small><strong style={{ fontWeight: 500, fontSize: 12.5 }}>{o.szenarien.optimistisch}</strong></div>
                          <div><small>⚪ Neutral</small><strong style={{ fontWeight: 500, fontSize: 12.5 }}>{o.szenarien.neutral}</strong></div>
                          <div><small>🔴 Pessimistisch</small><strong style={{ fontWeight: 500, fontSize: 12.5 }}>{o.szenarien.pessimistisch}</strong></div>
                        </div>
                      )}
                      {auf && (o.chancen?.length || o.risiken?.length) ? (
                        <div style={{ display: "flex", gap: 18, marginTop: 8, fontSize: 12, flexWrap: "wrap" }}>
                          {o.chancen?.length ? <span style={{ color: "var(--red-ink-gut)" }}>Chancen: {o.chancen.join(", ")}</span> : null}
                          {o.risiken?.length ? <span style={{ color: "var(--red-ink-schlecht)" }}>Risiken: {o.risiken.join(", ")}</span> : null}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              {e.empfehlung && (
                <p style={{ marginTop: 12, padding: "10px 12px", borderRadius: 10, background: "rgba(167,139,250,0.1)", border: "1px solid var(--wow-stroke)" }}>
                  🧭 <strong>RED ordnet ein:</strong> {e.empfehlung}
                  <br /><small style={{ color: "var(--wow-muted)" }}>Keine Beratung — du entscheidest.{!auf ? " Tippe auf Szenarien anzeigen für die Details." : ""}</small>
                </p>
              )}
              {e.empfehlung && (
                <button className="wow-chip" style={{ marginTop: 8 }} onClick={() => setOffen(auf ? null : e.id)}>
                  {auf ? "Szenarien ausblenden" : "Szenarien anzeigen"}
                </button>
              )}
            </TiltCard>
          );
        })}
      </div>
    </div>
  );
}

const txtStyle: React.CSSProperties = {
  background: "rgba(255,255,255,0.05)", border: "1px solid var(--wow-stroke)",
  borderRadius: 10, padding: "9px 11px", color: "var(--wow-ink)", font: "inherit", resize: "vertical",
};
