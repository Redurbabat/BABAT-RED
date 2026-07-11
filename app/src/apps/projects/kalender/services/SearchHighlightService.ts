// RED Kalender: zerlegt einen Text anhand eines Suchbegriffs in Segmente,
// damit die Trefferstellen in Suchergebnis-Listen hervorgehoben werden können.

export interface TextSegment {
  text: string;
  hervorgehoben: boolean;
}

function escapeRegExp(wert: string): string {
  return wert.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Zerlegt `text` in Segmente, wobei alle (case-insensitiven) Vorkommen von
 * `suchbegriff` als `hervorgehoben: true` markiert werden.
 * Ist `suchbegriff` leer, wird der ganze Text als ein nicht hervorgehobenes
 * Segment zurückgegeben.
 */
export function zerlegeMitHervorhebung(
  text: string,
  suchbegriff: string
): TextSegment[] {
  if (!text) {
    return [];
  }

  const begriff = suchbegriff.trim();
  if (!begriff) {
    return [{ text, hervorgehoben: false }];
  }

  const muster = new RegExp(`(${escapeRegExp(begriff)})`, "gi");
  const teile = text.split(muster);

  const segmente: TextSegment[] = [];
  for (const teil of teile) {
    if (teil === "") continue;
    segmente.push({
      text: teil,
      hervorgehoben: teil.toLowerCase() === begriff.toLowerCase(),
    });
  }

  return segmente;
}
