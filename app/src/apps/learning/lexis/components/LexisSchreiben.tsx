import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import type { LexisText } from "../../../../database/schema";
import { dbStore } from "../../../../database/store";
import { ollamaEinzelAnfrage } from "../../../ai/agenten/services/OllamaService";
import { leseLexis } from "../services/LexisService";
import { leseTexte, loescheText, setzeKorrektur, speichereText, unbekannteWoerter, wortzahl } from "../services/WritingService";

interface Props {
  showToast: ReturnType<typeof useToast>["showToast"];
  sprache: string;
  eigenname: string;
}

const SYSTEM = (eigenname: string) =>
  `Du bist RED Lexis, ein geduldiger Sprachassistent für ${eigenname}. Korrigiere den folgenden Text `
  + `konstruktiv: 1) was schon gut ist, 2) Fehler mit kurzer Erklärung, 3) die korrigierte Fassung. `
  + `Antworte auf Deutsch. Erfinde nichts, sag ehrlich, wenn du unsicher bist.`;

/** ✍️ Schreiben-Studio (Bereich 5 der Nutzer-Vision): freies Schreiben je
 * Sprache, lokale Wortzahl-/Unbekannt-Wort-Anzeige (keine KI nötig) +
 * optionale KI-Korrektur (bestehende Ollama-Infrastruktur, Muster LexisKiHilfe). */
export function LexisSchreiben({ showToast, sprache, eigenname }: Props) {
  const [db, update] = useDB();
  const texte = leseTexte(db, sprache);
  const woerter = leseLexis(db).sprachen[sprache]?.woerter ?? [];

  const [offenId, setOffenId] = useState<string | null>(null);
  const [titel, setTitel] = useState("");
  const [text, setText] = useState("");
  const [korrektur, setKorrekturLokal] = useState("");
  const [laedt, setLaedt] = useState(false);

  const unbekannt = text.trim() ? unbekannteWoerter(text, woerter, sprache) : [];

  const neuerText = () => { setOffenId(null); setTitel(""); setText(""); setKorrekturLokal(""); };
  const oeffnen = (t: LexisText) => { setOffenId(t.id); setTitel(t.titel); setText(t.text); setKorrekturLokal(t.korrektur ?? ""); };

  const speichern = () => {
    if (!text.trim()) { showToast("Erst etwas schreiben."); return; }
    update(speichereText(sprache, titel, text, offenId ?? undefined));
    showToast("✅ Text gespeichert.");
    if (!offenId) neuerText();
  };

  const korrigieren = async () => {
    if (!text.trim()) return;
    setLaedt(true);
    try {
      const antwort = await ollamaEinzelAnfrage(dbStore.getSnapshot(), SYSTEM(eigenname), text);
      setKorrekturLokal(antwort);
      if (offenId) update(setzeKorrektur(offenId, antwort));
      showToast("✅ Korrektur erhalten.");
    } catch {
      setKorrekturLokal("🦁 RED Lexis ist gerade offline — trag im RED-AI-Panel einen API-Key ein (Groq ist kostenlos) für eine echte KI-Korrektur.");
    } finally {
      setLaedt(false);
    }
  };

  return (
    <div style={{ display: "grid", gap: 14, gridTemplateColumns: "minmax(160px, 220px) 1fr", alignItems: "start" }}>
      <div style={{ display: "grid", gap: 8 }}>
        <button style={{ fontWeight: 600 }} onClick={neuerText}>➕ Neuer Text</button>
        {texte.length === 0 ? (
          <p style={{ fontSize: 12, opacity: 0.6 }}>Noch keine eigenen Texte.</p>
        ) : texte.map((t) => (
          <div key={t.id} className="wow-card" style={{ padding: "8px 10px", display: "flex", gap: 6, alignItems: "center" }}>
            <button style={{ flex: 1, textAlign: "left", background: "none", border: "none", cursor: "pointer", fontSize: 13 }}
              onClick={() => oeffnen(t)}>
              {offenId === t.id ? "▶ " : ""}{t.titel}
            </button>
            <button style={{ fontSize: 11 }} onClick={() => { update(loescheText(t.id)); if (offenId === t.id) neuerText(); }}>🗑</button>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        <input value={titel} onChange={(e) => setTitel(e.target.value)} placeholder="Titel" aria-label="Titel" />
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={10}
          placeholder={`Schreib frei auf ${eigenname} — ein Tagebuch, eine Geschichte, was du willst.`}
          aria-label="Text" style={{ width: "100%", fontSize: 14.5, lineHeight: 1.6 }} />
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", fontSize: 12, opacity: 0.75 }}>
          <span>{wortzahl(text)} Wörter</span>
          {unbekannt.length > 0 && (
            <span title={unbekannt.join(", ")}>· {unbekannt.length} unbekannte Wörter: {unbekannt.slice(0, 6).join(", ")}{unbekannt.length > 6 ? " …" : ""}</span>
          )}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={{ fontWeight: 600 }} onClick={speichern}>💾 Speichern</button>
          <button disabled={laedt || !text.trim()} onClick={korrigieren}>{laedt ? "🦁 denkt nach …" : "✅ KI-Korrektur"}</button>
        </div>
        {korrektur && (
          <div className="wow-card" style={{ padding: 12, fontSize: 13.5, whiteSpace: "pre-wrap" }}>
            <strong style={{ fontSize: 12.5, opacity: 0.75 }}>🦁 Korrektur</strong>
            <div style={{ marginTop: 6 }}>{korrektur}</div>
          </div>
        )}
      </div>
    </div>
  );
}
