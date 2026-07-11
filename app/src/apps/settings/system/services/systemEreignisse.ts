/* ============================================================
 * 🗒 System-Meldungen-Verlauf (Team Control #73). Ein leichter
 * Ereignis-Log für nennenswerte System-Aktionen (Systemcheck,
 * Auto-Reparatur, Cache geleert, unerwartetes Ende). Rein lokal,
 * getrennt vom JS-Fehler-Log und der Check-Historie.
 * ============================================================ */

const KEY = "redOs.systemEreignisse";
const CAP = 30;

export interface SystemEreignis { zeit: string; text: string }

export function leseEreignisse(): SystemEreignis[] {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}

/** Ereignis vorne einreihen (Kappe 30). Doppelte direkt aufeinanderfolgende
 * Texte innerhalb 2 s werden zusammengefasst (kein Spam bei Doppelklick). */
export function logEreignis(text: string) {
  try {
    const liste = leseEreignisse();
    const jetzt = Date.now();
    if (liste[0] && liste[0].text === text && jetzt - Date.parse(liste[0].zeit) < 2000) return;
    liste.unshift({ zeit: new Date().toISOString(), text });
    localStorage.setItem(KEY, JSON.stringify(liste.slice(0, CAP)));
  } catch { /* egal */ }
}

export function leereEreignisse() {
  try { localStorage.removeItem(KEY); } catch { /* egal */ }
}
