interface JahresArchivEintrag {
  jahr: number;
  anzahl: number;
}

interface ArchivWidgetProps {
  eintraege: JahresArchivEintrag[];
  onJahrClick?: (jahr: number) => void;
}

/**
 * Rein präsentationelles Widget: Balkendiagramm der Termin-Anzahl pro Jahr,
 * für das mehrjährige Archiv (bekommt fertig berechnete/sortierte Daten).
 */
export function ArchivWidget({ eintraege, onJahrClick }: ArchivWidgetProps) {
  if (eintraege.length === 0) return null;

  const max = Math.max(...eintraege.map((e) => e.anzahl), 1);

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
      <h3 style={{ marginTop: 0 }}>🗄️ Archiv</h3>
      <div style={{ display: "flex", gap: 6, alignItems: "flex-end", height: 100 }}>
        {eintraege.map((e) => (
          <div
            key={e.jahr}
            style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}
          >
            <div
              title={`${e.jahr}: ${e.anzahl}`}
              onClick={onJahrClick ? () => onJahrClick(e.jahr) : undefined}
              style={{
                width: "100%",
                height: Math.max(2, (e.anzahl / max) * 70),
                background: "#38bdf8",
                borderRadius: 3,
                cursor: onJahrClick ? "pointer" : "default",
              }}
            />
            <span style={{ fontSize: 10, opacity: 0.7 }}>{e.jahr}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
