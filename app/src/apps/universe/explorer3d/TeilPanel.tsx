import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { baueQuiz, type QuizFrage } from "../../learning/lernen/services/LernenService";
import type { SzeneTeil } from "./typen";

/* ============================================================
 * 🧩 TeilPanel — Wissenspanel für ein angetipptes Bauteil.
 * Von Szene3D (3D-Modus) und BildSzene (Bild-Modus) gemeinsam genutzt.
 * ============================================================ */

const MERK_KEY = "redOs.tools.merken";
function leseMerk(): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem(MERK_KEY) ?? "[]")); } catch { return new Set(); }
}

export function TeilPanel({ teil, akzent, db, onClose, onNavigate, schichtLabel }: {
  teil: SzeneTeil;
  akzent: string;
  db: ReturnType<typeof useDB>[0];
  onClose: () => void;
  onNavigate?: (tab: TabId) => void;
  schichtLabel?: string;
}) {
  const inhalt = teil.inhalt;
  const [gemerkt, setGemerkt] = useState(() => leseMerk().has(teil.id));
  const [check, setCheck] = useState(false);       // 🧠 Selbst-Check: Werte verdeckt
  const [auf, setAuf] = useState<Set<number>>(new Set()); // aufgedeckte Fakten
  const [kopiert, setKopiert] = useState(false);

  const merken = () => {
    const s = leseMerk();
    if (s.has(teil.id)) s.delete(teil.id); else s.add(teil.id);
    try { localStorage.setItem(MERK_KEY, JSON.stringify([...s])); } catch { /* egal */ }
    setGemerkt(s.has(teil.id));
  };
  const kopieren = () => {
    const txt = `${teil.label}\n${inhalt?.text ?? ""}\n${(inhalt?.fakten ?? []).map((f) => `• ${f.label}: ${f.wert}`).join("\n")}`.trim();
    void navigator.clipboard?.writeText(txt).then(() => { setKopiert(true); setTimeout(() => setKopiert(false), 1500); }).catch(() => {});
  };

  return (
    <div className="wow-card" style={{ padding: 16, marginTop: 12, borderLeft: `3px solid ${teil.farbe}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <span style={{ width: 12, height: 12, borderRadius: 999, background: teil.farbe, display: "inline-block" }} />
        <h2 style={{ margin: 0, fontSize: 18 }}>{teil.label}</h2>
        {schichtLabel && <span className="wow-chip" style={{ fontSize: 10.5, opacity: 0.8, padding: "2px 7px" }}>{schichtLabel}</span>}
        <button className="wow-chip" style={{ marginLeft: "auto", fontSize: 13 }} onClick={merken} title="Merken" aria-label="Merken" data-e2e="teil-merken" aria-pressed={gemerkt}>{gemerkt ? "⭐" : "☆"}</button>
        <button className="wow-chip" style={{ fontSize: 12 }} onClick={onClose}>schliessen</button>
      </div>
      {inhalt?.text && <p style={{ fontSize: 14, opacity: 0.85, whiteSpace: "pre-wrap" }}>{inhalt.text}</p>}
      {inhalt?.fakten && inhalt.fakten.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "8px 0" }}>
          {inhalt.fakten.map((f, i) => {
            const zeige = !check || auf.has(i);
            return (
              <button key={i} className="wow-chip" data-e2e="teil-fakt" style={{ fontSize: 12, cursor: check ? "pointer" : "default" }}
                onClick={() => check && setAuf((p) => { const n = new Set(p); n.add(i); return n; })}>
                {f.label}: <b>{zeige ? f.wert : "···"}</b>
              </button>
            );
          })}
        </div>
      )}
      {/* Lern-Werkzeuge (RED_TOOLS_100 Welle 3) */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
        {inhalt?.fakten && inhalt.fakten.length > 0 && (
          <button className="wow-chip" style={{ fontSize: 11.5 }} data-e2e="teil-check"
            onClick={() => { setCheck((c) => !c); setAuf(new Set()); }}>{check ? "👁 Werte zeigen" : "🧠 Selbst-Check"}</button>
        )}
        <button className="wow-chip" style={{ fontSize: 11.5 }} data-e2e="teil-kopieren" onClick={kopieren}>{kopiert ? "✓ Kopiert" : "📋 Kopieren"}</button>
      </div>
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
