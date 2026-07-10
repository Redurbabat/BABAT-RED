import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import {
  addFlashcard, deleteFlashcard, importiereKartenPaket, istKartenDuplikat, tauscheFlashcard, zaehlePaketStatus,
} from "../services/FlashcardsService";
import { KARTEN_PAKETE, bibliothekGesamt } from "../data/kartenBibliothek";

interface FlashcardsViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function FlashcardsView({ showToast }: FlashcardsViewProps) {
  const [db, update] = useDB();
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  // 500er #157: Handoff aus Schule/Prüfungen — startet direkt im Fach-Filter
  const [fachFilter, setFachFilter] = useState<string>(() => {
    try {
      const start = localStorage.getItem("redOs.kartenFachStart");
      if (start) {
        localStorage.removeItem("redOs.kartenFachStart");
        return start;
      }
    } catch { /* Komfort — normal starten */ }
    return "alle";
  });
  const [bibOffen, setBibOffen] = useState(false);
  const [dupOk, setDupOk] = useState(false); // 500er #180: Duplikat 1× bestätigen

  // Bewusst ohne useMemo: der DB-Store mutiert Arrays in place,
  // Referenz-Abhängigkeiten würden veraltete Werte liefern.
  const cards = fachFilter === "alle" ? db.flashcards : db.flashcards.filter((c) => c.fachId === fachFilter);
  const current = cards[Math.min(idx, Math.max(0, cards.length - 1))];
  const faecherMitKarten = db.faecher.filter((f) => db.flashcards.some((c) => c.fachId === f.id));

  function handleAdd() {
    if (!front || !back) {
      showToast("Vorder- und Rückseite ausfüllen.");
      return;
    }
    // 500er #180: gleiche Vorderseite existiert schon → erst warnen, 2. Klick legt trotzdem an.
    if (!dupOk && istKartenDuplikat(db, front)) {
      setDupOk(true);
      showToast("⚠️ Eine Karte mit dieser Vorderseite existiert schon — nochmal klicken, um sie trotzdem anzulegen.");
      return;
    }
    update(addFlashcard(front, back));
    setFront("");
    setBack("");
    setDupOk(false);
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
          <p style={{ margin: "6px 0 0" }}>
            {db.flashcards.length} Karten in deiner Sammlung · 📚 Bibliothek mit {bibliothekGesamt()} fertigen Karten zum Importieren
          </p>
        </div>
      </section>

      {/* 📚 Karten-Bibliothek: fertige Pakete pro Lernbereich importieren */}
      <div style={{ border: "1px solid var(--wow-stroke, #e5e4e7)", borderRadius: 16, padding: 16 }}>
        <button onClick={() => setBibOffen((v) => !v)}
          style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", background: "none", border: "none", cursor: "pointer", color: "inherit", padding: 0, textAlign: "left" }}>
          <h3 style={{ margin: 0, flex: 1 }}>📚 Karten-Bibliothek ({bibliothekGesamt()} Karten, {KARTEN_PAKETE.length} Fächer)</h3>
          <span>{bibOffen ? "▲" : "▼"}</span>
        </button>
        {bibOffen && (
          <div style={{ marginTop: 12, display: "grid", gap: 8 }}>
            <p style={{ margin: 0, fontSize: 13, opacity: 0.75 }}>
              Import ist additiv und duplikatsicher: Es werden nur Karten hinzugefügt, die im Fach noch fehlen —
              deine eigenen Karten bleiben unangetastet. Das Fach wird bei Bedarf automatisch angelegt.
            </p>
            {KARTEN_PAKETE.map((p) => {
              const status = zaehlePaketStatus(db, p);
              return (
                <div key={p.id} style={{ display: "flex", gap: 10, alignItems: "center", padding: 10, borderRadius: 12, background: "var(--panel-2)", flexWrap: "wrap" }}>
                  <span style={{ fontSize: 20 }}>{p.ico}</span>
                  <div style={{ flex: 1, minWidth: 180 }}>
                    <div style={{ fontWeight: 600 }}>{p.fach} <span style={{ opacity: 0.6, fontWeight: 400 }}>· {p.karten.length} Karten</span></div>
                    <div style={{ fontSize: 12, opacity: 0.7 }}>{p.beschreibung}</div>
                  </div>
                  {status.neu === 0 ? (
                    <span style={{ fontSize: 12, color: "#34d399" }}>✅ komplett importiert</span>
                  ) : (
                    <button
                      onClick={() => {
                        update(importiereKartenPaket(p));
                        showToast(`✅ ${status.neu} neue Karten in „${p.fach}" importiert${status.vorhanden ? ` (${status.vorhanden} gab es schon)` : ""}`);
                      }}
                      style={{ borderColor: p.farbe }}
                    >
                      ⬇️ {status.vorhanden > 0 ? `${status.neu} fehlende importieren` : "Importieren"}
                    </button>
                  )}
                </div>
              );
            })}
            <button
              onClick={() => {
                let neu = 0;
                for (const p of KARTEN_PAKETE) neu += zaehlePaketStatus(db, p).neu;
                if (neu === 0) { showToast("Alles schon da — nichts zu importieren."); return; }
                update((d) => { for (const p of KARTEN_PAKETE) importiereKartenPaket(p)(d); });
                showToast(`✅ ${neu} neue Karten aus allen ${KARTEN_PAKETE.length} Paketen importiert`);
              }}
              style={{ justifySelf: "start", fontWeight: 600 }}
            >
              ⬇️📚 Alle Pakete importieren
            </button>
          </div>
        )}
      </div>

      {/* Fach-Filter */}
      {faecherMitKarten.length > 0 && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <button className={`wow-chip${fachFilter === "alle" ? " active" : ""}`}
            onClick={() => { setFachFilter("alle"); setIdx(0); setFlipped(false); }}>
            Alle ({db.flashcards.length})
          </button>
          {faecherMitKarten.map((f) => (
            <button key={f.id} className={`wow-chip${fachFilter === f.id ? " active" : ""}`}
              style={{ borderColor: f.color }}
              onClick={() => { setFachFilter(f.id); setIdx(0); setFlipped(false); }}>
              {f.name} ({db.flashcards.filter((c) => c.fachId === f.id).length})
            </button>
          ))}
        </div>
      )}

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Neue Karte</h3>
        <input placeholder="Vorderseite (Frage)" value={front} onChange={(e) => { setFront(e.target.value); setDupOk(false); }} style={{ width: "100%", marginBottom: 8 }} />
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
              <button onClick={() => { update(tauscheFlashcard(c.id)); setFlipped(false); }}
                aria-label="Vorder- und Rückseite tauschen" title="Vorder- und Rückseite tauschen" data-e2e="karte-tauschen">⇄</button>
              <button onClick={() => handleDelete(c.id)} aria-label="Karte löschen">✕</button>
            </div>
          ))}
        </div>
      )}

      {cards.length === 0 && <p>🃏 Noch keine Lernkarten. Erstelle deine erste Karte oben!</p>}
    </div>
  );
}
