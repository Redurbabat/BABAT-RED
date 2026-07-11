import { useState } from "react";
import type { KalenderEvent } from "../../../../database/schema";
import { sucheEventsNachNotizInhalt } from "../services/EventNoteSearchService";

interface NoteSearchBarProps {
  alleEvents: KalenderEvent[];
  onJump: (event: KalenderEvent) => void;
}

function formatiereDatum(iso: string): string {
  const teile = iso.split("-");
  if (teile.length !== 3) return iso;
  const [jahr, monat, tag] = teile;
  return `${tag}.${monat}.${jahr}`;
}

function kuerzeAuszug(note: string, suchtext: string, laenge = 60): string {
  const text = note.replace(/\s+/g, " ").trim();
  if (text.length <= laenge) return text;
  const idx = text.toLowerCase().indexOf(suchtext.trim().toLowerCase());
  if (idx <= 0) return `${text.slice(0, laenge)}…`;
  const start = Math.max(0, idx - Math.floor(laenge / 3));
  const ausschnitt = text.slice(start, start + laenge);
  return `${start > 0 ? "…" : ""}${ausschnitt}…`;
}

/**
 * RED Kalender — Notiz-Suchleiste.
 * Anders als JumpToEventBar (Titel-Suche): durchsucht den Notiztext der Termine.
 * Eingabe → Treffer als Dropdown (Titel + Datum + kurzer Notiz-Auszug) → Klick
 * springt zum Termin. Bewusst eigenständig, kein Import aus JumpToEventBar.
 */
export function NoteSearchBar({ alleEvents, onJump }: NoteSearchBarProps) {
  const [suchtext, setSuchtext] = useState("");
  const [fokussiert, setFokussiert] = useState(false);

  const treffer = sucheEventsNachNotizInhalt(alleEvents, suchtext, 5);
  const zeigeDropdown = fokussiert && suchtext.trim().length >= 3;

  return (
    <div style={{ position: "relative", width: "100%", maxWidth: 320 }}>
      <input
        type="text"
        value={suchtext}
        onChange={(e) => setSuchtext(e.target.value)}
        onFocus={() => setFokussiert(true)}
        onBlur={() => window.setTimeout(() => setFokussiert(false), 150)}
        placeholder="📝 In Notizen suchen..."
        aria-label="Termin nach Notizinhalt finden"
        style={{
          width: "100%",
          boxSizing: "border-box",
          padding: "8px 12px",
          borderRadius: 8,
          border: "1px solid rgba(148,163,184,0.35)",
          background: "rgba(15,23,42,0.35)",
          color: "inherit",
          fontSize: 14,
          outline: "none",
        }}
      />
      {zeigeDropdown && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: 0,
            right: 0,
            zIndex: 40,
            background: "rgba(15,23,42,0.97)",
            border: "1px solid rgba(148,163,184,0.35)",
            borderRadius: 8,
            boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
            overflow: "hidden",
          }}
        >
          {treffer.length === 0 ? (
            <div style={{ padding: "10px 12px", fontSize: 13, opacity: 0.6 }}>
              Keine Treffer in Notizen
            </div>
          ) : (
            treffer.map((event) => (
              <button
                key={event.id}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onJump(event);
                  setSuchtext("");
                  setFokussiert(false);
                }}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                  width: "100%",
                  padding: "8px 12px",
                  border: "none",
                  borderBottom: "1px solid rgba(148,163,184,0.15)",
                  background: "transparent",
                  color: "inherit",
                  textAlign: "left",
                  cursor: "pointer",
                  fontSize: 13,
                }}
              >
                <span style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {event.title}
                  </span>
                  <span style={{ opacity: 0.6, flexShrink: 0 }}>{formatiereDatum(event.date)}</span>
                </span>
                <span style={{ opacity: 0.55, fontSize: 12 }}>
                  {kuerzeAuszug(event.note, suchtext)}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
