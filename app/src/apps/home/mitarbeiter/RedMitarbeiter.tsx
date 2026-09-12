import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { useDB } from "../../../hooks/useDB";
import { iso } from "../../../utils/date";
import type { TabId } from "../../../app/redOsSpaces";
import type { Entdeckung } from "../discover/services/entdeckungTypes";
import { sichtbareEntdeckungen } from "../discover/services/DiscoverService";
import { ollamaEinzelAnfrage } from "../../ai/agenten/services/OllamaService";
import { begruessung } from "./services/MitarbeiterService";

/* ============================================================
 * 🤝 RED Mitarbeiter (neuer Bereich, home-Domäne).
 * RED als mitdenkender Kollege: EIN priorisiertes Briefing über die
 * gesamte Insight-Lage. `sichtbareEntdeckungen` bündelt bereits die
 * bestehende Intelligenz UND die Signale der neuen Bereiche (über
 * BereichsSignale) — hier anzeigen + Ein-Klick-Sprung + optionale
 * KI-Veredelung (über den kiChat-Choke-Point, ehrlicher Fallback ohne KI).
 * Es werden NUR die bereits nicht-privaten Signal-Titel ans Modell gegeben.
 * ============================================================ */

const AKZENT = "#e0404d";

export function RedMitarbeiter({ onNavigate }: { onNavigate?: (tab: TabId) => void }) {
  const [db] = useDB();
  const jetzt = new Date();
  const heute = iso(jetzt);

  const lage: Entdeckung[] = sichtbareEntdeckungen(db, heute);
  const dringend = lage.filter((e) => e.prio <= 2);
  const imBlick = lage.filter((e) => e.prio > 2);

  const [kiText, setKiText] = useState("");
  const [kiLaeuft, setKiLaeuft] = useState(false);
  const fragRed = async () => {
    setKiLaeuft(true); setKiText("");
    const system = "Du bist RED, ein hilfsbereiter, knapper Kollege. Antworte auf Deutsch in 2–3 Sätzen: fasse die Lage freundlich zusammen und gib EINEN konkreten Vorschlag, womit man am besten anfängt. Keine Aufzählung, kein Vorwort.";
    const punkte = lage.slice(0, 12).map((e) => `- ${e.titel}${e.detail ? ` (${e.detail})` : ""}`).join("\n");
    const frage = lage.length
      ? `Das steht heute an:\n${punkte}\n\nWas rätst du mir?`
      : "Heute steht nichts Dringendes an. Sag mir kurz etwas Motivierendes für den Tag.";
    try {
      setKiText(await ollamaEinzelAnfrage(db, system, frage));
    } catch {
      setKiText("KI ist gerade nicht erreichbar. Richte im RED-AI-Panel einen Anbieter (z. B. Groq, kostenlos) ein — die Übersicht oben funktioniert auch ganz ohne KI.");
    } finally {
      setKiLaeuft(false);
    }
  };

  const springe = (tab: TabId) => { if (onNavigate) onNavigate(tab); else window.location.hash = tab; };

  const Zeile = (e: Entdeckung, i: number) => (
    <button key={`${e.zielTab}-${e.titel}-${i}`} onClick={() => springe(e.zielTab)} aria-label={`${e.titel} — öffnen`}
      className="wow-card" style={{ width: "100%", textAlign: "left", padding: 12, marginBottom: 8, cursor: "pointer", display: "flex", gap: 12, alignItems: "flex-start", border: "1px solid rgba(255,255,255,.08)" }}>
      <span style={{ fontSize: 22, lineHeight: 1.2 }} aria-hidden>{e.icon}</span>
      <span style={{ minWidth: 0, flex: 1 }}>
        <span style={{ display: "block", fontWeight: 700 }}>{e.titel}</span>
        {e.detail && <span style={{ display: "block", fontSize: 12.5, opacity: 0.7 }}>{e.detail}</span>}
      </span>
      <span style={{ fontSize: 12, opacity: 0.4, alignSelf: "center" }}>›</span>
    </button>
  );

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🤝 RED Mitarbeiter</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Dein mitdenkender Kollege — RED schaut über alle Bereiche und sagt dir, worauf es heute ankommt.</div>
        </div>

        <div className="wow-card" style={{ padding: 16, marginBottom: 16 }}>
          <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 2 }}>{begruessung(jetzt.getHours())}</div>
          <div style={{ fontSize: 13, opacity: 0.75, marginBottom: 10 }}>
            {lage.length === 0
              ? "Alles im grünen Bereich — nichts Dringendes. 👍"
              : `Ich habe ${lage.length} ${lage.length === 1 ? "Sache" : "Dinge"} für dich im Blick${dringend.length ? `, davon ${dringend.length} dringend` : ""}.`}
          </div>
          <button onClick={fragRed} disabled={kiLaeuft} aria-label="RED nach dem Tag fragen"
            style={{ fontSize: 12.5, fontWeight: 700 }}>{kiLaeuft ? "🤖 RED denkt nach …" : "🤖 RED nach dem Tag fragen"}</button>
          <div role="status" aria-live="polite">
            {kiText && (
              <div style={{ marginTop: 10, padding: "10px 12px", borderLeft: `3px solid ${AKZENT}`, background: "rgba(224,64,77,.06)", borderRadius: 6, fontSize: 13.5, lineHeight: 1.5 }}>{kiText}</div>
            )}
          </div>
        </div>

        <div role="status" aria-live="polite">
          {dringend.length > 0 && (
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 0.4, textTransform: "uppercase", opacity: 0.7, marginBottom: 8, color: "var(--red-ink-schlecht)" }}>⚡ Jetzt dran</div>
              {dringend.map(Zeile)}
            </div>
          )}
          {imBlick.length > 0 && (
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 0.4, textTransform: "uppercase", opacity: 0.7, marginBottom: 8 }}>👀 Im Blick</div>
              {imBlick.map(Zeile)}
            </div>
          )}
        </div>

        <div style={{ fontSize: 11, opacity: 0.5, marginTop: 14 }}>RED wertet nur deine lokalen Daten aus — Tagebuch, Tresor und Intima bleiben außen vor.</div>
      </div>
    </div>
  );
}
