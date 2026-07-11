import React from "react";
import { zerlegeMitHervorhebung } from "../services/SearchHighlightService";

interface HighlightedTextProps {
  text: string;
  suchbegriff: string;
}

/**
 * Rendert `text` und hebt alle Vorkommen von `suchbegriff` dezent hervor
 * (z. B. in Suchergebnis-Listen von RED Kalender).
 */
export function HighlightedText({ text, suchbegriff }: HighlightedTextProps) {
  const segmente = zerlegeMitHervorhebung(text, suchbegriff);

  return (
    <>
      {segmente.map((segment, index) =>
        segment.hervorgehoben ? (
          <span
            key={index}
            style={{
              background: "rgba(250, 204, 21, 0.35)",
              borderRadius: "2px",
              padding: "0 1px",
            }}
          >
            {segment.text}
          </span>
        ) : (
          <React.Fragment key={index}>{segment.text}</React.Fragment>
        )
      )}
    </>
  );
}
