import { useEffect, useState } from "react";

/* ============================================================
 * 🔌 Topbar-Slots
 *
 * Schnellerfassung und Benachrichtigungen sind global montiert,
 * gehören auf dem Desktop aber in die Topbar und nicht als
 * zusätzliche schwebende Knöpfe über den Inhalt.
 *
 * Die Shell stellt benannte Slots bereit; die Komponenten hängen
 * ihren Auslöser per Portal hinein und behalten ihren Zustand.
 * Auf Mobile ist die Topbar ausgeblendet — dort bleibt der
 * bisherige schwebende Auslöser sichtbar (2031-Mobile-Standard).
 * ============================================================ */

export const TOPBAR_SLOT_CAPTURE = "red-topbar-slot-capture";
export const TOPBAR_SLOT_NOTIFICATIONS = "red-topbar-slot-notifications";
/** Mobile Entsprechung: Hinweise sitzen in der Brand-Zeile, nicht über ihr. */
export const BRAND_SLOT_NOTIFICATIONS = "red-brand-slot-notifications";

/** Liefert das Slot-Element, sobald die Shell es gerendert hat. */
export function useTopbarSlot(id: string): HTMLElement | null {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setSlot(document.getElementById(id));
  }, [id]);
  return slot;
}
