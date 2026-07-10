import { useState } from "react";
import { dbStore } from "../../../../database/store";
import { ollamaEinzelAnfrage } from "../../../ai/agenten/services/OllamaService";

/* 🦁 RED-Lexis-Hilfe direkt am Wort: Erklärung, neue Beispielsätze,
 * Satz-Check. EINE Implementierung für persönliche Wortseiten UND
 * Basis-Wortseiten (dort besonders wichtig — Basis-Einträge haben meist
 * keinen Beispielsatz). Nutzt ollamaEinzelAnfrage (Groq/eigener Provider);
 * ohne erreichbare KI: ehrlicher Hinweis statt vorgetäuschter Antwort. */

const SYSTEM = "Du bist RED Lexis, ein geduldiger Kurdisch-Sprachassistent (Kurmancî, Hawar-Alphabet). "
  + "Antworte auf Deutsch, kurdische Beispiele immer mit deutscher Übersetzung. "
  + "Sei kurz, konkret und ermutigend. Erfinde keine Wörter — sag ehrlich, wenn du unsicher bist.";

export function LexisKiHilfe({ wort, uebers }: { wort: string; uebers: string }) {
  const [antwort, setAntwort] = useState("");
  const [laedt, setLaedt] = useState(false);
  const [satz, setSatz] = useState("");

  const frage = async (f: string) => {
    setLaedt(true);
    setAntwort("");
    try {
      const text = await ollamaEinzelAnfrage(dbStore.getSnapshot(), SYSTEM, f);
      setAntwort(text);
    } catch {
      setAntwort("🦁 RED Lexis ist gerade offline — trag im RED-AI-Panel einen API-Key ein (Groq ist kostenlos), dann helfe ich dir hier direkt am Wort.");
    } finally {
      setLaedt(false);
    }
  };

  return (
    <div style={{ marginTop: 14, padding: 12, borderRadius: 12, border: "1px dashed rgba(245,158,11,0.45)" }}>
      <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 8 }}>🦁 RED Lexis zu diesem Wort</div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        <button disabled={laedt} style={{ fontSize: 12.5 }}
          onClick={() => frage(`Erkläre mir das kurdische Wort „${wort}“ (${uebers}): Verwendung, typische Wendungen, Stolperfallen.`)}>
          💡 Erkläre mir das Wort
        </button>
        <button disabled={laedt} style={{ fontSize: 12.5 }}
          onClick={() => frage(`Gib mir 3 neue, einfache Beispielsätze mit „${wort}“ (${uebers}) auf Kurmancî, jeweils mit deutscher Übersetzung.`)}>
          ✍️ 3 neue Beispielsätze
        </button>
      </div>
      <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
        <input value={satz} onChange={(e) => setSatz(e.target.value)}
          placeholder={`Eigenen Satz mit „${wort}“ schreiben …`}
          aria-label="Satz zum Prüfen"
          style={{ flex: 1, fontSize: 13 }} />
        <button disabled={laedt || !satz.trim()} style={{ fontSize: 12.5 }}
          onClick={() => frage(`Prüfe meinen Kurmancî-Satz und korrigiere ihn konstruktiv (erst was stimmt, dann Verbesserung): „${satz.trim()}“`)}>
          ✅ Prüfen
        </button>
      </div>
      {(laedt || antwort) && (
        <div aria-live="polite" aria-busy={laedt} style={{ marginTop: 10, fontSize: 13.5, whiteSpace: "pre-wrap", background: "var(--panel-2)", padding: 10, borderRadius: 10 }}>
          {laedt ? "🦁 RED Lexis denkt nach …" : antwort}
        </div>
      )}
    </div>
  );
}
