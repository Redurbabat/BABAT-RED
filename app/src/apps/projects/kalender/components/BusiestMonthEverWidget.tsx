import type { BusiesterMonatRekord } from "../services/BusiestMonthEverService";

/**
 * Zeigt den historisch belebtesten Monat-des-Jahres (über alle Jahre
 * zusammengezählt) an. Rendert nichts, wenn kein Rekord vorliegt (z. B.
 * keine Termine).
 */
export function BusiestMonthEverWidget({
  rekord,
}: {
  rekord: BusiesterMonatRekord | null;
}) {
  if (!rekord) return null;

  return (
    <div
      style={{
        padding: "12px 16px",
        borderRadius: 10,
        background: "rgba(99,102,241,0.08)",
        border: "1px solid rgba(99,102,241,0.25)",
        fontSize: 14,
        lineHeight: 1.5,
        color: "inherit",
      }}
    >
      📊 Belebtester Monat (historisch): <strong>{rekord.monatsName}</strong>{" "}
      mit durchschnittlich <strong>{rekord.anzahl}</strong> Terminen insgesamt
    </div>
  );
}
