import type { TabId } from "../app/redOsSpaces";
import { t, setzeSprache } from "./i18n";

/* ============================================================
 * 🗣 Immersion (Blueprint LEX-011) — die Oberfläche folgt der
 * Zielsprache (Kurmancî). Stufen: 0 = aus · 1 = Learning-Nav ·
 * 2 = + Domänen-Namen · 3 = VOLLE Navigation (delegiert an den
 * i18n-Kern settings/i18n.ts, ARCH-015). Modul-Inhalte ziehen
 * schrittweise in dasselbe Wörterbuch ein. Geräte-Einstellung,
 * Muster redLook; feuert "red-immersion" fürs Live-Update.
 * ============================================================ */

const KEY = "redOs.immersion";

export const IMMERSION_STUFEN = [
  { id: 0, label: "Aus" },
  { id: 1, label: "Learning-Navigation" },
  { id: 2, label: "+ Bereichs-Namen" },
  { id: 3, label: "Volle Navigation (Kurmancî)" },
] as const;

/** Kuratierte Kurmancî-Labels (Hawar-Alphabet) für Learning-Tabs. */
const TAB_KU: Partial<Record<TabId, string>> = {
  learning: "Fêrbûn",
  lernen: "Fêrbûn",
  flashcards: "Kartên bîrê",
  challenges: "Pêşbazî",
  lexisstats: "Amar",
  lexisgraph: "Tora fêrbûnê",
  wordgalaxy: "Galaksiya peyvan",
  reader: "Xwendin",
  lexis: "Lexis",
  recall: "Bibîranîn",
  exam: "Ezmûn",
  path: "Rê",
  wissen: "Zanîn",
};

/** Domänen-Namen (Stufe 2). */
const DOMAIN_KU: Record<string, string> = {
  home: "Mal", learning: "Fêrbûn", brain: "Mejî", finance: "Pere",
  health: "Tenduristî", projects: "Proje", documents: "Belge",
  universe: "Gerdûn", ai: "Hişê çêkirî", tools: "Amûr", settings: "Mîheng",
};

export function immersionStufe(): number {
  try {
    const n = Number(localStorage.getItem(KEY) ?? "0");
    return n >= 0 && n <= 3 ? n : 0;
  } catch {
    return 0;
  }
}

export function setzeImmersionStufe(stufe: number) {
  try { localStorage.setItem(KEY, String(stufe)); } catch { /* egal */ }
  setzeSprache(stufe >= 3 ? "ku" : "de"); // i18n-Kern folgt der Immersion (feuert red-i18n)
  window.dispatchEvent(new Event("red-immersion"));
}

/** Nav-Label eines Tabs, ggf. in Zielsprache (Stufe ≥ 1, nur Learning-Tabs). */
export function immersionsTabLabel(tab: TabId, original: string): string {
  const stufe = immersionStufe();
  if (stufe >= 3) return t(`tab.${tab}`, original); // volle Navigation via i18n-Kern
  if (stufe < 1) return original;
  return TAB_KU[tab] ?? original;
}

/** Domänen-Label, ggf. in Zielsprache (Stufe ≥ 2). */
export function immersionsDomainLabel(domainId: string, original: string): string {
  const stufe = immersionStufe();
  if (stufe >= 3) return t(`domain.${domainId}`, original);
  if (stufe < 2) return original;
  return DOMAIN_KU[domainId] ?? original;
}
