interface ErinnerungsVorschlag {
  label: string;
  vorlaufMinuten: number;
}

interface ReminderLeadTimeWidgetProps {
  vorschlaege: ErinnerungsVorschlag[]; // already computed by caller, may be empty
}

/**
 * Rein darstellend: zeigt Vorlauf-Vorschläge an. Legt NICHTS automatisch an —
 * der Nutzer muss die Erinnerung selbst im Bereich "Erinnerungen" erstellen.
 */
export function ReminderLeadTimeWidget({ vorschlaege }: ReminderLeadTimeWidgetProps) {
  if (vorschlaege.length === 0) return null;

  return (
    <div
      style={{
        border: "1px solid #e5e4e7",
        borderRadius: 16,
        padding: 16,
        background: "var(--panel-2)",
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 10 }}>🔔 Erinnerungs-Vorschläge</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {vorschlaege.map((v, i) => (
          <div
            key={i}
            style={{
              padding: "6px 10px",
              borderRadius: 999,
              background: "var(--panel-3, rgba(127,127,127,0.1))",
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            {v.label}
          </div>
        ))}
      </div>
      <div style={{ fontSize: 11, opacity: 0.6, marginTop: 8 }}>
        Lege diese manuell im Bereich Erinnerungen an.
      </div>
    </div>
  );
}
