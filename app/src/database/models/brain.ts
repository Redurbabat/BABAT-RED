/* ===== RED OS: Wissen (Knowledge Space) ===== */
export type WissenOrdner = "inbox" | "projects" | "areas" | "resources" | "archive";

export interface WissenNotiz {
  id: string;
  titel: string;
  inhalt: string; // Markdown; [[Wikilinks]] und #tags werden daraus gelesen
  ordner: WissenOrdner;
  favorit: boolean;
  vorlage: boolean; // Template
  erstellt: string; // ISO-Datum+Zeit
  geaendert: string;
  /** Optional user mark (PR #398), same note record and backup representation. */
  reaktion?: string;
}

export interface MemoryEreignis {
  id: string;
  text: string;
  zeit: string; // ISO-Datum+Zeit
  quelle: string; // Modul/Automation
}

export interface MemoryWoche {
  woche: string; // z.B. "2026-W27"
  zusammenfassung: string;
}

export interface MemoryFakt {
  id: string;
  text: string;
  zeit: string;
  /** Herkunft/Art (welle38, additiv): "redmax" = von RED-MAX-Runs geschrieben. Ersetzt das
   * brüchige Filtern über text.startsWith("RED MAX") — Alt-Fakten ohne Feld bleiben gültig. */
  art?: "redmax" | "nutzer";
}

export interface RedMemory {
  kurzzeit: MemoryEreignis[]; // rollierend, max ~200
  mittelfristig: MemoryWoche[]; // rollierend, max 26 Wochen
  langzeit: MemoryFakt[]; // dauerhaft, nutzerverwaltet
}

/* ===== 🕰 Zeitkapsel ===== */
export interface Zeitkapsel {
  id: string;
  erstellt: string;   // ISO-Datum der Erstellung
  oeffnetAm: string;  // ISO-Datum "YYYY-MM-DD", ab wann lesbar
  titel: string;
  text: string;
  geoeffnet: boolean; // ob der Nutzer sie nach Reife geöffnet hat
}
