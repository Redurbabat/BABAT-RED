import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { useDB } from "../../../hooks/useDB";
import { useToast } from "../../../hooks/useToast";
import { addFlashcard, deleteFlashcard } from "../services/FlashcardsService";

interface FlashcardsViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function FlashcardsView({ showToast }: FlashcardsViewProps) {
  const [db, update] = useDB();
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const cards = db.flashcards;
  const current = cards[idx];

  function handleAdd() {
    if (!front || !back) {
      showToast("Vorder- und Rückseite ausfüllen.");
      return;
    }
    update(addFlashcard(front, back));
    setFront("");
    setBack("");
  }

  function handleDelete(id: string) {
    update(deleteFlashcard(id));
    setIdx(0);
    setFlipped(false);
  }

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#67e8f9" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Learning</p>
          <h1 style={{ margin: 0 }}>🃏 Lernkarten</h1>
        </div>
      </section>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Neue Karte</h3>
        <input placeholder="Vorderseite (Frage)" value={front} onChange={(e) => setFront(e.target.value)} style={{ width: "100%", marginBottom: 8 }} />
        <textarea placeholder="Rückseite (Antwort)" value={back} onChange={(e) => setBack(e.target.value)} style={{ minHeight: 60, width: "100%", marginBottom: 8 }} />
        <button onClick={handleAdd}>＋ Karte hinzufügen</button>
      </div>

      {cards.length > 0 && current && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
          <div
            onClick={() => setFlipped(!flipped)}
            style={{
              minHeight: 140,
              borderRadius: 18,
              padding: 24,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              fontSize: 18,
              fontWeight: 700,
              cursor: "pointer",
              background: flipped ? "linear-gradient(135deg,#d62976,#4f5bd5)" : "var(--panel-2)",
              color: flipped ? "#fff" : "var(--text-c)",
            }}
          >
            <div>
              <div style={{ fontSize: 11, marginBottom: 10, opacity: 0.7 }}>{flipped ? "ANTWORT" : "FRAGE — Tippen zum Umdrehen"}</div>
              {flipped ? current.back : current.front}
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", justifyContent: "center", marginTop: 10 }}>
            <button onClick={() => { setIdx(Math.max(0, idx - 1)); setFlipped(false); }}>◀ Zurück</button>
            <span>{idx + 1} / {cards.length}</span>
            <button onClick={() => { setIdx(Math.min(cards.length - 1, idx + 1)); setFlipped(false); }}>Weiter ▶</button>
            <button onClick={() => { setIdx(Math.floor(Math.random() * cards.length)); setFlipped(false); }}>🔀</button>
          </div>
        </div>
      )}

      {cards.length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>Alle Karten ({cards.length})</h3>
          {cards.map((c) => (
            <div key={c.id} style={{ display: "flex", gap: 10, alignItems: "center", padding: 10, borderRadius: 12, background: "var(--panel-2)", marginBottom: 7 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{c.front}</div>
                <div style={{ fontSize: 12, opacity: 0.7 }}>{c.back.slice(0, 60)}{c.back.length > 60 ? "..." : ""}</div>
              </div>
              <button onClick={() => handleDelete(c.id)}>✕</button>
            </div>
          ))}
        </div>
      )}

      {cards.length === 0 && <p>🃏 Noch keine Lernkarten. Erstelle deine erste Karte oben!</p>}
    </div>
  );
}
