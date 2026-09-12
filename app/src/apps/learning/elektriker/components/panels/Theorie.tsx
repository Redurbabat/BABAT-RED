import { useState } from "react";
import { useDB } from "../../../../../hooks/useDB";
import { EL_THEMEN } from "../../data/elektrikerData";
import { elDB, quizFalsch, themaDone, neueThemaKarten, fuegeThemaKartenHinzu } from "../../services/ElektrikerService";

export function Theorie({ onZurueck, onOpen }: { onZurueck: () => void; onOpen: (id: string) => void }) {
  const [db] = useDB();
  const d = elDB(db);
  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>📚 Theorie</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {EL_THEMEN.map((t) => {
          const done = !!d.fortschritt[t.id];
          return (
            <div
              key={t.id}
              onClick={() => onOpen(t.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(t.id); } }}
              aria-label={`Thema ${t.titel} öffnen`}
              style={{ cursor: "pointer", padding: 10, border: `1px solid ${done ? "#22c55e" : "var(--border-c)"}`, borderRadius: 8 }}
            >
              <strong>{t.ico} {t.titel}</strong> {done ? "✅" : "→"}
              <div style={{ fontSize: 12, color: "var(--muted-c)" }}>{t.erkl.slice(0, 70)}…</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ===== THEMA DETAIL ===== */
export function ThemaDetail({ themaId, showToast, onZurueck, onQuiz }: { themaId: string; showToast: (m: string) => void; onZurueck: () => void; onQuiz?: () => void }) {
  const [db, update] = useDB();
  const d = elDB(db);
  const t = EL_THEMEN.find((x) => x.id === themaId);
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  if (!t) return null;
  const done = !!d.fortschritt[t.id];

  const antworten = (idx: number) => {
    if (gewaehlt !== null) return;
    setGewaehlt(idx);
    if (idx !== t.uebung.richtig) update(quizFalsch(t.id));
  };

  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>{t.ico} {t.titel}</h2>
      <p>{t.erkl}</p>

      <h4>📐 Formeln</h4>
      {t.formeln.map((f, i) => (
        <div key={i} style={{ fontFamily: "monospace", fontWeight: 700, color: t.farbe }}>{f}</div>
      ))}

      <h4>💡 Beispiel</h4>
      <p>{t.bsp}</p>

      <h4>📌 Wichtige Fakten</h4>
      <ul>
        {t.fakten.map((f, i) => <li key={i}>{f}</li>)}
      </ul>

      <h4>🧠 Quiz</h4>
      <div style={{ fontWeight: 600, marginBottom: 8 }}>{t.uebung.frage}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {t.uebung.antworten.map((a, i) => {
          const istRichtig = i === t.uebung.richtig;
          const istGewaehlt = i === gewaehlt;
          return (
            <button
              key={i}
              onClick={() => antworten(i)}
              disabled={gewaehlt !== null}
              style={{
                textAlign: "left",
                background: gewaehlt !== null ? (istRichtig ? "rgba(63,185,80,.18)" : istGewaehlt ? "rgba(229,83,75,.18)" : undefined) : undefined,
              }}
            >
              {String.fromCharCode(65 + i)}) {a}
            </button>
          );
        })}
      </div>
      {gewaehlt !== null && (
        <div style={{ marginTop: 10, color: gewaehlt === t.uebung.richtig ? "#16a34a" : "#dc2626" }}>
          {gewaehlt === t.uebung.richtig ? "✅ Richtig! " : "❌ Leider falsch. "}{t.uebung.erkl}
        </div>
      )}

      <div style={{ marginTop: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
        {/* 🎓 Nachtschicht Block 3: 10-Fragen-Quiz macht das Thema real absolvierbar */}
        {onQuiz && (
          <button onClick={onQuiz} data-e2e="themenquiz-start" style={{ fontWeight: 600, borderColor: "#f59e0b", color: "var(--red-ink-warn)" }}>
            🎓 Themen-Quiz (10 Fragen)
          </button>
        )}
        <button
          onClick={() => {
            update(themaDone(t.id));
            showToast("✅ Thema gelernt!");
            onZurueck();
          }}
          disabled={done}
        >
          {done ? "✅ Bereits als gelernt markiert" : "✅ Als gelernt markieren"}
        </button>
        <button
          onClick={() => {
            const n = neueThemaKarten(db, t.id).length;
            update(fuegeThemaKartenHinzu(t.id));
            showToast(`🃏 ${n} Karteikarte${n === 1 ? "" : "n"} angelegt — ab jetzt im SM-2-Wiederholen (Lernplan).`);
          }}
          disabled={neueThemaKarten(db, t.id).length === 0}
        >
          {neueThemaKarten(db, t.id).length === 0
            ? "🃏 Karteikarten bereits erstellt"
            : `🃏 ${neueThemaKarten(db, t.id).length} Karteikarten aus diesem Thema erstellen`}
        </button>
      </div>
    </div>
  );
}
