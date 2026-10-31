export type LexisTab = "woerterbuch" | "tabelle" | "karte" | "grammatik" | "alphabet" | "verben" | "training" | "reber" | "kultur" | "reader" | "statistik" | "pruefung" | "audio" | "sprechen" | "sammlungen" | "lernpfad" | "ziele" | "kollokationen" | "neu";
export type TrainModus = "karten" | "quiz" | "memory" | "schreiben" | "satz" | "hoeren" | "duell" | "puzzle" | "zahlen";

/* LEXIS-AUFTRAG P0: fünf Hauptbereiche statt einer 19-Tab-Wolke. Der Bereich
 * wird vom aktiven Tab ABGELEITET (kein zweiter State) — alle bestehenden
 * setTab-Aufrufe und Direktsprünge funktionieren unverändert weiter. */
export type LexisBereich = "heute" | "kurs" | "ueben" | "entdecken" | "fortschritt";
export const BEREICHE: [LexisBereich, string][] = [
  ["heute", "🌅 Heute"],
  ["kurs", "🪜 Kurs"],
  ["ueben", "🎯 Üben"],
  ["entdecken", "🔎 Entdecken"],
  ["fortschritt", "📊 Fortschritt"],
];
export const TAB_BEREICH: Record<LexisTab, LexisBereich> = {
  training: "heute",
  lernpfad: "kurs", grammatik: "kurs", reber: "kurs",
  audio: "ueben", sprechen: "ueben", alphabet: "ueben", verben: "ueben",
  woerterbuch: "entdecken", tabelle: "entdecken", karte: "entdecken", reader: "entdecken",
  kultur: "entdecken", kollokationen: "entdecken", sammlungen: "entdecken", neu: "entdecken",
  statistik: "fortschritt", ziele: "fortschritt", pruefung: "fortschritt",
};
