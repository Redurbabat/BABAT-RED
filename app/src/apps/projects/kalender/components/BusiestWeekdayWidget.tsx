import type { WochentagsHaeufigkeit } from "../services/BusiestWeekdayService";

interface BusiestWeekdayWidgetProps {
  verteilung: WochentagsHaeufigkeit[];
}

export function BusiestWeekdayWidget({ verteilung }: BusiestWeekdayWidgetProps) {
  const maxAnzahl = Math.max(1, ...verteilung.map((eintrag) => eintrag.anzahl));
  const spitzenreiter = verteilung[0];

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
      <h3 style={{ margin: "0 0 12px" }}>
        📊 Belebtester Wochentag
        {spitzenreiter && spitzenreiter.anzahl > 0
          ? `: ${spitzenreiter.tag} (${spitzenreiter.anzahl} Termine)`
          : ""}
      </h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {verteilung.map((eintrag) => (
          <div key={eintrag.tag} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ fontSize: 13, width: 88, flexShrink: 0 }}>{eintrag.tag}</div>
            <div
              style={{
                flex: 1,
                background: "#f2f1f4",
                borderRadius: 8,
                height: 14,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${(eintrag.anzahl / maxAnzahl) * 100}%`,
                  background: eintrag.tag === spitzenreiter?.tag ? "#6c5ce7" : "#b8b5c7",
                  height: "100%",
                  borderRadius: 8,
                }}
              />
            </div>
            <div style={{ fontSize: 12, opacity: 0.7, width: 28, textAlign: "right" }}>
              {eintrag.anzahl}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
