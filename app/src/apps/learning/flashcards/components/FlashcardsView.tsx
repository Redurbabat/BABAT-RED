import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import {
  addFlashcard, deleteFlashcard, importiereAnkiTxtKarten, importiereKartenJson, importiereKartenPaket, istKartenDuplikat, tauscheFlashcard, zaehlePaketStatus,
} from "../services/FlashcardsService";
import { KARTEN_PAKETE as KARTEN_PAKETE_V1 } from "../data/kartenBibliothek";
import { KARTEN_PAKETE_V2 } from "../data/kartenBibliothekV2";
import { KartenText } from "./KartenText";

// 500er #188: v1 + v2 zusammenführen (gleiche Fach-Namen landen additiv im selben Fach)
const KARTEN_PAKETE = [...KARTEN_PAKETE_V1, ...KARTEN_PAKETE_V2];
const bibliothekGesamt = () => KARTEN_PAKETE.reduce((s, p) => s + p.karten.length, 0);
import { ladeHerunter, ladeJsonHerunter, liesDateiAlsText } from "../../../../utils/portabel";
import { iso } from "../../../../utils/date";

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
  const [emoji, setEmoji] = useState("");    // 500er #177
  const [tagsText, setTagsText] = useState(""); // 500er #193
  const [tagFilter, setTagFilter] = useState(""); // 500er #193
  const [ohneGefestigte, setOhneGefestigte] = useState(false); // 500er #192

  // Bewusst ohne useMemo: der DB-Store mutiert Arrays in place,
  // Referenz-Abhängigkeiten würden veraltete Werte liefern.
  const cards = (fachFilter === "alle" ? db.flashcards : db.flashcards.filter((c) => c.fachId === fachFilter))
    // 500er #192: gefestigte Karten (FSRS-Stabilität ≥ 21 Tage) ausblendbar
    .filter((c) => !ohneGefestigte || (c.fsrsS ?? 0) < 21)
    // 500er #193: Tag-Filter quer zu Fächern
    .filter((c) => !tagFilter || (c.tags ?? []).includes(tagFilter));
  const current = cards[Math.min(idx, Math.max(0, cards.length - 1))];
  const faecherMitKarten = db.faecher.filter((f) => db.flashcards.some((c) => c.fachId === f.id));
  const fachFarbe = (id: string) => db.faecher.find((f) => f.id === id)?.color; // 500er #178
  const alleTags = [...new Set(db.flashcards.flatMap((c) => c.tags ?? []))].sort(); // 500er #193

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
    update(addFlashcard(front, back, {
      emoji: emoji.trim() || undefined,
      tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean),
      fachId: fachFilter !== "alle" ? fachFilter : undefined,
    }));
    setFront("");
    setBack("");
    setEmoji("");
    setTagsText("");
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

      {/* 500er #193 Tag-Filter · #192 gefestigte ausblenden */}
      {(alleTags.length > 0 || db.flashcards.some((c) => (c.fsrsS ?? 0) >= 21)) && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
          {alleTags.length > 0 && <>
            <span style={{ fontSize: 11.5, opacity: 0.6 }}>Tags:</span>
            {alleTags.map((t) => (
              <button key={t} className="wow-chip" aria-pressed={tagFilter === t} data-e2e="tag-chip"
                style={{ cursor: "pointer", fontSize: 12, ...(tagFilter === t ? { outline: "1px solid #67e8f9" } : {}) }}
                onClick={() => { setTagFilter(tagFilter === t ? "" : t); setIdx(0); setFlipped(false); }}>
                #{t}
              </button>
            ))}
          </>}
          {db.flashcards.some((c) => (c.fsrsS ?? 0) >= 21) && (
            <button className="wow-chip" aria-pressed={ohneGefestigte} data-e2e="gefestigte-toggle"
              title="Karten mit FSRS-Stabilität ≥ 21 Tagen ausblenden — Fokus auf das Unsichere"
              style={{ cursor: "pointer", fontSize: 12, ...(ohneGefestigte ? { outline: "1px solid #67e8f9" } : {}) }}
              onClick={() => { setOhneGefestigte(!ohneGefestigte); setIdx(0); setFlipped(false); }}>
              📦 gefestigte ausblenden
            </button>
          )}
        </div>
      )}

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Neue Karte</h3>
        <input aria-label="Vorderseite (Frage)" placeholder="Vorderseite (Frage) — {{Wort}} wird zur Lücke (Cloze)" value={front} onChange={(e) => { setFront(e.target.value); setDupOk(false); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAdd(); } }} style={{ width: "100%", marginBottom: 8 }} />
        <textarea aria-label="Rückseite (Antwort)" placeholder="Rückseite (Antwort) — **fett** und - Listen werden gerendert" value={back} onChange={(e) => setBack(e.target.value)} style={{ minHeight: 60, width: "100%", marginBottom: 8 }} />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          {/* 500er #177: Emoji-Anker · #193: Tags quer zu Fächern */}
          <input placeholder="🖼 Emoji" value={emoji} onChange={(e) => setEmoji(e.target.value)} maxLength={4} style={{ width: 90 }} aria-label="Emoji-Anker" />
          <input placeholder="Tags (Komma-getrennt)" value={tagsText} onChange={(e) => setTagsText(e.target.value)} style={{ flex: 1, minWidth: 160 }} aria-label="Tags" />
        </div>
        <button onClick={handleAdd}>＋ Karte hinzufügen</button>
      </div>

      {/* 500er #189/#190/#197: Anki-Import · Druckliste · JSON-Set-Export/Import */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <label style={{ fontSize: 12.5, cursor: "pointer" }} className="wow-chip">
          🃏 Anki-TXT importieren
          <input type="file" accept=".txt,.tsv" style={{ display: "none" }} data-e2e="anki-import"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              const text = await liesDateiAlsText(f);
              const { mutator, anzahl } = importiereAnkiTxtKarten(text, fachFilter !== "alle" ? fachFilter : "");
              update(mutator);
              showToast(`✅ ${anzahl} Anki-Karten eingelesen (Duplikate übersprungen)`);
            }} />
        </label>
        <label style={{ fontSize: 12.5, cursor: "pointer" }} className="wow-chip">
          📥 Set (JSON) importieren
          <input type="file" accept=".json" style={{ display: "none" }} data-e2e="set-import"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              try {
                const { mutator, anzahl } = importiereKartenJson(await liesDateiAlsText(f), fachFilter !== "alle" ? fachFilter : "");
                update(mutator);
                showToast(`✅ ${anzahl} Karten aus dem Set eingelesen (Duplikate übersprungen)`);
              } catch {
                showToast("⚠️ Keine gültige Set-Datei ({karten:[{front,back}]})");
              }
            }} />
        </label>
        {cards.length > 0 && <>
          <button className="wow-chip" style={{ cursor: "pointer", fontSize: 12.5 }} data-e2e="set-export" onClick={() => {
            ladeJsonHerunter(`karten-set-${iso(new Date())}.json`, {
              name: "RED Karten-Set", exportiertAm: iso(new Date()),
              karten: cards.map((c) => ({ front: c.front, back: c.back, ...(c.emoji ? { emoji: c.emoji } : {}), ...(c.tags?.length ? { tags: c.tags } : {}) })),
            });
            showToast(`${cards.length} Karten als Set exportiert`);
          }}>📤 Set exportieren</button>
          <button className="wow-chip" style={{ cursor: "pointer", fontSize: 12.5 }} data-e2e="druckliste" onClick={() => {
            const md = [
              `# 🃏 Karten — ${new Date().toLocaleDateString("de-CH")}`,
              "",
              "| Frage | Antwort |",
              "| --- | --- |",
              ...cards.map((c) => `| ${c.front.replace(/\|/g, "/").replace(/\n/g, " ")} | ${c.back.replace(/\|/g, "/").replace(/\n/g, " ")} |`),
            ].join("\n");
            ladeHerunter(`karten-druckliste-${iso(new Date())}.md`, md);
            showToast("🖨 Druckliste (.md, zweispaltig) heruntergeladen");
          }}>🖨 Druckliste</button>
        </>}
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
              {/* 500er #177 Emoji · #179 Cloze · #196 Markdown light */}
              {flipped
                ? <KartenText text={current.back} />
                : <>{current.emoji ? current.emoji + " " : ""}<KartenText text={current.front} clozeVerdeckt /></>}
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", justifyContent: "center", marginTop: 10 }}>
            <button onClick={() => { setIdx(Math.max(0, idx - 1)); setFlipped(false); }}>◀ Zurück</button>
            <span>{idx + 1} / {cards.length}</span>
            <button onClick={() => { setIdx(Math.min(cards.length - 1, idx + 1)); setFlipped(false); }}>Weiter ▶</button>
            <button aria-label="Zufällige Karte" onClick={() => { setIdx(Math.floor(Math.random() * cards.length)); setFlipped(false); }}>🔀</button>
          </div>
        </div>
      )}

      {cards.length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>Alle Karten ({cards.length})</h3>
          {cards.map((c) => (
            // 500er #178: Fach-Farbleiste an jeder Karte
            <div key={c.id} style={{ display: "flex", gap: 10, alignItems: "center", padding: 10, borderRadius: 12, background: "var(--panel-2)", marginBottom: 7, borderLeft: fachFarbe(c.fachId) ? `5px solid ${fachFarbe(c.fachId)}` : undefined }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{c.emoji ? c.emoji + " " : ""}{c.front}</div>
                <div style={{ fontSize: 12, opacity: 0.7 }}>
                  {c.back.slice(0, 60)}{c.back.length > 60 ? "..." : ""}
                  {(c.tags ?? []).map((t) => <span key={t} style={{ marginLeft: 6, opacity: 0.7 }}>#{t}</span>)}
                </div>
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
