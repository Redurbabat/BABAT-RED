/* 📖 RED LEXIS — Sprachregistry.
 * Das System ist von Tag 1 sprachagnostisch: jede Sprache ist ein Eintrag
 * hier + ein Starter-Lexikon. Status "bereit" = Inhalte vorhanden,
 * "vorbereitet" = Platz reserviert, Inhalte folgen (ehrlich gelabelt). */

export type LexisSprachMeta = {
  code: string;
  name: string;
  eigenname: string;
  ico: string;
  /** Schriftsystem (nur Info-Anzeige). */
  schrift: string;
  status: "bereit" | "vorbereitet";
};

export const LEXIS_SPRACHEN: LexisSprachMeta[] = [
  { code: "kurmanci", name: "Kurdisch (Kurmancî)", eigenname: "Kurmancî", ico: "☀️", schrift: "Hawar (lateinisch)", status: "bereit" },
  { code: "sorani", name: "Kurdisch (Soranî)", eigenname: "سۆرانی", ico: "🏔", schrift: "Arabisch-basiert", status: "vorbereitet" },
  { code: "zazaki", name: "Zazakî", eigenname: "Zazakî", ico: "🌄", schrift: "Lateinisch", status: "vorbereitet" },
  { code: "de", name: "Deutsch", eigenname: "Deutsch", ico: "🇩🇪", schrift: "Lateinisch", status: "bereit" },
  { code: "en", name: "Englisch", eigenname: "English", ico: "🇬🇧", schrift: "Lateinisch", status: "vorbereitet" },
  // 🇹🇷 bereit seit 2026-07-09: 16 944 TR→DE-Basis-Einträge (FreeDict, tuerkisch.json)
  { code: "tr", name: "Türkisch", eigenname: "Türkçe", ico: "🇹🇷", schrift: "Lateinisch", status: "bereit" },
  { code: "ar", name: "Arabisch", eigenname: "العربية", ico: "🌙", schrift: "Arabisch", status: "vorbereitet" },
  { code: "fa", name: "Persisch", eigenname: "فارسی", ico: "🦁", schrift: "Arabisch-basiert", status: "vorbereitet" },
  { code: "fr", name: "Französisch", eigenname: "Français", ico: "🇫🇷", schrift: "Lateinisch", status: "vorbereitet" },
  { code: "es", name: "Spanisch", eigenname: "Español", ico: "🇪🇸", schrift: "Lateinisch", status: "vorbereitet" },
];

export function lexisSprachMeta(code: string): LexisSprachMeta {
  return LEXIS_SPRACHEN.find((s) => s.code === code) ?? LEXIS_SPRACHEN[0];
}
