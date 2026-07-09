import type { BusiesterTagRekord } from "../services/BusiestDayEverService";

/**
 * Formatiert ein ISO-Datum (YYYY-MM-DD) als deutsches Datum (DD.MM.YYYY)
 * durch simples Splitten/Umkehren — keine Datumsbibliothek nötig.
 */
function formatiereDeutschesDatum(datum: string): string {
  const teile = datum.split("-");
  if (teile.length !== 3) return datum;
  return teile.reverse().join(".");
}

/**
 * Zeigt den belebtesten Kalendertag aller Zeiten an. Rendert nichts, wenn
 * kein Rekord vorliegt (z. B. keine Termine vorhanden).
 */
export function BusiestDayEverWidget({
  rekord,
}: {
  rekord: BusiesterTagRekord | null;
}) {
  if (!rekord) return null;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "10px 14px",
        borderRadius: 10,
        background: "rgba(250, 204, 21, 0.08)",
        border: "1px solid rgba(250, 204, 21, 0.35)",
        color: "inherit",
        fontSize: 14,
        lineHeight: 1.4,
      }}
    >
      <span aria-hidden="true">🏆</span>
      <span>
        Belebtester Tag aller Zeiten:{" "}
        <strong>{formatiereDeutschesDatum(rekord.datum)}</strong> mit{" "}
        <strong>{rekord.anzahl}</strong> Terminen
      </span>
    </div>
  );
}
