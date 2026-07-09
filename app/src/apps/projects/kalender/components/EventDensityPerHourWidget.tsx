import type { StundenDichte } from "../services/EventDensityPerHourService";

interface EventDensityPerHourWidgetProps {
  dichte: StundenDichte[];
}

const BALKEN_HOEHE_MAX = 40;
const LABEL_SCHRITT = 3;

export function EventDensityPerHourWidget({ dichte }: EventDensityPerHourWidgetProps) {
  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
      <h3 style={{ margin: "0 0 12px" }}>🕐 Uhrzeit-Dichte</h3>
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 2,
          height: BALKEN_HOEHE_MAX,
        }}
      >
        {dichte.map((eintrag) => (
          <div
            key={eintrag.stunde}
            title={`${eintrag.stunde}:00 Uhr — ${eintrag.anzahl} Termin(e)`}
            style={{
              flex: 1,
              height: Math.max(2, (eintrag.anteil / 100) * BALKEN_HOEHE_MAX),
              background: eintrag.anzahl > 0 ? "#6c5ce7" : "#f2f1f4",
              borderRadius: 2,
              minWidth: 3,
            }}
          />
        ))}
      </div>
      <div style={{ display: "flex", gap: 2, marginTop: 4 }}>
        {dichte.map((eintrag) => (
          <div
            key={eintrag.stunde}
            style={{
              flex: 1,
              minWidth: 3,
              fontSize: 10,
              opacity: 0.6,
              textAlign: "center",
            }}
          >
            {eintrag.stunde % LABEL_SCHRITT === 0 ? eintrag.stunde : ""}
          </div>
        ))}
      </div>
    </div>
  );
}
