import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { baueQuiz, type QuizFrage } from "../../learning/lernen/services/LernenService";
import type { SzeneTeil } from "./typen";

/* ============================================================
 * 🧩 TeilPanel — Wissenspanel für ein angetipptes Bauteil.
 * Von Szene3D (3D-Modus) und BildSzene (Bild-Modus) gemeinsam genutzt.
 * ============================================================ */

export function TeilPanel({ teil, akzent, db, onClose, onNavigate }: {
  teil: SzeneTeil;
  akzent: string;
  db: ReturnType<typeof useDB>[0];
  onClose: () => void;
  onNavigate?: (tab: TabId) => void;
}) {
  const inhalt = teil.inhalt;
  return (
    <div className="wow-card" style={{ padding: 16, marginTop: 12, borderLeft: `3px solid ${teil.farbe}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
        <span style={{ width: 12, height: 12, borderRadius: 999, background: teil.farbe, display: "inline-block" }} />
        <h2 style={{ margin: 0, fontSize: 18 }}>{teil.label}</h2>
        <button className="wow-chip" style={{ marginLeft: "auto", fontSize: 12 }} onClick={onClose}>schliessen</button>
      </div>
      {inhalt?.text && <p style={{ fontSize: 14, opacity: 0.85, whiteSpace: "pre-wrap" }}>{inhalt.text}</p>}
      {inhalt?.fakten && inhalt.fakten.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "8px 0" }}>
          {inhalt.fakten.map((f, i) => (
            <span key={i} className="wow-chip" style={{ fontSize: 12 }}>{f.label}: <b>{f.wert}</b></span>
          ))}
        </div>
      )}
      {inhalt?.quizFachId !== undefined && <MiniQuiz db={db} fachId={inhalt.quizFachId} akzent={akzent} />}
      {inhalt?.sprung && onNavigate && (
        <button className="wow-btn" style={{ fontWeight: 600, marginTop: 8 }} onClick={() => onNavigate(inhalt.sprung!)}>Öffnen →</button>
      )}
    </div>
  );
}

function MiniQuiz({ db, fachId, akzent }: { db: ReturnType<typeof useDB>[0]; fachId: string | null; akzent: string }) {
  const quiz = useMemo<QuizFrage[]>(() => baueQuiz(db.flashcards || [], fachId, 1), [db, fachId]);
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  if (!quiz.length) return null;
  const f = quiz[0];
  return (
    <div style={{ marginTop: 10, padding: 12, borderRadius: 12, background: "var(--panel-2)" }}>
      <div style={{ fontSize: 11, opacity: 0.6, marginBottom: 6 }}>🧠 Kurzes Quiz</div>
      <div style={{ fontWeight: 600, marginBottom: 8 }}>{f.frage}</div>
      <div style={{ display: "grid", gap: 6 }}>
        {f.optionen.map((o, i) => {
          const richtig = gewaehlt !== null && i === f.richtig;
          const falsch = gewaehlt === i && i !== f.richtig;
          return (
            <button key={i} onClick={() => gewaehlt === null && setGewaehlt(i)} disabled={gewaehlt !== null}
              style={{ textAlign: "left", padding: "8px 10px", fontSize: 13, borderColor: richtig ? "#4ade80" : falsch ? "#f87171" : akzent + "55",
                background: richtig ? "#4ade8022" : falsch ? "#f8717122" : "transparent" }}>
              {richtig ? "✓ " : falsch ? "✗ " : ""}{o}
            </button>
          );
        })}
      </div>
    </div>
  );
}
