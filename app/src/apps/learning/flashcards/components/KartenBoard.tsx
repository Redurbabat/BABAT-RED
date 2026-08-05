import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import type { Flashcard } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import type { KartenReifeStatus } from "../services/FlashcardsService";
import { KARTEN_STATUS_META, kartenStatus, reifeTage } from "../services/FlashcardsService";

/* ============================================================
 * 📋 Karten-Board (Kanban nach Reife-Status):
 * Spalten = Reife-Status (Neu · Am Lernen · Reif · Gemeistert),
 * Karten als kompakte Kacheln je Spalte mit Spalten-Zähler.
 * Rein VISUELL aus dem abgeleiteten kartenStatus — bewusst KEIN
 * Verschieben (die Reife kommt aus der SR-Engine, nicht vom Board).
 * Kein neuer Speicher, kein Schema-Feld; Helfer wiederverwendet
 * (kartenStatus/reifeTage, KARTEN_STATUS_META). Klick öffnet die
 * Karte im klassischen Kartenstapel (vorhandener Weg).
 * ============================================================ */

const OHNE_FACH = "— Ohne Fach";
const STATUS_REIHENFOLGE: KartenReifeStatus[] = ["neu", "lernen", "reif", "gemeistert"];
const kappen = (s: string, n: number) => (s.length > n ? s.slice(0, n) + "…" : s);

export function KartenBoard({ onKarteOeffnen }: { onKarteOeffnen?: (k: Flashcard) => void }) {
  const [db] = useDB();
  const [fachFilter, setFachFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");

  const faecher = db.faecher || [];

  // Abhängig von `db` (NICHT db.flashcards): der Store klont nur die oberste
  // Ebene — verschachtelte Arrays behalten ihre Referenz (RED-500-Lehre).
  const fachInfo = useMemo(() => new Map(db.faecher.map((f) => [f.id, f])), [db]);
  const alleTags = useMemo(
    () => [...new Set(db.flashcards.flatMap((c) => c.tags ?? []))].sort(),
    [db],
  );
  const spalten = useMemo(() => {
    let r = db.flashcards;
    if (fachFilter) r = r.filter((c) => (fachFilter === "__ohne" ? !c.fachId : c.fachId === fachFilter));
    if (tagFilter) r = r.filter((c) => (c.tags ?? []).includes(tagFilter));
    const map: Record<KartenReifeStatus, Flashcard[]> = { neu: [], lernen: [], reif: [], gemeistert: [] };
    for (const k of r) map[kartenStatus(k)].push(k);
    return map;
  }, [db, fachFilter, tagFilter]);

  const gesamt = STATUS_REIHENFOLGE.reduce((s, st) => s + spalten[st].length, 0);

  if (!db.flashcards.length) {
    return (
      <div style={{ border: "1px solid var(--wow-stroke, #e5e4e7)", borderRadius: 16, padding: "28px 16px", textAlign: "center", color: "var(--muted-c)" }}>
        Noch keine Lernkarten. Lege oben Karten an oder importiere ein Bibliothekspaket — sie erscheinen dann hier nach Reife sortiert.
      </div>
    );
  }

  const spaltenStil: CSSProperties = {
    flex: "1 1 220px", minWidth: 220, display: "flex", flexDirection: "column", gap: 8,
    border: "1px solid var(--border-c)", borderRadius: 14, padding: 10, background: "var(--panel-2)",
  };

  const kachel = (k: Flashcard, gemeistert: boolean) => {
    const f = k.fachId ? fachInfo.get(k.fachId) : undefined;
    const reife = Math.round(reifeTage(k));
    const klickbar = !!onKarteOeffnen && !gemeistert;
    return (
      <div
        key={k.id}
        onClick={klickbar ? () => onKarteOeffnen!(k) : undefined}
        role={klickbar ? "button" : undefined}
        tabIndex={klickbar ? 0 : undefined}
        aria-label={klickbar ? `„${k.front}" im Kartenstapel öffnen` : undefined}
        onKeyDown={klickbar ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onKarteOeffnen!(k); } } : undefined}
        title={klickbar ? "Im klassischen Kartenstapel öffnen" : undefined}
        style={{
          border: "1px solid var(--wow-stroke, #e5e4e7)", borderRadius: 10, padding: "8px 10px",
          background: "var(--panel)", cursor: klickbar ? "pointer" : "default", opacity: gemeistert ? 0.8 : 1,
        }}
      >
        <div style={{ fontWeight: 600, fontSize: 13 }}>{k.emoji ? k.emoji + " " : ""}{kappen(k.front, 60)}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4, fontSize: 11, color: "var(--muted-c)" }}>
          <span style={{ width: 8, height: 8, borderRadius: 3, background: f?.color ?? "#5b636e", flex: "none" }} />
          <span style={{ opacity: f ? 1 : 0.6 }}>{f?.name ?? OHNE_FACH}</span>
          {reife > 0 && <span style={{ marginLeft: "auto" }}>{reife} T</span>}
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }} data-e2e="karten-board">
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
          {gesamt} Karte{gesamt === 1 ? "" : "n"}
        </span>
      </div>

      {/* Kanban-Spalten (rein visuell, kein Verschieben) */}
      <div style={{ display: "flex", gap: 12, overflowX: "auto", alignItems: "flex-start", paddingBottom: 4 }}>
        {STATUS_REIHENFOLGE.map((st) => {
          const meta = KARTEN_STATUS_META[st];
          const liste = spalten[st];
          return (
            <div key={st} style={spaltenStil}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "2px 2px 6px", borderBottom: `2px solid ${meta.farbe}` }}>
                <span style={{ width: 9, height: 9, borderRadius: 999, background: meta.farbe, flex: "none" }} />
                <span style={{ fontWeight: 700, fontSize: 13, color: meta.farbe }}>{meta.label}</span>
                <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--muted-c)" }} data-e2e="board-zaehler">{liste.length}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {liste.map((k) => kachel(k, st === "gemeistert"))}
                {liste.length === 0 && (
                  <div style={{ fontSize: 12, color: "var(--muted-c)", opacity: 0.7, padding: "8px 2px" }}>— leer —</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
