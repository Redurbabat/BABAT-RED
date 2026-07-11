/* 🎧 RED Lexis Audio-Training — Hörverstehen & Diktat über die Browser-
 * native SpeechSynthesis-API (window.speechSynthesis). BEWUSST OHNE externe
 * Audiodateien/Podcasts: die App liefert und hostet keine Medieninhalte
 * (local-first, kein Server) — echte Podcasts/Hörbücher blieben nur mit
 * einer neuen Inhaltsquelle ehrlich baubar (dokumentiert als Ausbaustufe,
 * nicht vorgetäuscht). TTS-Stimmen hängen vom Betriebssystem/Browser ab;
 * für Kurmancî ist i. d. R. KEINE Stimme installiert — das UI sagt das offen. */

const SPRACH_CODE: Record<string, string> = {
  de: "de-DE",
  kurmanci: "ku",
  en: "en-US",
};

/** BCP-47-Sprachcode für ein lang-Attribut (A11y: Screenreader/TTS sprechen
 * fremdsprachige Wörter dann korrekt aus statt mit der Seitensprache Deutsch).
 * Nutzt dieselbe Quelle wie die TTS-Ausgabe — keine zweite Zuordnung. */
export function langCode(sprache: string): string {
  return SPRACH_CODE[sprache] ?? sprache;
}

export function ttsVerfuegbar(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

let stimmenCache: SpeechSynthesisVoice[] = [];
let stimmenGeladen = false;

/** Lädt die Stimmenliste (manche Browser liefern sie erst async über
 * `onvoiceschanged`) — gecacht für die Session. */
export function ladeStimmen(): Promise<SpeechSynthesisVoice[]> {
  if (!ttsVerfuegbar()) return Promise.resolve([]);
  const vorhandene = window.speechSynthesis.getVoices();
  if (vorhandene.length) { stimmenCache = vorhandene; stimmenGeladen = true; return Promise.resolve(vorhandene); }
  if (stimmenGeladen) return Promise.resolve(stimmenCache);
  return new Promise((resolve) => {
    const timeout = window.setTimeout(() => { stimmenGeladen = true; resolve(stimmenCache); }, 800);
    window.speechSynthesis.onvoiceschanged = () => {
      window.clearTimeout(timeout);
      stimmenCache = window.speechSynthesis.getVoices();
      stimmenGeladen = true;
      resolve(stimmenCache);
    };
  });
}

/** Gibt es (mind. eine) installierte Stimme für die Lexis-Sprache? */
export function hatStimme(sprache: string, stimmen: SpeechSynthesisVoice[]): boolean {
  const code = SPRACH_CODE[sprache] ?? sprache;
  return stimmen.some((v) => v.lang.toLowerCase().startsWith(code.toLowerCase().slice(0, 2)));
}

/** Spricht einen Text laut vor. `tempo`: 0.6 (langsam) – 1.1 (normal). */
export function sprich(text: string, sprache: string, tempo = 1): void {
  if (!ttsVerfuegbar() || !text.trim()) return;
  window.speechSynthesis.cancel(); // vorherige Ansage abbrechen (keine Überlappung)
  const u = new SpeechSynthesisUtterance(text);
  u.lang = SPRACH_CODE[sprache] ?? sprache;
  u.rate = Math.max(0.5, Math.min(1.3, tempo));
  window.speechSynthesis.speak(u);
}

export function stummSchalten(): void {
  if (ttsVerfuegbar()) window.speechSynthesis.cancel();
}

/** 📖 Absatzweise vorlesen (500er #133): EIN cancel, danach Warteschlange —
 * sprich() würde mit seinem cancel jede Folge-Ansage abbrechen. */
export function sprichAbsaetze(absaetze: string[], sprache: string, onEnde?: () => void): void {
  if (!ttsVerfuegbar() || !absaetze.length) { onEnde?.(); return; }
  window.speechSynthesis.cancel();
  absaetze.forEach((a, i) => {
    const u = new SpeechSynthesisUtterance(a);
    u.lang = SPRACH_CODE[sprache] ?? sprache;
    if (i === absaetze.length - 1 && onEnde) u.onend = onEnde;
    window.speechSynthesis.speak(u);
  });
}
