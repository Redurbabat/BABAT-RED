// RED Kalender — Erledigt/Verpasst-Status für vergangene Termine (rein additiv).
// ⚠️ Integrator: `status?: "erledigt" | "verpasst"` an KalenderEvent (schema.ts) ergänzen.
// Diese Datei nimmt/liefert den Status bewusst als expliziten Parameter statt
// `(event as any).status` anzunehmen — Muster laut Vorgabe für dieses Batch.

export type EventStatus = "erledigt" | "verpasst" | undefined;

export function statusLabel(status: EventStatus): string {
  if (status === "erledigt") return "✅ Erledigt";
  if (status === "verpasst") return "❌ Verpasst";
  return "";
}

/**
 * Ein Termin gilt als "überfällig zur Rückschau", wenn sein Datum in der
 * Vergangenheit liegt (< heute) und noch niemand einen Status gesetzt hat.
 */
export function istUeberfaellig(
  event: { date: string; status: EventStatus },
  heute: string
): boolean {
  return event.date < heute && event.status === undefined;
}
