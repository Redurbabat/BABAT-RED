import { useState } from "react";
import type { KalenderEvent } from "../../../../database/schema";
import { sucheEventsNachTitel } from "../services/JumpToEventService";

interface JumpToEventBarProps {
  alleEvents: KalenderEvent[];
  onJump: (event: KalenderEvent) => void;
}

function formatiereDatum(iso: string): string {
  const teile = iso.split("-");
  if (teile.length !== 3) return iso;
  const [jahr, monat, tag] = teile;
  return `${tag}.${monat}.${jahr}`;
}

/**
 * RED Kalender — Sprung-Suche-Leiste.
 * Immer verfügbares "Termin finden"-Eingabefeld: Titel eintippen, direkte Treffer
 * als Dropdown sehen, anklicken → springt zum Termin. Bewusst simpel gehalten
 * (Titel-Teilstring), getrennt von der SmartSearchBar (rich query syntax).
 */
export function JumpToEventBar({ alleEvents, onJump }: JumpToEventBarProps) {
  const [suchtext, setSuchtext] = useState("");
  const [fokussiert, setFokussiert] = useState(false);

  const treffer = sucheEventsNachTitel(alleEvents, suchtext, 5);
  const zeigeDropdown = fokussiert && suchtext.trim().length >= 2;

  return (
    <div style={{ position: "relative", width: "100%", maxWidth: 320 }}>
      <input
        type="text"
        value={suchtext}
        onChange={(e) => setSuchtext(e.target.value)}
        onFocus={() => setFokussiert(true)}
        onBlur={() => window.setTimeout(() => setFokussiert(false), 150)}
        placeholder="🔎 Termin finden..."
        aria-label="Termin nach Titel finden"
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
              Keine Treffer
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
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 8,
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
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {event.title}
                </span>
                <span style={{ opacity: 0.6, flexShrink: 0 }}>{formatiereDatum(event.date)}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
