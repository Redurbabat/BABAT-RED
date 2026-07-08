/* ============================================================
 * 🪟 Model-Context-Registry (Odysseus-Idee #2, clean-room TS).
 * Bekannte Kontextfenster je Modell(-familie). Keine Bibliothek,
 * nur eine gepflegte Tabelle mit Muster-Match + sicherem Fallback.
 * So bekommt ein kleines lokales Modell weniger, ein 200k-Cloud-
 * Modell mehr Kontext — immer mit Reserve.
 * ============================================================ */

export interface ModelFenster {
  /** Gesamtes Kontextfenster in Tokens. */
  fenster: number;
  /** Reserve für die Antwort (Output), in Tokens. */
  antwortReserve: number;
  /** Grob: läuft das typischerweise lokal? (weniger Kontext spendieren) */
  lokal: boolean;
}

/** Muster (kleingeschrieben, Teilstring) → Fenster. Erste Übereinstimmung gewinnt. */
const MUSTER: { match: string; fenster: ModelFenster }[] = [
  // Cloud, groß
  { match: "claude", fenster: { fenster: 200_000, antwortReserve: 8_000, lokal: false } },
  { match: "gpt-4o", fenster: { fenster: 128_000, antwortReserve: 8_000, lokal: false } },
  { match: "gpt-4", fenster: { fenster: 128_000, antwortReserve: 8_000, lokal: false } },
  { match: "o1", fenster: { fenster: 128_000, antwortReserve: 8_000, lokal: false } },
  { match: "gemini", fenster: { fenster: 1_000_000, antwortReserve: 8_000, lokal: false } },
  { match: "deepseek", fenster: { fenster: 64_000, antwortReserve: 4_000, lokal: false } },
  { match: "llama-3.3", fenster: { fenster: 128_000, antwortReserve: 4_000, lokal: false } },
  { match: "llama-3.1", fenster: { fenster: 128_000, antwortReserve: 4_000, lokal: false } },
  { match: "mixtral", fenster: { fenster: 32_000, antwortReserve: 4_000, lokal: false } },
  { match: "route-llm", fenster: { fenster: 128_000, antwortReserve: 8_000, lokal: false } },
  // Lokal (Ollama) — kleiner, konservativ
  { match: "qwen3", fenster: { fenster: 32_000, antwortReserve: 2_000, lokal: true } },
  { match: "qwen2", fenster: { fenster: 32_000, antwortReserve: 2_000, lokal: true } },
  { match: "qwen", fenster: { fenster: 32_000, antwortReserve: 2_000, lokal: true } },
  { match: "llama3.2", fenster: { fenster: 8_000, antwortReserve: 1_500, lokal: true } },
  { match: "llama3", fenster: { fenster: 8_000, antwortReserve: 1_500, lokal: true } },
  { match: "gemma", fenster: { fenster: 8_000, antwortReserve: 1_500, lokal: true } },
  { match: "phi", fenster: { fenster: 16_000, antwortReserve: 1_500, lokal: true } },
  { match: "mistral", fenster: { fenster: 32_000, antwortReserve: 2_000, lokal: true } },
];

/** Konservativer Fallback für unbekannte Modelle. */
export const FALLBACK_FENSTER: ModelFenster = { fenster: 8_000, antwortReserve: 1_500, lokal: true };

/** Fenster für einen Modellnamen (kleingeschriebener Teilstring-Match). */
export function fensterFuerModell(model: string): ModelFenster {
  const m = (model || "").toLowerCase();
  for (const eintrag of MUSTER) {
    if (m.includes(eintrag.match)) return eintrag.fenster;
  }
  return FALLBACK_FENSTER;
}
