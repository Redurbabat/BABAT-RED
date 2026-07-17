/* Einheitlicher „KI nicht verbunden"-Hinweis (500er #380).
 * Vorher stand in jedem AI-Bereich ein eigener Wortlaut (mal Toast, mal Satz).
 * Dieser Baustein gibt überall DIESELBE klare Meldung + optional einen 1-Klick-Weg
 * zum RED-AI-Panel (KI-Anbieter). Rein additiv, Gold-Graphit-Palette. */
import type React from "react";

/** Der eine, konsistente Meldungstext. Auch als Konstante nutzbar (z. B. für Toasts). */
export const KI_OFFLINE_TEXT =
  "KI ist nicht verbunden — RED antwortet im Vorlagen-Modus (ehrlich, aber ohne echtes Modell).";

/**
 * `aktion` (optional): macht aus dem Hinweis einen 1-Klick-Weg zur KI-Einrichtung.
 * Ohne `aktion` bleibt ein dezenter Text-Pfad („RED AI → KI-Anbieter").
 * `kompakt`: engere Abstände, für Einbettung unter einem Chat.
 */
export function KiOfflineHinweis({
  aktion,
  label = "→ KI-Anbieter einrichten",
  kompakt = false,
}: {
  aktion?: () => void;
  label?: string;
  kompakt?: boolean;
}) {
  const box: React.CSSProperties = {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 10,
    marginTop: kompakt ? 6 : 10,
    padding: kompakt ? "7px 10px" : "10px 12px",
    borderRadius: 10,
    border: "1px solid rgba(201,167,106,0.4)", // Gold, gedämpft
    background: "rgba(201,167,106,0.08)",
    fontSize: 12.5,
    lineHeight: 1.5,
  };
  return (
    <div role="note" style={box} data-e2e="ki-offline-hinweis">
      <span style={{ flex: 1, minWidth: 180 }}>
        <span aria-hidden="true">🔌 </span>
        {KI_OFFLINE_TEXT}
      </span>
      {aktion ? (
        <button onClick={aktion} style={{ whiteSpace: "nowrap", background: "var(--accent-c)", color: "#fff" }}>
          {label}
        </button>
      ) : (
        <span style={{ color: "var(--muted-c)", whiteSpace: "nowrap" }}>RED AI → KI-Anbieter</span>
      )}
    </div>
  );
}
