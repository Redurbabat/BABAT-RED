import { useState } from "react";
import type { Flashcard } from "../../../../database/schema";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import {
  addFlashcard, deleteFlashcard, importiereAnkiKarten, importiereKartenPaket, istAnkiTxt,
  istGemeistert, istKartenDuplikat, setzeKartenEmoji, setzeKartenTags, tauscheFlashcard, zaehlePaketStatus,
  GEMEISTERT_TAGE,
} from "../services/FlashcardsService";
import { KARTEN_PAKETE as KARTEN_PAKETE_V1 } from "../data/kartenBibliothek";
import { KARTEN_PAKETE_V2 } from "../data/kartenBibliothekV2";
import { KartenText } from "./KartenText";
import { KartenJsonImport } from "./KartenJsonImport";
import { KartenTabelle } from "./KartenTabelle";
import { KartenGalerie } from "./KartenGalerie";
import { KartenBoard } from "./KartenBoard";
import { KartenTippQuiz } from "./KartenTippQuiz";
import { liesDateiAlsText } from "../../../../utils/portabel";

/* Team-Learning-Integration (500er #188): v1 + v2 zusammengeführt — gleiche
 * Fach-Namen landen duplikatsicher im bestehenden Fach. */
const KARTEN_PAKETE = [...KARTEN_PAKETE_V1, ...KARTEN_PAKETE_V2];
const bibliothekGesamt = () => KARTEN_PAKETE.reduce((s, p) => s + p.karten.length, 0);

/* 500er #177: kuratierte Bild-Emojis als Gedächtnisanker (Muster LX-037). */
const KARTEN_EMOJIS = ["💡", "📐", "🧪", "⚡", "🌍", "🏛", "🔧", "❤️", "🧠", "🔥"];

interface FlashcardsViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function FlashcardsView({ showToast }: FlashcardsViewProps) {
  const [db, update] = useDB();
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [fachFilter, setFachFilter] = useState<string>("alle");
  const [bibOffen, setBibOffen] = useState(false);
  const [dupOk, setDupOk] = useState(false); // 500er #180: Duplikat 1× bestätigen
  const [emoji, setEmoji] = useState(""); // 500er #177
  const [tagsText, setTagsText] = useState(""); // 500er #193
  const [tagFilter, setTagFilter] = useState(""); // 500er #193
  const [editTags, setEditTags] = useState<{ id: string; text: string } | null>(null);
  const [ansicht, setAnsicht] = useState<"karten" | "tabelle" | "galerie" | "board" | "quiz">("karten"); // additive Notion-artige Ansichten (Tabelle/Galerie/Board) + Tipp-Quiz

  // Bewusst ohne useMemo: der DB-Store mutiert Arrays in place,
  // Referenz-Abhängigkeiten würden veraltete Werte liefern.
  const imFach = fachFilter === "alle" ? db.flashcards : db.flashcards.filter((c) => c.fachId === fachFilter);
  const gefiltert = tagFilter ? imFach.filter((c) => c.tags?.includes(tagFilter)) : imFach;
  // 500er #192: gemeisterte Karten (Stabilität/Intervall ≥ 60 Tage) wandern ins Archiv.
  const cards = gefiltert.filter((c) => !istGemeistert(c));
  const gemeistert = gefiltert.filter(istGemeistert);
  const current = cards[Math.min(idx, Math.max(0, cards.length - 1))];
  const faecherMitKarten = db.faecher.filter((f) => db.flashcards.some((c) => c.fachId === f.id));
  const alleTags = [...new Set(db.flashcards.flatMap((c) => c.tags ?? []))].sort();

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
    update(addFlashcard(front, back, emoji, tagsText.split(",")));
    setFront("");
    setBack("");
    setEmoji("");
    setTagsText("");
    setDupOk(false);
  }

  // 500er #189: Anki-TXT-Datei → Karten (duplikatsicher, gleicher Weg wie Lexis LX-075).
  async function handleAnkiDatei(file: File) {
    try {
      const text = await liesDateiAlsText(file);
      if (!istAnkiTxt(text)) {
        showToast("Das sieht nicht nach einem Anki-TXT-Export aus (Tab-getrennt erwartet).");
        return;
      }
      const { mutator, gelesen } = importiereAnkiKarten(text, fachFilter !== "alle" ? fachFilter : "");
      const vorher = db.flashcards.length;
      update(mutator);
      const neu = db.flashcards.length - vorher;
      showToast(`✅ ${neu} neue Karten importiert (${gelesen} gelesen${gelesen - neu ? `, ${gelesen - neu} Duplikate übersprungen` : ""})`);
    } catch (e) {
      showToast(`Import fehlgeschlagen: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  function handleDelete(id: string) {
    update(deleteFlashcard(id));
    setIdx(0);
    setFlipped(false);
  }

  // Aus der Tabelle in den klassischen Kartenstapel springen (vorhandener Weg):
  // Fach-Filter setzen und zur Karte blättern. Gemeisterte liegen im Archiv →
  // dort gibt es keinen Stapel-Sprung (die Tabelle blendet den Button dafür aus).
  function oeffneImStapel(k: Flashcard) {
    if (istGemeistert(k)) return;
    const filter = k.fachId ? k.fachId : "alle";
    const liste = (filter === "alle" ? db.flashcards : db.flashcards.filter((c) => c.fachId === filter)).filter((c) => !istGemeistert(c));
    const i = liste.findIndex((c) => c.id === k.id);
    setFachFilter(filter);
    setTagFilter("");
    setIdx(i < 0 ? 0 : i);
    setFlipped(false);
    setAnsicht("karten");
  }

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#8fa5ae" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Learning</p>
          <h1 style={{ margin: 0 }}>🃏 Lernkarten</h1>
          <p style={{ margin: "6px 0 0" }}>
            {db.flashcards.length} Karten in deiner Sammlung · 📚 Bibliothek mit {bibliothekGesamt()} fertigen Karten zum Importieren
          </p>
        </div>
      </section>

      {/* Ansicht-Umschalter (additiv): klassischer Kartenstapel ⇄ Notion-artige Ansichten */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }} role="group" aria-label="Ansicht wählen">
        <button className={`wow-chip${ansicht === "karten" ? " active" : ""}`} aria-pressed={ansicht === "karten"}
          onClick={() => setAnsicht("karten")}>🃏 Karten</button>
        <button className={`wow-chip${ansicht === "tabelle" ? " active" : ""}`} aria-pressed={ansicht === "tabelle"}
          onClick={() => setAnsicht("tabelle")}>▤ Tabelle</button>
        <button className={`wow-chip${ansicht === "galerie" ? " active" : ""}`} aria-pressed={ansicht === "galerie"}
          onClick={() => setAnsicht("galerie")}>🖼 Galerie</button>
        <button className={`wow-chip${ansicht === "board" ? " active" : ""}`} aria-pressed={ansicht === "board"}
          onClick={() => setAnsicht("board")}>📋 Board</button>
        <button className={`wow-chip${ansicht === "quiz" ? " active" : ""}`} aria-pressed={ansicht === "quiz"}
          onClick={() => setAnsicht("quiz")}>⌨️ Tipp-Quiz</button>
      </div>

      {ansicht === "tabelle" ? (
        <KartenTabelle onKarteOeffnen={oeffneImStapel} />
      ) : ansicht === "galerie" ? (
        <KartenGalerie onKarteOeffnen={oeffneImStapel} />
      ) : ansicht === "board" ? (
        <KartenBoard onKarteOeffnen={oeffneImStapel} />
      ) : ansicht === "quiz" ? (
        <KartenTippQuiz karten={cards} />
      ) : (
      <>
      {/* 📚 Karten-Bibliothek: fertige Pakete pro Lernbereich importieren */}
      <div style={{ border: "1px solid var(--wow-stroke, #e5e4e7)", borderRadius: 16, padding: 16 }}>
        <button onClick={() => setBibOffen((v) => !v)} aria-expanded={bibOffen}
          style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", background: "none", border: "none", cursor: "pointer", color: "inherit", padding: 0, textAlign: "left" }}>
          <h2 style={{ margin: 0, flex: 1 }}>📚 Karten-Bibliothek ({bibliothekGesamt()} Karten, {KARTEN_PAKETE.length} Fächer)</h2>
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
                    <span style={{ fontSize: 12, color: "var(--red-ink-gut)" }}>✅ komplett importiert</span>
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

      <KartenJsonImport fachId={fachFilter === "alle" ? "" : fachFilter} showToast={showToast} />
      {/* 🃏 Anki-Import (500er #189) — Anki: Exportieren → „Notizen im Klartext (.txt)" */}
      <details style={{ border: "1px solid var(--wow-stroke, #e5e4e7)", borderRadius: 16, padding: "12px 16px" }}>
        <summary style={{ cursor: "pointer", fontWeight: 700 }}>🃏 Anki-Import (.txt)</summary>
        <p style={{ fontSize: 13, opacity: 0.75, margin: "10px 0" }}>
          In Anki: Exportieren → „Notizen im Klartext (.txt)". Feld 1 wird Frage, Feld 2 Antwort —
          Duplikate (gleiche Vorderseite) werden übersprungen.
          {fachFilter !== "alle" && " Import landet im aktuell gefilterten Fach."}
        </p>
        <input
          type="file"
          accept=".txt,text/plain"
          data-e2e="anki-import"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleAnkiDatei(f); e.target.value = ""; }}
        />
      </details>

      {/* Fach-Filter */}
      {faecherMitKarten.length > 0 && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <button className={`wow-chip${fachFilter === "alle" ? " active" : ""}`} aria-pressed={fachFilter === "alle"}
            onClick={() => { setFachFilter("alle"); setIdx(0); setFlipped(false); }}>
            Alle ({db.flashcards.length})
          </button>
          {faecherMitKarten.map((f) => (
            <button key={f.id} className={`wow-chip${fachFilter === f.id ? " active" : ""}`} aria-pressed={fachFilter === f.id}
              style={{ borderColor: f.color }}
              onClick={() => { setFachFilter(f.id); setIdx(0); setFlipped(false); }}>
              {f.name} ({db.flashcards.filter((c) => c.fachId === f.id).length})
            </button>
          ))}
        </div>
      )}

      {/* 🏷 Tag-Filter (500er #193) — Tags laufen quer zu Fächern */}
      {alleTags.length > 0 && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }} data-e2e="tag-filter">
          <span style={{ fontSize: 12, opacity: 0.7 }}>🏷</span>
          {alleTags.map((t) => (
            <button key={t} className={`wow-chip${tagFilter === t ? " active" : ""}`} aria-pressed={tagFilter === t}
              onClick={() => { setTagFilter(tagFilter === t ? "" : t); setIdx(0); setFlipped(false); }}>
              #{t}
            </button>
          ))}
        </div>
      )}

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Neue Karte</h3>
        <input placeholder="Vorderseite (Frage)" aria-label="Vorderseite (Frage)" value={front} onChange={(e) => { setFront(e.target.value); setDupOk(false); }} style={{ width: "100%", marginBottom: 8 }} />
        <textarea placeholder="Rückseite (Antwort)" aria-label="Rückseite (Antwort)" value={back} onChange={(e) => setBack(e.target.value)} style={{ minHeight: 60, width: "100%", marginBottom: 8 }} />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <select value={emoji} onChange={(e) => setEmoji(e.target.value)} aria-label="Bild-Emoji" data-e2e="karte-emoji-wahl">
            <option value="">Ohne Emoji</option>
            {KARTEN_EMOJIS.map((em) => <option key={em} value={em}>{em}</option>)}
          </select>
          <input placeholder="Tags (Komma-getrennt)" aria-label="Tags" value={tagsText} onChange={(e) => setTagsText(e.target.value)} data-e2e="karte-tags-input" />
        </div>
        <button onClick={handleAdd}>＋ Karte hinzufügen</button>
      </div>

      {cards.length > 0 && current && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
          <div
            onClick={() => setFlipped(!flipped)}
            role="button"
            tabIndex={0}
            aria-pressed={flipped}
            aria-label="Karte umdrehen"
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setFlipped(!flipped); } }}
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
              background: flipped ? "linear-gradient(135deg,#2a251c,#1c1f27)" : "var(--panel-2)",
              color: flipped ? "#fff" : "var(--text-c)",
            }}
          >
            <div>
              <div style={{ fontSize: 11, marginBottom: 10, opacity: 0.7 }}>{flipped ? "ANTWORT" : "FRAGE — Tippen zum Umdrehen"}</div>
              {current.emoji && !flipped && <div style={{ fontSize: 34, marginBottom: 6 }} data-e2e="karte-emoji">{current.emoji}</div>}
              {flipped ? <KartenText text={current.back} /> : <KartenText text={current.front} clozeVerdeckt />}
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", justifyContent: "center", marginTop: 10 }}>
            <button onClick={() => { setIdx(Math.max(0, idx - 1)); setFlipped(false); }}>◀ Zurück</button>
            <span>{idx + 1} / {cards.length}</span>
            <button onClick={() => { setIdx(Math.min(cards.length - 1, idx + 1)); setFlipped(false); }}>Weiter ▶</button>
            <button onClick={() => { setIdx(Math.floor(Math.random() * cards.length)); setFlipped(false); }} aria-label="Zufällige Karte" title="Zufällige Karte">🔀</button>
          </div>
        </div>
      )}

      {cards.length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>Alle Karten ({cards.length})</h3>
          {cards.map((c) => (
            <div key={c.id} style={{ padding: 10, borderRadius: 12, background: "var(--panel-2)", marginBottom: 7 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{c.emoji ? `${c.emoji} ` : ""}{c.front}</div>
                  <div style={{ fontSize: 12, opacity: 0.7 }}>
                    {c.back.slice(0, 60)}{c.back.length > 60 ? "..." : ""}
                    {c.tags?.length ? <span style={{ opacity: 0.8 }} data-e2e="karte-tags"> · {c.tags.map((t) => `#${t}`).join(" ")}</span> : null}
                  </div>
                </div>
                <select value={c.emoji ?? ""} onChange={(e) => update(setzeKartenEmoji(c.id, e.target.value))} aria-label="Bild-Emoji ändern" data-e2e="karte-emoji-edit">
                  <option value="">—</option>
                  {KARTEN_EMOJIS.map((em) => <option key={em} value={em}>{em}</option>)}
                </select>
                <button onClick={() => setEditTags(editTags?.id === c.id ? null : { id: c.id, text: (c.tags ?? []).join(", ") })}
                  aria-label="Tags bearbeiten" title="Tags bearbeiten" data-e2e="karte-tags-edit">🏷</button>
                <button onClick={() => { update(tauscheFlashcard(c.id)); setFlipped(false); }}
                  aria-label="Vorder- und Rückseite tauschen" title="Vorder- und Rückseite tauschen" data-e2e="karte-tauschen">⇄</button>
                <button onClick={() => handleDelete(c.id)} aria-label="Karte löschen" title="Karte löschen">✕</button>
              </div>
              {editTags?.id === c.id && (
                <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <input value={editTags.text} onChange={(e) => setEditTags({ id: c.id, text: e.target.value })}
                    placeholder="Tags (Komma-getrennt)" aria-label="Tags" style={{ flex: 1 }} data-e2e="karte-tags-eingabe" />
                  <button onClick={() => { update(setzeKartenTags(c.id, editTags.text.split(","))); setEditTags(null); }} data-e2e="karte-tags-speichern" aria-label="Tags speichern" title="Tags speichern">✓</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 🏆 Gemeistert-Archiv (500er #192): Stabilität/Intervall ≥ 60 Tage → aus dem Alltag raus */}
      {gemeistert.length > 0 && (
        <details style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: "12px 16px" }} data-e2e="gemeistert-archiv">
          <summary style={{ cursor: "pointer", fontWeight: 700 }}>🏆 Gemeistert ({gemeistert.length}) — ab {GEMEISTERT_TAGE} Tagen Stabilität automatisch archiviert</summary>
          <div style={{ marginTop: 8 }}>
            {gemeistert.map((c) => (
              <div key={c.id} style={{ display: "flex", gap: 10, alignItems: "center", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6, opacity: 0.75 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{c.emoji ? `${c.emoji} ` : ""}{c.front}</div>
                  <div style={{ fontSize: 12, opacity: 0.7 }}>S {Math.round(c.fsrsS ?? c.srsIntervall ?? 0)} Tage</div>
                </div>
                <button onClick={() => handleDelete(c.id)} aria-label="Karte löschen" title="Karte löschen">✕</button>
              </div>
            ))}
          </div>
        </details>
      )}

      {cards.length === 0 && <p>🃏 Noch keine Lernkarten. Erstelle deine erste Karte oben!</p>}
      </>
      )}
    </div>
  );
}

