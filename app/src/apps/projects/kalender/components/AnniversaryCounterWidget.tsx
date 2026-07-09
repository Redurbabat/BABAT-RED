import type { KalenderEvent } from "../../../../database/schema";
import {
  berechneJahreSeit,
  istJubiläumsfaehig,
} from "../services/AnniversaryCounterService";

interface AnniversaryCounterWidgetProps {
  event: KalenderEvent;
  zielJahr: number;
}

/**
 * RED Kalender — zeigt bei jährlich wiederkehrenden Terminen an, das wievielte
 * Jubiläum seit dem ursprünglichen Datum ansteht. Rendert nichts, wenn der
 * Termin nicht jubiläumsfähig ist oder das Jubiläum noch nicht erreicht wurde.
 */
export function AnniversaryCounterWidget({
  event,
  zielJahr,
}: AnniversaryCounterWidgetProps) {
  if (!istJubiläumsfaehig(event)) return null;

  const jahre = berechneJahreSeit(event.date, zielJahr);
  if (jahre <= 0) return null;

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 10px",
        borderRadius: 999,
        background: "rgba(120, 90, 200, 0.12)",
        color: "inherit",
        fontSize: 13,
        fontWeight: 500,
      }}
    >
      🎉 {event.title}: {jahre}. Jubiläum
    </div>
  );
}
