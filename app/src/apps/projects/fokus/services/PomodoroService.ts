import { iso } from "../../../../utils/date";

/* 🍅 500er #348: Pomodoro-Tageszähler — EINE kleine Quelle für
 * „wie viele Fokus-Sessions heute". Geräte-lokal (localStorage),
 * geschrieben vom Pomodoro-Timer (RedFocusApp), gelesen von RED Fokus. */

const KEY = "redOs.pomodoroHeute";

function lese(): { datum: string; n: number } {
  try {
    const roh = JSON.parse(localStorage.getItem(KEY) || "null");
    if (roh && roh.datum === iso(new Date()) && typeof roh.n === "number") return roh;
  } catch { /* frisch starten */ }
  return { datum: iso(new Date()), n: 0 };
}

/** Nach einer abgeschlossenen Fokus-Session aufrufen. */
export function zaehlePomodoro(): number {
  const s = lese();
  s.n += 1;
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* verzichtbar */ }
  return s.n;
}

/** Wie viele Pomodoros heute? (0, wenn keiner) */
export function pomodorosHeute(): number {
  return lese().n;
}
