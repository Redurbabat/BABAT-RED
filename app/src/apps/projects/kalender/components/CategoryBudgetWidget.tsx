import type { Kategorie } from "../../../../database/schema";
import type { BudgetStatus } from "../services/CategoryBudgetService";

interface Props {
  status: BudgetStatus[];
  kategorien: Kategorie[];
}

/** Zeigt je Kategorie mit Wochenbudget einen Fortschrittsbalken (rot bei Überschreitung). */
export function CategoryBudgetWidget({ status, kategorien }: Props) {
  if (status.length === 0) return null;

  const kategorieById = new Map(kategorien.map((k) => [k.id, k]));

  return (
    <div className="kalender-budget-widget" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ fontSize: 13, fontWeight: 600, opacity: 0.8 }}>⏱ Zeitbudget diese Woche</div>
      {status.map((s) => {
        const kat = kategorieById.get(s.catId);
        const name = kat?.name ?? s.catId;
        const balken = Math.min(s.anteil, 100);
        return (
          <div key={s.catId} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
              <span>{name}</span>
              <span style={{ opacity: 0.7 }}>
                {s.verbrauchtMin}min / {s.budgetMin}min
                {s.ueberschritten ? " ⚠️" : ""}
              </span>
            </div>
            <div
              style={{
                height: 6,
                borderRadius: 3,
                background: "rgba(128,128,128,0.25)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${balken}%`,
                  borderRadius: 3,
                  background: s.ueberschritten ? "rgba(220,60,60,0.9)" : (kat?.color ?? "rgba(90,140,255,0.9)"),
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
