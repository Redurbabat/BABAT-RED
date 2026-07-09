import type { HeatmapTag } from "../services/YearHeatmapService";

interface YearHeatmapWidgetProps {
  tage: HeatmapTag[];
  onDayClick?: (date: string) => void;
}

const SPALTEN = 53;
const ZEILEN = 7;
const ACCENT_RGB = "56, 189, 248"; // #38bdf8 — Kalender-Akzentfarbe (siehe StatsView)

function farbeFuer(anzahl: number, max: number): string {
  if (anzahl <= 0) return "rgba(148, 163, 184, 0.18)"; // helles Grau: kein Termin
  const stufe = Math.min(1, anzahl / Math.max(1, max));
  const alpha = 0.25 + stufe * 0.75;
  return `rgba(${ACCENT_RGB}, ${alpha.toFixed(2)})`;
}

/**
 * GitHub-artige Jahres-Aktivitäts-Heatmap: 53 Spalten (Kalenderwochen) x 7
 * Zeilen (Wochentage), Farbintensität nach Anzahl Termine am Tag.
 */
export function YearHeatmapWidget({ tage, onDayClick }: YearHeatmapWidgetProps) {
  if (tage.length === 0) return null;

  const maxAnzahl = Math.max(1, ...tage.map((t) => t.anzahl));

  // Erster Tag des Jahres bestimmt, in welcher Zeile (Wochentag) die erste
  // Spalte beginnt. JS: 0=So..6=Sa → wir wollen 0=Mo..6=So.
  const ersterTag = new Date(`${tage[0].date}T00:00:00`);
  const ersterWochentag = (ersterTag.getDay() + 6) % 7;

  // Grid mit Leerzellen vor dem 1. Januar auffüllen, damit die Wochenspalten
  // wie bei GitHub senkrecht durch die Woche laufen.
  const zellen: (HeatmapTag | null)[] = [
    ...Array.from({ length: ersterWochentag }, () => null),
    ...tage,
  ];
  while (zellen.length < SPALTEN * ZEILEN) zellen.push(null);

  return (
    <div style={{ overflowX: "auto" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${SPALTEN}, 11px)`,
          gridTemplateRows: `repeat(${ZEILEN}, 11px)`,
          gridAutoFlow: "column",
          gap: 3,
          width: "fit-content",
        }}
      >
        {zellen.map((zelle, i) => {
          if (!zelle) {
            return <div key={`leer-${i}`} style={{ width: 11, height: 11 }} />;
          }
          const klickbar = Boolean(onDayClick);
          return (
            <div
              key={zelle.date}
              title={`${zelle.date}: ${zelle.anzahl} Termin${zelle.anzahl === 1 ? "" : "e"}`}
              onClick={klickbar ? () => onDayClick?.(zelle.date) : undefined}
              style={{
                width: 11,
                height: 11,
                borderRadius: 3,
                background: farbeFuer(zelle.anzahl, maxAnzahl),
                cursor: klickbar ? "pointer" : "default",
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
