/* ============================================================
 * 🕘 RED Settings — Änderungs-Verlauf (Team Control #9/#11).
 * Hält die letzten Einstellungs-Änderungen (was, wann) rein lokal
 * in localStorage — NICHT in der DB (soll das Backup nicht aufblähen).
 * Bewusst grobkörnig: Profile, Presets, Reset, Import, Schnell-Kacheln.
 * ============================================================ */

const KEY = "redOs.settingsLog";
const CAP = 30;

export interface SettingsLogEintrag { zeit: string; text: string }

export function leseSettingsLog(): SettingsLogEintrag[] {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}

/** Eine Änderung vorne einreihen (Kappe 30). */
export function protokolliere(text: string) {
  try {
    const liste = [{ zeit: new Date().toISOString(), text }, ...leseSettingsLog()].slice(0, CAP);
    localStorage.setItem(KEY, JSON.stringify(liste));
  } catch { /* Speicher voll → Verlauf ist verzichtbar */ }
}

export function leereSettingsLog() {
  try { localStorage.removeItem(KEY); } catch { /* egal */ }
}
