import type { KategorieWachstum } from "../services/CategoryGrowthService";

export function CategoryGrowthWidget({ wachstum }: { wachstum: KategorieWachstum[] }) {
  if (wachstum.length === 0) return null;

  const staerkster = wachstum.find((w) => w.veraenderung > 0);

  return (
    <div
      style={{
        padding: "12px 14px",
        borderRadius: 10,
        background: "rgba(120,160,255,0.08)",
        border: "1px solid rgba(120,160,255,0.25)",
        fontSize: 14,
      }}
    >
      {staerkster ? (
        <span>
          📈 Stärkstes Wachstum: <strong>{staerkster.name}</strong> (+{staerkster.veraenderung} ggü. Vormonat)
        </span>
      ) : (
        <span style={{ opacity: 0.7 }}>Keine Veränderung gegenüber dem Vormonat.</span>
      )}
    </div>
  );
}
