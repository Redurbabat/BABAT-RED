/* ============================================================
 * 🔊 RED Voice Stufe 1 — Sprachausgabe über die Web Speech API.
 * Kostenlos, lokal im Browser (kein Server, kein Key). RED liest
 * Texte (z. B. das Briefing) auf Deutsch vor.
 * ============================================================ */

export function sprachAusgabeVerfuegbar(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/** Beste deutsche Stimme finden (sonst System-Standard). */
function deutscheStimme(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang.toLowerCase().startsWith("de")) || undefined;
}

/** Text für die Sprachausgabe säubern: Emojis/Symbole raus, Satzzeichen bleiben. */
export function fuerSprache(text: string): string {
  return text
    .replace(/[^\p{L}\p{N}\s.,;:!?%+\-/()€$']/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function sprich(text: string, opts?: { onEnde?: () => void; rate?: number }) {
  if (!sprachAusgabeVerfuegbar()) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(fuerSprache(text));
  u.lang = "de-DE";
  u.rate = opts?.rate ?? 1;
  u.pitch = 1;
  const v = deutscheStimme();
  if (v) u.voice = v;
  u.onend = () => opts?.onEnde?.();
  u.onerror = () => opts?.onEnde?.();
  window.speechSynthesis.speak(u);
}

export function stoppSprechen() {
  if (sprachAusgabeVerfuegbar()) window.speechSynthesis.cancel();
}
