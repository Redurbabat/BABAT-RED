/* ============================================================
 * 🦁 RED Code — Developer-KI (über den Choke-Point `kiChat`)
 *
 * Schickt Datei + Auftrag an das konfigurierte Modell (Claude/Ollama/OpenAI)
 * und liefert Erklärung bzw. den kompletten neuen Datei-Inhalt zurück (aus
 * dem Codeblock extrahiert). Der Nutzer entscheidet, ob er das Ergebnis
 * anwendet — angewendet wird nur über die sichere Schreib-Kette (Snapshot).
 * Ops-Trace greift automatisch (kiChat ist protokolliert).
 * ============================================================ */
import type { DB } from "../../../../database/schema";
import { kiChat } from "../../../ai/agenten/services/OllamaService";

export type KiAktion = "erklaeren" | "verbessern" | "refaktor" | "doku" | "tests";

export interface KiErgebnis {
  aktion: KiAktion;
  text: string;
  neuerCode: string | null;
}

export const AKTIONEN: { id: KiAktion; label: string; icon: string; erzeugtCode: boolean }[] = [
  { id: "erklaeren", label: "Erklären", icon: "💡", erzeugtCode: false },
  { id: "verbessern", label: "Verbessern", icon: "✨", erzeugtCode: true },
  { id: "refaktor", label: "Refaktorieren", icon: "🧱", erzeugtCode: true },
  { id: "doku", label: "Kommentieren", icon: "📝", erzeugtCode: true },
  { id: "tests", label: "Tests entwerfen", icon: "🧪", erzeugtCode: true },
];

/** GRÖSSTEN Codeblock aus einer Antwort ziehen (```lang … ```).
 * Nicht den ersten: die Prompts verlangen „Stichpunkte, DANN die komplette Datei" —
 * enthält ein Stichpunkt ein kleines Inline-Beispiel, wäre der erste Block das
 * Beispiel und die eigentliche Datei würde still verworfen. Der größte Block ist
 * praktisch immer die komplette Datei. */
export function extrahiereCode(antwort: string): string | null {
  const bloecke = [...antwort.matchAll(/```[a-zA-Z0-9_+-]*\n([\s\S]*?)```/g)].map((m) => m[1]);
  if (!bloecke.length) return null;
  const groesster = bloecke.reduce((a, b) => (b.length > a.length ? b : a));
  return groesster.replace(/\n+$/, "\n");
}

const ANWEISUNG: Record<KiAktion, (pfad: string) => string> = {
  erklaeren: () =>
    "Erkläre knapp und strukturiert, was dieser Code tut, welche Rolle die Datei im Projekt spielt und wo mögliche Schwächen/Risiken liegen. Antworte auf Deutsch in Markdown. Es ist KEIN Code nötig.",
  verbessern: (p) =>
    `Verbessere den Code (Lesbarkeit, mögliche Bugs, Idiomatik) OHNE das Verhalten zu ändern. Gib ZUERST 2–4 Stichpunkte, was du geändert hast, DANN die KOMPLETTE neue Datei „${p}" in EINEM einzigen Codeblock (\`\`\`), ohne Auslassungen.`,
  refaktor: (p) =>
    `Refaktoriere den Code sauber (Struktur, Benennung, kleine Funktionen), Verhalten unverändert. Gib kurze Stichpunkte, DANN die KOMPLETTE neue Datei „${p}" in EINEM Codeblock, ohne Auslassungen.`,
  doku: (p) =>
    `Ergänze hilfreiche Kommentare/Docstrings, OHNE die Logik zu ändern. Gib die KOMPLETTE kommentierte Datei „${p}" in EINEM einzigen Codeblock, ohne Auslassungen.`,
  tests: () =>
    "Entwirf sinnvolle Unit-Tests für diesen Code. Gib eine kurze Erklärung, DANN eine komplette Testdatei in EINEM Codeblock (Framework passend zur Sprache).",
};

/* Grober Kontext-Schutz: ~4 Zeichen/Token ⇒ 240k Zeichen ≈ 60k Tokens — mehr sprengt
 * bei den meisten Modellen das Fenster, und eine ABGESCHNITTENE Datei zu „verbessern"
 * würde eine kaputte, unvollständige Datei zurückliefern. Lieber ehrlich ablehnen. */
const MAX_CODE_ZEICHEN = 240_000;

export async function entwicklerAktion(
  db: DB,
  aktion: KiAktion,
  pfad: string,
  code: string,
  onToken?: (bisher: string) => void,
): Promise<KiErgebnis> {
  if (code.length > MAX_CODE_ZEICHEN) {
    throw new Error(`Datei zu groß für die Developer-KI (${Math.round(code.length / 1000)}k Zeichen, Limit ${MAX_CODE_ZEICHEN / 1000}k) — bitte Datei splitten (REGEL 10: jede Datei eine Aufgabe).`);
  }
  const system =
    "Du bist RED Code, ein erfahrener Software-Entwickler und Mitentwickler in BABAT RED. Antworte praezise auf Deutsch. Wenn du Code lieferst, IMMER die KOMPLETTE Datei in EINEM Codeblock, niemals mit Auslassungen (kein ...).";
  const user = `${ANWEISUNG[aktion](pfad)}\n\nDatei: ${pfad}\n\n\`\`\`\n${code}\n\`\`\``;
  const antwort = await kiChat(db, [
    { role: "system", content: system },
    { role: "user", content: user },
  ], onToken);
  // Enthält die QUELLDATEI selbst ```-Zäune (Markdown, Template-Strings), ist die
  // Codeblock-Extraktion aus der KI-Antwort mehrdeutig: das erste innere ``` schließt
  // den Block vorzeitig → eine ABGESCHNITTENE Datei würde still übernommen. In diesem
  // Fall NICHT automatisch übernehmen (neuerCode=null), sondern den Nutzer manuell
  // übernehmen lassen (destruktiv-sicher, kein stiller Datenverlust).
  const enthaeltZaun = code.includes("```");
  if (aktion !== "erklaeren" && enthaeltZaun) {
    return {
      aktion,
      text: antwort + "\n\n> ⚠️ Diese Datei enthält Code-Zäune (```), daher wird die neue Fassung NICHT automatisch übernommen (die Extraktion wäre mehrdeutig). Bitte den gewünschten Codeblock oben manuell übernehmen.",
      neuerCode: null,
    };
  }
  const neuerCode = aktion === "erklaeren" ? null : extrahiereCode(antwort);
  return { aktion, text: antwort, neuerCode };
}

/** Vorschlag für einen Testdatei-Pfad zu einer Quelldatei. */
export function testPfadVorschlag(pfad: string): string {
  const punkt = pfad.lastIndexOf(".");
  if (punkt < 0) return pfad + ".test";
  return pfad.slice(0, punkt) + ".test" + pfad.slice(punkt);
}
