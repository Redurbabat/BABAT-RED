import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import type { Flashcard } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import { fmtDate, iso } from "../../../../utils/date";
import { KARTEN_STATUS_META, kartenFaellig, kartenStatus } from "../services/FlashcardsService";
import { KartenText } from "./KartenText";

/* ============================================================
 * 🖼 Karten-Galerie (Notion Gallery):
 * ALLE Lernkarten als visuelles Kachel-Raster — Emoji groß,
 * Vorderseite, Fach-Chip und Reife-Badge (aus kartenStatus).
 * Klick dreht die Kachel um (Rückseite), ein Knopf öffnet sie im
 * klassischen Kartenstapel (vorhandener oeffneImStapel-Weg).
 * Rein abgeleitet aus db.flashcards + db.faecher — kein neuer
 * Speicher, kein Schema-Feld, die SR-Engines (sm2/fsrs) bleiben
 * unangetastet. Helfer wie in der Tabelle wiederverwendet
 * (kartenStatus/kartenFaellig, KARTEN_STATUS_META).
 * ============================================================ */

const OHNE_FACH = "— Ohne Fach";
const GOLD = "#e0404d";

export function KartenGalerie({ onKarteOeffnen }: { onKarteOeffnen?: (k: Flashcard) => void }) {
  const [db] = useDB();
  const heute = iso(new Date());

  const [fachFilter, setFachFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [umgedreht, setUmgedreht] = useState<Set<string>>(new Set());

  const faecher = db.faecher || [];

  // Abhängig von `db` (NICHT db.flashcards): der Store klont nur die oberste
  // Ebene — verschachtelte Arrays behalten ihre Referenz (RED-500-Lehre).
  const fachInfo = useMemo(() => new Map(db.faecher.map((f) => [f.id, f])), [db]);
  const alleTags = useMemo(
    () => [...new Set(db.flashcards.flatMap((c) => c.tags ?? []))].sort(),
    [db],
  );
  const karten = useMemo(() => {
    let r = db.flashcards;
    if (fachFilter) r = r.filter((c) => (fachFilter === "__ohne" ? !c.fachId : c.fachId === fachFilter));
    if (tagFilter) r = r.filter((c) => (c.tags ?? []).includes(tagFilter));
    return r;
  }, [db, fachFilter, tagFilter]);

  const drehen = (id: string) =>
    setUmgedreht((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });

  if (!db.flashcards.length) {
    return (
      <div style={{ border: "1px solid var(--wow-stroke, #e5e4e7)", borderRadius: 16, padding: "28px 16px", textAlign: "center", color: "var(--muted-c)" }}>
        Noch keine Lernkarten. Lege oben Karten an oder importiere ein Bibliothekspaket — sie erscheinen dann hier als Galerie.
      </div>
    );
  }

  const kachelStil: CSSProperties = {
    border: "1px solid var(--wow-stroke, #e5e4e7)", borderRadius: 16, padding: 14,
    background: "var(--panel-2)", display: "flex", flexDirection: "column", gap: 10, minHeight: 190,
  };

  const fachChip = (k: Flashcard) => {
    const f = k.fachId ? fachInfo.get(k.fachId) : undefined;
    return (
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
        <span style={{ width: 9, height: 9, borderRadius: 3, background: f?.color ?? "#5b636e", flex: "none" }} />
        <span style={{ opacity: f ? 1 : 0.5 }}>{f?.icon ? f.icon + " " : ""}{f?.name ?? OHNE_FACH}</span>
      </span>
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }} data-e2e="karten-galerie">
      {/* Filter-Leiste (wie in der Tabelle) */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <select value={fachFilter} onChange={(e) => setFachFilter(e.target.value)} aria-label="Nach Fach filtern" style={{ width: "auto" }}>
          <option value="">Alle Fächer</option>
          {faecher.filter((f) => db.flashcards.some((c) => c.fachId === f.id)).map((f) => (
            <option key={f.id} value={f.id}>{f.icon ? f.icon + " " : ""}{f.name}</option>
          ))}
          {db.flashcards.some((c) => !c.fachId) && <option value="__ohne">— Ohne Fach</option>}
        </select>
        {alleTags.length > 0 && (
          <select value={tagFilter} onChange={(e) => setTagFilter(e.target.value)} aria-label="Nach Tag filtern" style={{ width: "auto" }}>
            <option value="">Alle Tags</option>
            {alleTags.map((t) => <option key={t} value={t}>#{t}</option>)}
          </select>
        )}
        <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--muted-c)" }} role="status">
          {karten.length} Karte{karten.length === 1 ? "" : "n"}
        </span>
      </div>

      {/* Kachel-Raster */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
        {karten.map((k) => {
          const status = kartenStatus(k);
          const meta = KARTEN_STATUS_META[status];
          const faellig = kartenFaellig(k);
          const istFaellig = !!faellig && faellig <= heute;
          const auf = umgedreht.has(k.id);
          return (
            <div key={k.id} style={kachelStil}>
              <div
                onClick={() => drehen(k.id)}
                role="button" tabIndex={0} aria-pressed={auf} aria-label="Karte umdrehen"
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); drehen(k.id); } }}
                style={{
                  flex: 1, borderRadius: 12, padding: 12, cursor: "pointer", textAlign: "center",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6,
                  background: auf ? "linear-gradient(135deg,#2a251c,#1c1f27)" : "transparent",
                  color: auf ? "#fff" : "var(--text-c)",
                }}
              >
                {k.emoji && !auf && <div style={{ fontSize: 40 }} data-e2e="galerie-emoji">{k.emoji}</div>}
                <div style={{ fontSize: 10, letterSpacing: "0.06em", opacity: 0.6 }}>{auf ? "ANTWORT" : "FRAGE"}</div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>
                  {auf ? <KartenText text={k.back} /> : <KartenText text={k.front} clozeVerdeckt />}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: 12 }}>
                {fachChip(k)}
                <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 5, color: meta.farbe, fontWeight: 600 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 999, background: meta.farbe }} />
                  {meta.label}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {istFaellig
                  ? <span style={{ fontSize: 12, color: GOLD, fontWeight: 700 }}>● fällig</span>
                  : faellig
                    ? <span style={{ fontSize: 12, opacity: 0.55 }}>{fmtDate(faellig)}</span>
                    : null}
                {onKarteOeffnen && status !== "gemeistert" && (
                  <button className="ghost" style={{ marginLeft: "auto", fontSize: 12 }}
                    onClick={() => onKarteOeffnen(k)}
                    title="Diese Karte im klassischen Kartenstapel öffnen">🃏 Im Stapel</button>
                )}
              </div>
            </div>
          );
        })}
        {karten.length === 0 && (
          <div style={{ gridColumn: "1 / -1", textAlign: "center", color: "var(--muted-c)", padding: "20px 0" }} role="status">
            Keine Karten für diese Auswahl.
          </div>
        )}
      </div>
    </div>
  );
}
