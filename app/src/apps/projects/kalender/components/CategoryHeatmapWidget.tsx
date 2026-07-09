import type { KategorieHeatmapTag } from "../services/CategoryHeatmapService";

interface CategoryHeatmapWidgetProps {
  tage: KategorieHeatmapTag[];
  kategorieName: string;
  farbe: string;
}

const SPALTEN = 53;
const ZEILEN = 7;
const LEER_FARBE = "rgba(148, 163, 184, 0.18)"; // helles Grau: kein Termin dieser Kategorie

/**
 * GitHub-artige Jahres-Aktivitäts-Heatmap für EINE Kalender-Kategorie:
 * 53 Spalten (Kalenderwochen) x 7 Zeilen (Wochentage), Zelle eingefärbt in
 * `farbe`, wenn an diesem Tag mindestens ein Termin der Kategorie liegt.
 */
export function CategoryHeatmapWidget({ tage, kategorieName, farbe }: CategoryHeatmapWidgetProps) {
  if (tage.length === 0) return null;

  // Erster Tag des Jahres bestimmt, in welcher Zeile (Wochentag) die erste
  // Spalte beginnt. JS: 0=So..6=Sa → wir wollen 0=Mo..6=So.
  const ersterTag = new Date(`${tage[0].date}T00:00:00`);
  const ersterWochentag = (ersterTag.getDay() + 6) % 7;

  // Grid mit Leerzellen vor dem 1. Januar auffüllen, damit die Wochenspalten
  // wie bei GitHub senkrecht durch die Woche laufen.
  const zellen: (KategorieHeatmapTag | null)[] = [
    ...Array.from({ length: ersterWochentag }, () => null),
    ...tage,
  ];
  while (zellen.length < SPALTEN * ZEILEN) zellen.push(null);

  const trefferAnzahl = tage.filter((t) => t.hat).length;

  return (
    <div style={{ overflowX: "auto" }}>
      <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 600, opacity: 0.85 }}>
        🗓 {kategorieName} — Jahresübersicht
        <span style={{ marginLeft: 8, fontWeight: 400, opacity: 0.6 }}>
          ({trefferAnzahl} Tag{trefferAnzahl === 1 ? "" : "e"})
        </span>
      </div>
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
          return (
            <div
              key={zelle.date}
              title={`${zelle.date}: ${zelle.hat ? kategorieName : "kein Termin"}`}
              style={{
                width: 11,
                height: 11,
                borderRadius: 3,
                background: zelle.hat ? farbe : LEER_FARBE,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
