import type { KategorieDauerSchnitt } from "../services/CategoryAvgDurationService";

/** Zeigt die Kategorie mit der längsten durchschnittlichen Termin-Dauer. */
export function CategoryAvgDurationWidget({
  schnitt,
}: {
  schnitt: KategorieDauerSchnitt | null;
}) {
  if (!schnitt) return null;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "10px 14px",
        borderRadius: 12,
        background: "var(--panel, #171a21)",
        border: "1px solid var(--border, #262b36)",
        color: "var(--text, #e6e8ef)",
        fontSize: 14,
      }}
    >
      <span>
        ⏳ Längste Ø-Dauer: <strong>{schnitt.name}</strong> (Ø{" "}
        {schnitt.durchschnittMin} Min.)
      </span>
    </div>
  );
}
