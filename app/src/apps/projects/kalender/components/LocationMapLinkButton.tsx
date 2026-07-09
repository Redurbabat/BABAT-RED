import { baueKartenLink } from "../services/LocationMapLinkService";

interface LocationMapLinkButtonProps {
  ort: string;
}

export function LocationMapLinkButton({ ort }: LocationMapLinkButtonProps) {
  const link = baueKartenLink(ort);
  if (!link) return null;

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "4px 8px",
        borderRadius: 6,
        border: "1px solid var(--border, #444)",
        background: "var(--surface, #2a2a2a)",
        color: "var(--text, #eee)",
        fontSize: 12,
        textDecoration: "none",
        cursor: "pointer",
      }}
    >
      🗺️ Auf Karte öffnen
    </a>
  );
}
