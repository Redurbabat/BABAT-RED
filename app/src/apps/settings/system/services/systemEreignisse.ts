const KEY = "redOs.systemEreignisse";
export const SYSTEM_EREIGNIS_EVENT = "red-system-ereignis";
const TEXTE = ["Systemcheck abgeschlossen", "Cache geleert", "Einstellungen importiert", "Möglicherweise unerwartetes Sitzungsende", "Integritätsprüfung geöffnet"] as const;
export type SystemEreignisText = typeof TEXTE[number];
export interface SystemEreignis { zeit: string; text: SystemEreignisText }

/** Fixed, non-personal local messages only. Never collect titles or error payloads. */
export function leseEreignisse(): SystemEreignis[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(data)) return [];
    return data.filter((x): x is SystemEreignis => x && TEXTE.includes(x.text)
      && typeof x.zeit === "string" && Number.isFinite(Date.parse(x.zeit))).slice(0, 30);
  } catch { return []; }
}
export function logEreignis(text: SystemEreignisText): void {
  if (!TEXTE.includes(text)) return;
  try {
    const liste = leseEreignisse();
    const abstand = Date.now() - Date.parse(liste[0]?.zeit ?? "");
    if (liste[0]?.text === text && abstand >= 0 && abstand < 2000) return;
    localStorage.setItem(KEY, JSON.stringify([{ zeit: new Date().toISOString(), text }, ...liste].slice(0, 30)));
    window.dispatchEvent(new Event(SYSTEM_EREIGNIS_EVENT));
  } catch { /* Optional diagnostics must never block a product operation. */ }
}
export function leereEreignisse(): void {
  try { localStorage.removeItem(KEY); window.dispatchEvent(new Event(SYSTEM_EREIGNIS_EVENT)); } catch { /* optional */ }
}
