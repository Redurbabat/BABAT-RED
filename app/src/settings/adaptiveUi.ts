/* ============================================================
 * 🌗 Adaptive UI (Blueprint UI-007) — die Oberfläche folgt dezent
 * der Tageszeit: data-tageszeit="morgen|tag|abend|nacht" am <html>,
 * CSS tönt nur Akzent-Variablen (wow.css). OPT-IN (Standard AUS),
 * Geräte-Einstellung im localStorage — Muster redLook.
 * ============================================================ */

const KEY = "redOs.adaptiveUi";
let timer: ReturnType<typeof setInterval> | null = null;

export function adaptiveUiAn(): boolean {
  try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
}

export function setzeAdaptiveUi(an: boolean) {
  try { localStorage.setItem(KEY, an ? "1" : "0"); } catch { /* egal */ }
  if (an) starteAdaptiveUi();
  else stoppeAdaptiveUi();
}

export function tageszeit(stunde = new Date().getHours()): "morgen" | "tag" | "abend" | "nacht" {
  if (stunde >= 5 && stunde < 10) return "morgen";
  if (stunde >= 10 && stunde < 17) return "tag";
  if (stunde >= 17 && stunde < 22) return "abend";
  return "nacht";
}

function anwenden() {
  document.documentElement.dataset.tageszeit = tageszeit();
}

/** Boot-Hook (main.tsx): wendet an + aktualisiert stündlich. Idempotent. */
export function starteAdaptiveUi() {
  if (!adaptiveUiAn()) return;
  anwenden();
  if (!timer) timer = setInterval(anwenden, 60 * 60 * 1000);
}

export function stoppeAdaptiveUi() {
  delete document.documentElement.dataset.tageszeit;
  if (timer) { clearInterval(timer); timer = null; }
}
