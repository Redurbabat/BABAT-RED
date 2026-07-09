// Deterministische Keyword-zu-Farbe-Heuristik für neue Kategorien (KEINE KI).

const KEYWORD_FARBEN: Array<{ keywords: string[]; farbe: string }> = [
  { keywords: ["gesund", "arzt", "health"], farbe: "#22c55e" },
  { keywords: ["arbeit", "job", "beruf", "work"], farbe: "#3b82f6" },
  { keywords: ["sport", "fitness"], farbe: "#f97316" },
  { keywords: ["familie", "kinder"], farbe: "#ec4899" },
  { keywords: ["reise", "urlaub", "travel"], farbe: "#06b6d4" },
  { keywords: ["geld", "finanz", "budget"], farbe: "#eab308" },
  { keywords: ["lernen", "schule", "studium"], farbe: "#8b5cf6" },
];

const STANDARD_FARBE = "#94a3b8";

/** Schlägt deterministisch eine Farbe für einen neuen Kategorienamen vor. */
export function suggestColorForCategoryName(name: string): string {
  const normalisiert = (name ?? "").toLowerCase();

  for (const eintrag of KEYWORD_FARBEN) {
    if (eintrag.keywords.some((kw) => normalisiert.includes(kw))) {
      return eintrag.farbe;
    }
  }

  return STANDARD_FARBE;
}
