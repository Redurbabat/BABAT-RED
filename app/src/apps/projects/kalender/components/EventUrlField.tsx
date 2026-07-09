import { useState } from "react";
import { istGueltigeUrl, normalisiereUrl } from "../services/EventUrlService";

interface EventUrlFieldProps {
  value: string | undefined;
  onChange: (url: string | undefined) => void;
}

/**
 * Kleines beschriftetes Eingabefeld für den optionalen Link/URL an einem
 * Kalender-Termin (z. B. Video-Call-Link oder Webseiten-Referenz). Wert-
 * Handling ist rein prop-getrieben — das Speichern übernimmt der Aufrufer.
 *
 * Integrator-Hinweis: erwartet ein additives Feld `url?: string` auf
 * KalenderEvent (in schema.ts noch zu ergänzen).
 */
export function EventUrlField({ value, onChange }: EventUrlFieldProps) {
  const [entwurf, setEntwurf] = useState(value ?? "");

  function commit() {
    const normalisiert = normalisiereUrl(entwurf);
    onChange(normalisiert || undefined);
    setEntwurf(normalisiert);
  }

  const zeigeOeffnen = !!value && istGueltigeUrl(value);

  return (
    <label
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 4,
        fontSize: 13,
      }}
    >
      <span>🔗 Link (optional)</span>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <input
          type="text"
          value={entwurf}
          placeholder="https://…"
          onChange={(e) => setEntwurf(e.target.value)}
          onBlur={commit}
          style={{
            flex: 1,
            padding: "6px 8px",
            borderRadius: 6,
            border: "1px solid var(--border, #444)",
            background: "var(--surface, #2a2a2a)",
            color: "var(--text, #eee)",
            fontSize: 13,
          }}
        />
        {zeigeOeffnen && (
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              whiteSpace: "nowrap",
              fontSize: 12,
              color: "var(--accent, #6cf)",
              textDecoration: "none",
            }}
          >
            Öffnen ↗
          </a>
        )}
      </div>
    </label>
  );
}
