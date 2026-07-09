interface KategorieTrend {
  catId: string;
  name: string;
  color: string;
  aktuellerMonat: number;
  vorherigerMonat: number;
  richtung: "steigend" | "fallend" | "gleich";
}

interface CategoryTrendWidgetProps {
  trends: KategorieTrend[];
}

function trendIcon(richtung: KategorieTrend["richtung"]): string {
  if (richtung === "steigend") return "📈";
  if (richtung === "fallend") return "📉";
  return "➡️";
}

function trendDelta(t: KategorieTrend): string {
  const delta = t.aktuellerMonat - t.vorherigerMonat;
  if (delta > 0) return `(+${delta})`;
  if (delta < 0) return `(${delta})`;
  return "(±0)";
}

export function CategoryTrendWidget({ trends }: CategoryTrendWidgetProps) {
  if (trends.length === 0) return null;

  return (
    <div className="card" style={{ padding: 16 }}>
      <h3 style={{ margin: "0 0 12px" }}>📈 Kategorie-Trend</h3>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
        {trends.map((t) => (
          <li key={t.catId} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: t.color,
                display: "inline-block",
                flexShrink: 0,
              }}
            />
            <span style={{ flex: 1 }}>{t.name}</span>
            <span>{t.aktuellerMonat}</span>
            <span>
              {trendIcon(t.richtung)} {trendDelta(t)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
