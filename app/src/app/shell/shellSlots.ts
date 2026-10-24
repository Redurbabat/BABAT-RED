import { useEffect, useState } from "react";
import type { QuickCaptureActionId } from "../../kernel/capture/quickCapturePreferences";

/* ============================================================
 * 🔌 Topbar-Slots
 *
 * Schnellerfassung und Benachrichtigungen sind global montiert,
 * gehören auf dem Desktop aber in die Topbar und nicht als
 * zusätzliche schwebende Knöpfe über den Inhalt.
 *
 * Die Shell stellt benannte Slots bereit; die Komponenten hängen
 * ihren Auslöser per Portal hinein und behalten ihren Zustand.
 * Auf Mobile gibt es keinen schwebenden Plus-Auslöser mehr.
 * Stattdessen führt der permanente Dock-Reiter „Mehr“ zur Aktion „Erfassen“.
 * Die EVENT-API der Schnellerfassung bleibt für Suche und JARVIS erhalten.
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

/* ============================================================
 * ⚡ Schnellerfassung von überall öffnen
 *
 * Die Command Palette soll echte Einträge anlegen können, ohne die
 * Erfassungslogik zu duplizieren. Sie sendet deshalb nur ein Signal;
 * das bestehende Bottom Sheet übernimmt Formular, Validierung und
 * Speicherung.
 * ============================================================ */

export const QUICK_CAPTURE_EVENT = "red-quick-capture-open";

/** Öffnet die Schnellerfassung, optional direkt mit einer Aktion. */
export function openQuickCapture(action?: QuickCaptureActionId): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<QuickCaptureActionId | undefined>(QUICK_CAPTURE_EVENT, { detail: action }));
}

/* ============================================================
 * ◉ JARVIS von überall öffnen
 *
 * Gleiches Muster wie die Schnellerfassung: wer JARVIS braucht,
 * sendet ein Signal — die Shell hält den Zustand. So kann auch die
 * Startseite eine Eingabezeile anbieten, ohne das Panel zu kennen.
 * ============================================================ */

export const JARVIS_EVENT = "red-jarvis-open";

/** Öffnet JARVIS, optional mit vorbelegtem Text. */
export function openJarvis(text?: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<string | undefined>(JARVIS_EVENT, { detail: text }));
}
