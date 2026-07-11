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

/* LX-078: Stimme + Tempo wählbar (geräte-lokal, nie DB/Backup). */
const TTS_KEY = "redOs.ttsConfig";
export function leseTtsConfig(): { stimme?: string; rate: number } {
  try { return { rate: 1, ...(JSON.parse(localStorage.getItem(TTS_KEY) ?? "{}") as object) }; } catch { return { rate: 1 }; }
}
export function setzeTtsConfig(patch: Partial<{ stimme?: string; rate: number }>) {
  try { localStorage.setItem(TTS_KEY, JSON.stringify({ ...leseTtsConfig(), ...patch })); }
  catch (e) {
    // Meist QuotaExceeded — Einstellung geht dann beim Reload verloren; wenigstens diagnostizierbar machen.
    console.warn("[RED Voice] TTS-Einstellung konnte nicht gespeichert werden:", e instanceof Error ? e.message : e);
  }
}
export function verfuegbareStimmen(): SpeechSynthesisVoice[] {
  return sprachAusgabeVerfuegbar() ? window.speechSynthesis.getVoices() : [];
}

/** Browser-Eigenheit: getVoices() ist beim ersten Aufruf oft noch LEER, die Stimmen
 * kommen asynchron per `voiceschanged` nach. UI-Komponenten (StimmenWahl) rufen das
 * hier auf und bekommen die Liste nachgereicht, statt dauerhaft leer anzuzeigen.
 * Rückgabe: Abmelde-Funktion. */
export function beiStimmenBereit(cb: (stimmen: SpeechSynthesisVoice[]) => void): () => void {
  if (!sprachAusgabeVerfuegbar()) return () => {};
  const sofort = window.speechSynthesis.getVoices();
  if (sofort.length) { cb(sofort); return () => {}; }
  const handler = () => cb(window.speechSynthesis.getVoices());
  window.speechSynthesis.addEventListener("voiceschanged", handler);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", handler);
}

/** `unterbrechen: false` reiht die Ausgabe hinter laufende ein, statt sie abzuschneiden —
 * Standard bleibt unterbrechen (bisheriges Verhalten aller Aufrufer). */
export function sprich(text: string, opts?: { onEnde?: () => void; rate?: number; unterbrechen?: boolean }) {
  if (!sprachAusgabeVerfuegbar()) return;
  if (opts?.unterbrechen !== false) window.speechSynthesis.cancel();
  const cfg = leseTtsConfig();
  const u = new SpeechSynthesisUtterance(fuerSprache(text));
  u.lang = "de-DE";
  u.rate = opts?.rate ?? cfg.rate ?? 1;
  u.pitch = 1;
  const v = (cfg.stimme && verfuegbareStimmen().find((x) => x.name === cfg.stimme)) || deutscheStimme();
  if (v) u.voice = v;
  u.onend = () => opts?.onEnde?.();
  u.onerror = () => opts?.onEnde?.();
  window.speechSynthesis.speak(u);
}

export function stoppSprechen() {
  if (sprachAusgabeVerfuegbar()) window.speechSynthesis.cancel();
}

/* ===== Stufe 2: Sprach-EINGABE (Spracherkennung) ===== */

interface RedRecognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  start(): void;
  stop(): void;
}

function recognitionCtor(): (new () => RedRecognition) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => RedRecognition; webkitSpeechRecognition?: new () => RedRecognition };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function spracheingabeVerfuegbar(): boolean {
  return !!recognitionCtor();
}

/** Startet die Spracherkennung (Deutsch). Liefert einen Stopp-Handle.
 * onText bekommt live den erkannten Text (Zwischen- und Endergebnisse),
 * onEnde feuert, wenn die Aufnahme endet. */
export function starteHoeren(onText: (text: string) => void, onEnde?: () => void): { stopp: () => void } | null {
  const Ctor = recognitionCtor();
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = "de-DE";
  rec.interimResults = true;
  rec.continuous = false;
  rec.onresult = (e) => {
    let text = "";
    for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript;
    onText(text.trim());
  };
  rec.onend = () => onEnde?.();
  rec.onerror = () => onEnde?.();
  rec.start();
  return { stopp: () => rec.stop() };
}
