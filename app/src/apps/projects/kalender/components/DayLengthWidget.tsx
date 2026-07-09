interface DayLengthWidgetProps {
  aufgang: string; // "HH:MM"
  untergang: string; // "HH:MM"
}

function parseMinuten(zeit: string): number | null {
  const teile = zeit.split(":");
  if (teile.length !== 2) return null;
  const stunden = Number(teile[0]);
  const minuten = Number(teile[1]);
  if (!Number.isFinite(stunden) || !Number.isFinite(minuten)) return null;
  return stunden * 60 + minuten;
}

export function DayLengthWidget({ aufgang, untergang }: DayLengthWidgetProps) {
  const auf = parseMinuten(aufgang);
  const unter = parseMinuten(untergang);
  if (auf === null || unter === null) return null;

  const dauer = unter - auf;
  if (dauer < 0) return null;

  const stunden = Math.floor(dauer / 60);
  const minuten = dauer % 60;

  return (
    <span style={{ fontSize: 12, opacity: 0.7 }}>
      ☀️ Tageslicht: {stunden}h {minuten}min
    </span>
  );
}
