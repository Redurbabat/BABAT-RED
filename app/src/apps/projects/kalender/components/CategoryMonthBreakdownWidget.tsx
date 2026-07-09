import type { Kategorie } from "../../../../database/schema";
import type { MonatsZelle } from "../services/CategoryMonthBreakdownService";

const MONATE_KURZ = [
  "Jan",
  "Feb",
  "Mär",
  "Apr",
  "Mai",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Okt",
  "Nov",
  "Dez",
];

function hexZuRgb(hex: string): { r: number; g: number; b: number } {
  const sauber = (hex || "#888888").replace("#", "");
  const voll =
    sauber.length === 3
      ? sauber
          .split("")
          .map((c) => c + c)
          .join("")
      : sauber.padEnd(6, "8").slice(0, 6);
  const num = parseInt(voll, 16);
  if (Number.isNaN(num)) return { r: 136, g: 136, b: 136 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

/**
 * Kompakte Kategorie×Monat-Tabelle (Heatmap-artig eingefärbt).
 * Nur Kategorien mit mindestens einer Zelle > 0 werden gezeigt.
 */
export function CategoryMonthBreakdownWidget({
  zellen,
  kategorien,
}: {
  zellen: MonatsZelle[];
  kategorien: Kategorie[];
}) {
  const nachCat = new Map<string, Map<number, number>>();
  let maxAnzahl = 1;
  for (const z of zellen) {
    if (!nachCat.has(z.catId)) nachCat.set(z.catId, new Map());
    nachCat.get(z.catId)!.set(z.monat, z.anzahl);
    if (z.anzahl > maxAnzahl) maxAnzahl = z.anzahl;
  }

  const sichtbareKats = kategorien.filter((k) => nachCat.has(k.id));

  if (sichtbareKats.length === 0) {
    return (
      <div style={{ fontSize: 11, opacity: 0.6, padding: "8px 0" }}>
        Keine Termine mit Kategorie in diesem Jahr.
      </div>
    );
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table
        style={{
          borderCollapse: "collapse",
          fontSize: 11,
          width: "100%",
          minWidth: 480,
        }}
      >
        <thead>
          <tr>
            <th
              style={{
                textAlign: "left",
                padding: "2px 6px",
                fontWeight: 600,
                whiteSpace: "nowrap",
              }}
            >
              Kategorie
            </th>
            {MONATE_KURZ.map((m) => (
              <th
                key={m}
                style={{
                  textAlign: "center",
                  padding: "2px 4px",
                  fontWeight: 600,
                  opacity: 0.7,
                }}
              >
                {m}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sichtbareKats.map((kat) => {
            const monate = nachCat.get(kat.id)!;
            const { r, g, b } = hexZuRgb(kat.color);
            return (
              <tr key={kat.id}>
                <td style={{ padding: "2px 6px", whiteSpace: "nowrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <span
                      style={{
                        display: "inline-block",
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: kat.color || "#888",
                        flexShrink: 0,
                      }}
                    />
                    {kat.name}
                  </div>
                </td>
                {MONATE_KURZ.map((_, monat) => {
                  const anzahl = monate.get(monat) ?? 0;
                  const staerke = anzahl > 0 ? Math.min(1, anzahl / maxAnzahl) : 0;
                  const alpha = 0.12 + staerke * 0.55;
                  return (
                    <td
                      key={monat}
                      title={`${kat.name} · ${MONATE_KURZ[monat]}: ${anzahl}`}
                      style={{
                        textAlign: "center",
                        padding: "2px 4px",
                        minWidth: 26,
                        background:
                          anzahl > 0
                            ? `rgba(${r}, ${g}, ${b}, ${alpha})`
                            : "transparent",
                        borderRadius: 3,
                      }}
                    >
                      {anzahl > 0 ? anzahl : ""}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
