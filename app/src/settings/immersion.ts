import type { TabId } from "../app/redOsSpaces";

/* ============================================================
 * 🗣 Immersion light (Blueprint LEX-011) — Teile der Oberfläche
 * erscheinen in der Zielsprache (Kurmancî). Stufen:
 *   0 = aus · 1 = Learning-Navigation · 2 = + Domänen-Namen
 * EHRLICH „light": kuratierte statische Map, kein i18n-Framework
 * (Voll-Immersion = ARCH-015/Future). Geräte-Einstellung, Muster
 * redLook; Änderung feuert "red-immersion" fürs Live-Update.
 * ============================================================ */

const KEY = "redOs.immersion";

export const IMMERSION_STUFEN = [
  { id: 0, label: "Aus" },
  { id: 1, label: "Learning-Navigation" },
  { id: 2, label: "+ Bereichs-Namen" },
] as const;

/** Kuratierte Kurmancî-Labels (Hawar-Alphabet) für Learning-Tabs. */
const TAB_KU: Partial<Record<TabId, string>> = {
  learning: "Fêrbûn",
  lernen: "Fêrbûn",
  flashcards: "Kartên bîrê",
  challenges: "Pêşbazî",
  lexisstats: "Amar",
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
    return n >= 0 && n <= 2 ? n : 0;
  } catch {
    return 0;
  }
}

export function setzeImmersionStufe(stufe: number) {
  try { localStorage.setItem(KEY, String(stufe)); } catch { /* egal */ }
  window.dispatchEvent(new Event("red-immersion"));
}

/** Nav-Label eines Tabs, ggf. in Zielsprache (Stufe ≥ 1, nur Learning-Tabs). */
export function immersionsTabLabel(tab: TabId, original: string): string {
  if (immersionStufe() < 1) return original;
  return TAB_KU[tab] ?? original;
}

/** Domänen-Label, ggf. in Zielsprache (Stufe ≥ 2). */
export function immersionsDomainLabel(domainId: string, original: string): string {
  if (immersionStufe() < 2) return original;
  return DOMAIN_KU[domainId] ?? original;
}
