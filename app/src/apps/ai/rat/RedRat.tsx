import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { TiltCard } from "../../../components/wow/TiltCard";
import { MicButton } from "../voice/MicButton";
import { frageRat, ratsfaehigeAgenten, STANDARD_RAT, type RatErgebnis } from "./RatService";

/* 🤝 RED Rat — der Nutzer stellt eine Frage, die gewählten Agenten
 * antworten aus ihrer Rolle, der Commander verdichtet. Wow-Look. */
export function RedRat({ showToast }: { showToast: (m: string) => void }) {
  const [db] = useDB();
  const alle = ratsfaehigeAgenten();
  const [frage, setFrage] = useState("");
  const [gewaehlt, setGewaehlt] = useState<Set<string>>(new Set(STANDARD_RAT));
  const [laufend, setLaufend] = useState(false);
  const [ergebnis, setErgebnis] = useState<RatErgebnis | null>(null);

  const toggle = (id: string) =>
    setGewaehlt((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const einberufen = async () => {
    if (!frage.trim()) { showToast("Bitte eine Frage an den Rat stellen."); return; }
    if (!gewaehlt.size) { showToast("Wähle mindestens einen Agenten."); return; }
    setLaufend(true);
    setErgebnis(null);
    try {
      const res = await frageRat(db, frage.trim(), [...gewaehlt]);
      setErgebnis(res);
      showToast(res.echteKi ? "🤝 Der Rat hat getagt." : "🤝 Rat im Vorlagen-Modus (kein KI-Anbieter).");
    } catch (e) {
      showToast(`⚠️ ${e instanceof Error ? e.message : "Rat fehlgeschlagen"}`);
    } finally {
      setLaufend(false);
    }
  };

  return (
    <div className="wow-view">
      <AuroraBackground accent="#fb7185" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: "#fb7185" }}>🤝 RED RAT</p>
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
        <p className="wow-hero-eyebrow" style={{ margin: "0 0 8px" }}>Wer sitzt im Rat? · {gewaehlt.size}</p>
        <div className="atlas-layerbar" style={{ marginBottom: 12 }}>
          {alle.map((a) => (
            <button key={a.id} className={`wow-chip${gewaehlt.has(a.id) ? " active" : ""}`}
              style={gewaehlt.has(a.id) ? { borderColor: a.farbe } : undefined}
              onClick={() => toggle(a.id)}>{a.emoji} {a.name}</button>
          ))}
        </div>
        <button className="wow-btn primary" onClick={einberufen} disabled={laufend}>
          {laufend ? "🤝 Der Rat tagt…" : "🤝 Rat einberufen"}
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
                <p className="wow-hero-eyebrow" style={{ color: "#e8b339", margin: 0 }}>RED COMMANDER · SYNTHESE</p>
                <strong>Die Empfehlung des Rats</strong>
              </div>
            </div>
            <p style={{ lineHeight: 1.6 }}>{ergebnis.synthese}</p>
            {!ergebnis.echteKi && <p style={{ color: "var(--wow-muted)", fontSize: 12 }}>Vorlagen-Modus — für echte Verdichtung einen KI-Anbieter im RED-AI-Panel einrichten.</p>}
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
        </>
      )}
    </div>
  );
}
