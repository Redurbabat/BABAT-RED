import type { KnapperUebergang } from "../services/KnapperUebergangService";

interface TravelBufferWarningProps {
  uebergaenge: KnapperUebergang[];
}

export function TravelBufferWarning({ uebergaenge }: TravelBufferWarningProps) {
  if (uebergaenge.length === 0) return null;

  return (
    <div
      style={{
        border: "1px solid rgba(217,119,6,0.35)",
        borderRadius: 16,
        padding: 16,
        background: "rgba(217,119,6,0.08)",
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 10, color: "#b45309" }}>
        ⚠️ Knappe Übergänge
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {uebergaenge.map((u, i) => (
          <div
            key={i}
            style={{
              fontSize: 13,
              lineHeight: 1.4,
              padding: "6px 8px",
              borderRadius: 10,
              background: "rgba(217,119,6,0.1)",
            }}
          >
            ⚠️ Knapper Übergang: „{u.erstesEvent.title}" endet {u.erstesEvent.endTime}, „
            {u.zweitesEvent.title}" beginnt {u.zweitesEvent.time} (nur {u.lueckeMin} Min.
            Puffer)
          </div>
        ))}
      </div>
    </div>
  );
}
