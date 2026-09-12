import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { TiltCard } from "../../../components/wow/TiltCard";
import { MicButton } from "../voice/MicButton";
import { frageRat, frageDebatte, ratsfaehigeAgenten, STANDARD_RAT, syntheseAusStimmen, AMPEL_EMOJI, AMPEL_FARBE, AMPEL_WORT, type RatErgebnis, type DebatteErgebnis, type RatStimme, type RatSynthese } from "./RatService";
import { KiOfflineHinweis } from "../agenten/components/KiOfflineHinweis";

/* 🤝 RED Rat — der Nutzer stellt eine Frage, die gewählten Agenten
 * antworten aus ihrer Rolle, der Commander verdichtet. Wow-Look. */
export function RedRat({ showToast }: { showToast: (m: string) => void }) {
  const [db] = useDB();
  const alle = ratsfaehigeAgenten();
  const [frage, setFrage] = useState("");
  const [gewaehlt, setGewaehlt] = useState<Set<string>>(new Set(STANDARD_RAT));
  const [laufend, setLaufend] = useState(false);
  const [ergebnis, setErgebnis] = useState<RatErgebnis | null>(null);
  const [modus, setModus] = useState<"rat" | "debatte">("rat");
  const [debatte, setDebatte] = useState<DebatteErgebnis | null>(null);

  const toggle = (id: string) =>
    setGewaehlt((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const einberufen = async () => {
    if (!frage.trim()) { showToast("Bitte eine Frage an den Rat stellen."); return; }
    if (!gewaehlt.size) { showToast("Wähle mindestens einen Agenten."); return; }
    setLaufend(true);
    setErgebnis(null);
    setDebatte(null);
    try {
      if (modus === "debatte") {
        const res = await frageDebatte(db, frage.trim(), [...gewaehlt]);
        setDebatte(res);
        showToast(res.echteKi ? "🗣 Die Debatte ist gelaufen." : "🗣 Debatte im Vorlagen-Modus (kein KI-Anbieter).");
      } else {
        const res = await frageRat(db, frage.trim(), [...gewaehlt]);
        setErgebnis(res);
        showToast(res.echteKi ? "🤝 Der Rat hat getagt." : "🤝 Rat im Vorlagen-Modus (kein KI-Anbieter).");
      }
    } catch (e) {
      showToast(`⚠️ ${e instanceof Error ? e.message : "Fehlgeschlagen"}`);
    } finally {
      setLaufend(false);
    }
  };

  return (
    <div className="wow-view">
      <AuroraBackground accent="#e0404d" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: "#e0404d" }}>🤝 RED RAT</p>
          <h1>Frag dein ganzes Team</h1>
          <p>Stell eine Frage — mehrere Agenten antworten aus ihrer Rolle, und der Commander fasst alles zu EINER Empfehlung zusammen.</p>
        </div>
      </section>

      {/* Frage + Runde */}
      <TiltCard intensity={5} glow={false} style={{ marginTop: 20 }}>
        <label className="wow-field" style={{ marginBottom: 12 }}>
          <span>Deine Frage an den Rat</span>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input value={frage} onChange={(e) => setFrage(e.target.value)} style={{ flex: 1 }}
              onKeyDown={(e) => e.key === "Enter" && !laufend && einberufen()}
              placeholder="z. B. Soll ich mein Lernen oder mein React-Projekt priorisieren?" />
            <MicButton onText={setFrage} titel="Frage sprechen" />
          </div>
        </label>
        <p className="wow-hero-eyebrow" style={{ margin: "0 0 8px" }}>Modus</p>
        <div className="atlas-layerbar" style={{ marginBottom: 12 }}>
          <button className={`wow-chip${modus === "rat" ? " active" : ""}`} onClick={() => setModus("rat")}
            title="Eine Runde: jeder Agent antwortet aus seiner Rolle, der Commander verdichtet.">🤝 Rat · 1 Runde</button>
          <button className={`wow-chip${modus === "debatte" ? " active" : ""}`} onClick={() => setModus("debatte")}
            title="Zwei Runden: Thesen → gegenseitige Kritik → Synthese.">🗣 Debatte · 2 Runden</button>
        </div>
        {modus === "debatte" && (
          <p style={{ fontSize: 12, color: "var(--muted-c)", margin: "0 0 12px", lineHeight: 1.5 }}>
            Runde 1 (Thesen) → Runde 2 (gegenseitige Kritik) → Synthese. Läuft kooperativ nebenläufig je Runde,
            die Runden nacheinander — je nach Anzahl Agenten etwas länger.
          </p>
        )}
        <p className="wow-hero-eyebrow" style={{ margin: "0 0 8px" }}>Wer sitzt im Rat? · {gewaehlt.size}</p>
        <div className="atlas-layerbar" style={{ marginBottom: 12 }}>
          {alle.map((a) => (
            <button key={a.id} className={`wow-chip${gewaehlt.has(a.id) ? " active" : ""}`}
              style={gewaehlt.has(a.id) ? { borderColor: a.farbe } : undefined}
              onClick={() => toggle(a.id)}>{a.emoji} {a.name}</button>
          ))}
        </div>
        <button className="wow-btn primary" onClick={einberufen} disabled={laufend}>
          {laufend
            ? (modus === "debatte" ? "🗣 Die Debatte läuft…" : "🤝 Der Rat tagt…")
            : (modus === "debatte" ? "🗣 Debatte starten" : "🤝 Rat einberufen")}
        </button>
      </TiltCard>

      {/* Ergebnis */}
      {ergebnis && (
        <>
          {/* Commander-Synthese zuerst, prominent */}
          <TiltCard intensity={5} glow={false} style={{ marginTop: 20, ["--wow-card-accent" as string]: "#e8b339" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span style={{ fontSize: 26 }}>👑</span>
              <div>
                <p className="wow-hero-eyebrow" style={{ color: "var(--red-gold-ink)", margin: 0 }}>RED COMMANDER · SYNTHESE</p>
                <strong>Die Empfehlung des Rats</strong>
              </div>
            </div>
            <p style={{ lineHeight: 1.6 }}>{ergebnis.synthese}</p>
            {!ergebnis.echteKi && <KiOfflineHinweis />}
          </TiltCard>

          <h3 className="wow-section-title" style={{ marginTop: 24 }}>🗣 Die Stimmen · {ergebnis.stimmen.length}</h3>
          <div className="wow-grid cols-2 wow-scene">
            {ergebnis.stimmen.map((s) => (
              <TiltCard key={s.agentId} intensity={6} glow={false} style={{ ["--wow-card-accent" as string]: s.farbe }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <span style={{ fontSize: 22 }}>{s.emoji}</span>
                  <strong style={{ color: s.farbe }}>{s.name}</strong>
                </div>
                <p style={{ lineHeight: 1.55, margin: 0 }}>{s.text}</p>
              </TiltCard>
            ))}
          </div>

          {/* 🧭 Synthese-Stufe (additiv): Ampel-Tendenzen + abgewogene Gesamt-Empfehlung. */}
          <SyntheseBlock frage={ergebnis.frage} stimmen={ergebnis.stimmen} showToast={showToast} />
        </>
      )}

      {/* 🗣 Debatte-Ergebnis (#389): Synthese zuerst, dann Runde 1 (Thesen) + Runde 2 (Kritik). */}
      {debatte && (
        <>
          <TiltCard intensity={5} glow={false} style={{ marginTop: 20, ["--wow-card-accent" as string]: "#e8b339" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span style={{ fontSize: 26 }}>👑</span>
              <div>
                <p className="wow-hero-eyebrow" style={{ color: "var(--red-gold-ink)", margin: 0 }}>RED COMMANDER · SYNTHESE</p>
                <strong>Ergebnis der Debatte</strong>
              </div>
            </div>
            <p style={{ lineHeight: 1.6 }}>{debatte.synthese}</p>
            {!debatte.echteKi && <KiOfflineHinweis />}
          </TiltCard>

          <h3 className="wow-section-title" style={{ marginTop: 24 }}>1️⃣ Thesen · Runde 1 · {debatte.thesen.length}</h3>
          <div className="wow-grid cols-2 wow-scene">
            {debatte.thesen.map((s) => <StimmeKarte key={s.agentId} s={s} />)}
          </div>

          <h3 className="wow-section-title" style={{ marginTop: 24 }}>2️⃣ Kritik · Runde 2 · {debatte.kritik.length}</h3>
          <div className="wow-grid cols-2 wow-scene">
            {debatte.kritik.map((s) => <StimmeKarte key={s.agentId} s={s} />)}
          </div>

          {/* 🧭 Synthese aus den geschärften Positionen (Runde 2). */}
          <SyntheseBlock frage={debatte.frage} stimmen={debatte.kritik} showToast={showToast} />
        </>
      )}
    </div>
  );
}

/** 🧭 Synthese-Stufe (additiv, auf Knopfdruck): leitet je Stimme eine Tendenz-Ampel
 * ab, zeigt Mehrheit/Konflikt und verdichtet die vorhandenen Stimmen zu EINER
 * abgewogenen Empfehlung. Ändert die bestehende Anzeige nicht — sie steht darunter. */
function SyntheseBlock({ frage, stimmen, showToast }: {
  frage: string; stimmen: RatStimme[]; showToast: (m: string) => void;
}) {
  const [db] = useDB();
  const [syn, setSyn] = useState<RatSynthese | null>(null);
  const [laeuft, setLaeuft] = useState(false);

  const run = async () => {
    setLaeuft(true);
    try {
      const r = await syntheseAusStimmen(db, frage, stimmen);
      setSyn(r);
      showToast(r.echteKi ? "🧭 Synthese aus den Stimmen erstellt." : "🧭 Synthese (Mehrheits-Auswertung, kein KI-Anbieter).");
    } catch (e) {
      showToast(`⚠️ ${e instanceof Error ? e.message : "Synthese fehlgeschlagen"}`);
    } finally {
      setLaeuft(false);
    }
  };

  return (
    <TiltCard intensity={5} glow={false} style={{ marginTop: 20, ["--wow-card-accent" as string]: "#8fa5ae" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, flexWrap: "wrap" }}>
        <span style={{ fontSize: 24 }}>🧭</span>
        <div style={{ flex: 1, minWidth: 180 }}>
          <p className="wow-hero-eyebrow" style={{ color: "#8fa5ae", margin: 0 }}>SYNTHESE AUS DEN STIMMEN</p>
          <strong>Abgewogene Gesamt-Empfehlung</strong>
        </div>
        {!syn && (
          <button className="wow-btn" onClick={run} disabled={laeuft}>
            {laeuft ? "🧭 Wird verdichtet…" : "🧭 Synthese"}
          </button>
        )}
      </div>

      {!syn && (
        <p style={{ fontSize: 12, color: "var(--muted-c)", margin: 0, lineHeight: 1.5 }}>
          Leitet je Stimme eine Tendenz-Ampel ab (Heuristik: 🟢 dafür · 🟡 Vorbehalt · 🔴 dagegen),
          erkennt Konflikte und verdichtet die vorhandenen Stimmen zu einer begründeten Empfehlung.
          Keine neue Beratungsrunde.
        </p>
      )}

      {syn && (
        <>
          {/* Ampel-Tendenzen je Rolle */}
          <div className="atlas-layerbar" style={{ marginBottom: 12, gap: 6, flexWrap: "wrap" }}>
            {syn.tendenzen.map((t) => (
              <span key={t.agentId} className="wow-chip"
                style={{ borderColor: AMPEL_FARBE[t.ampel], color: AMPEL_FARBE[t.ampel] }}>
                {AMPEL_EMOJI[t.ampel]} {t.name}
              </span>
            ))}
          </div>

          {/* Mehrheit / Konflikt */}
          <p style={{ margin: "0 0 10px", fontSize: 13 }}>
            {syn.konflikt
              ? <span style={{ color: "var(--red-ink-schlecht)", fontWeight: 600 }}>⚖️ Konflikt — grüne und rote Stimmen. Abwägung nötig.</span>
              : <span style={{ color: AMPEL_FARBE[syn.mehrheit] }}>Mehrheit: {AMPEL_EMOJI[syn.mehrheit]} {AMPEL_WORT[syn.mehrheit]}</span>}
          </p>

          <p style={{ lineHeight: 1.6, margin: "0 0 8px" }}>{syn.empfehlung}</p>

          {syn.roteSorgen.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <p className="wow-hero-eyebrow" style={{ color: "var(--red-ink-schlecht)", margin: "0 0 4px" }}>🔴 Entscheidende Sorgen</p>
              <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.5 }}>
                {syn.roteSorgen.map((s, i) => <li key={i} style={{ fontSize: 13 }}>{s}</li>)}
              </ul>
            </div>
          )}

          {!syn.echteKi && <KiOfflineHinweis />}
        </>
      )}
    </TiltCard>
  );
}

/** Eine Agenten-Stimme als Karte (in der Debatte für Thesen und Kritik genutzt). */
function StimmeKarte({ s }: { s: RatStimme }) {
  return (
    <TiltCard intensity={6} glow={false} style={{ ["--wow-card-accent" as string]: s.farbe }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
        <span style={{ fontSize: 22 }}>{s.emoji}</span>
        <strong style={{ color: s.farbe }}>{s.name}</strong>
        {s.fehler && <span style={{ fontSize: 11, color: "var(--muted-c)" }}>· Vorlagen-Modus</span>}
      </div>
      <p style={{ lineHeight: 1.55, margin: 0 }}>{s.text}</p>
    </TiltCard>
  );
}
