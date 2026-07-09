import type { KategorieStreakErgebnis } from "../services/CategoryStreakService";

interface CategoryStreakWidgetProps {
  streak: KategorieStreakErgebnis;
  kategorieName: string;
}

/**
 * Zeigt die aktuelle und längste Tage-in-Folge-Serie für EINE Kategorie an,
 * z. B. "🔥 Sport: 5 Tage in Folge (Rekord: 12)". Rendert nichts, wenn es
 * weder eine aktuelle noch eine je erreichte Serie gibt.
 */
export function CategoryStreakWidget({ streak, kategorieName }: CategoryStreakWidgetProps) {
  if (streak.aktuelleStreak === 0 && streak.laengsteStreak === 0) return null;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "8px 12px",
        borderRadius: 10,
        background: "var(--card-bg, rgba(255,255,255,0.05))",
        border: "1px solid var(--border, rgba(255,255,255,0.1))",
        fontSize: 14,
      }}
    >
      <span aria-hidden="true">🔥</span>
      <span>
        {kategorieName}: <strong>{streak.aktuelleStreak}</strong> Tage in Folge (Rekord:{" "}
        {streak.laengsteStreak})
      </span>
    </div>
  );
}
