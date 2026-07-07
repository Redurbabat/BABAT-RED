import type { SzeneModell, SzeneTeil } from "../../../apps/universe/explorer3d/typen";

/* 🧭 RED Survival — Szenario-Explorer (schematisch, lehrreich, kein Ersatz für Kurse). */

const T = (id: string, label: string, x: number, y: number, z: number, farbe: string, schichtId: string, text: string, fakten: { label: string; wert: string }[], groesse = 1): SzeneTeil =>
  ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, inhalt: { text, fakten, quizFachId: null } });

export function baueSzenarien(): SzeneModell {
  return {
    titel: "RED Survival",
    akzent: "#84cc16",
    schichten: [
      { id: "notfall", label: "Erste Hilfe", farbe: "#ef4444" },
      { id: "orientierung", label: "Orientierung", farbe: "#38bdf8" },
      { id: "grundlagen", label: "Wasser · Feuer · Schutz", farbe: "#f59e0b" },
    ],
    teile: [
      T("notruf", "📞 Notruf", -0.6, -0.4, 0.2, "#ef4444", "notfall",
        "Im Notfall zuerst Ruhe bewahren und Notruf wählen (112 in Europa) — Ort und Lage nennen.",
        [{ label: "Europa", wert: "112" }], 1.2),
      T("stabil", "🧍 Stabile Seitenlage", -0.45, -0.05, -0.15, "#f87171", "notfall",
        "Bewusstlose mit Atmung in die stabile Seitenlage bringen — hält die Atemwege frei.",
        [{ label: "Ziel", wert: "Atemwege frei" }], 1),
      T("blutung", "🩹 Blutung stillen", -0.6, 0.25, 0.1, "#dc2626", "notfall",
        "Starke Blutung mit Druck und Verband stoppen — betroffene Stelle hochhalten.",
        [{ label: "Mittel", wert: "Druck + Verband" }], 0.9),
      T("kompass", "🧭 Himmelsrichtung", 0.2, -0.4, 0.2, "#38bdf8", "orientierung",
        "Ohne Kompass: Die Sonne geht im Osten auf und im Westen unter — mittags steht sie im Süden.",
        [{ label: "Mittags", wert: "Süden" }], 1),
      T("karte", "🗺 Karte lesen", 0.4, -0.1, -0.15, "#0ea5e9", "orientierung",
        "Markante Punkte (Berg, Fluss) mit der Umgebung abgleichen, um die eigene Position zu finden.",
        [{ label: "Methode", wert: "Landmarken" }], 0.9),
      T("wasser", "💧 Wasser finden", 0.6, -0.3, 0.2, "#f59e0b", "grundlagen",
        "Wasser ist überlebenswichtig — Regen sammeln, Morgentau nutzen, unklares Wasser abkochen.",
        [{ label: "Regel", wert: "abkochen" }], 1),
      T("feuer", "🔥 Feuer machen", 0.55, 0.2, -0.1, "#f97316", "grundlagen",
        "Feuer spendet Wärme, Licht und macht Wasser sicher — trockenen Zunder und Windschutz nutzen.",
        [{ label: "Braucht", wert: "trockener Zunder" }], 1),
      T("schutz", "⛺ Schutz bauen", 0.3, 0.4, 0.15, "#fbbf24", "grundlagen",
        "Ein Unterschlupf schützt vor Kälte und Nässe — Boden isolieren, klein und windgeschützt bauen.",
        [{ label: "Wichtig", wert: "Boden isolieren" }], 0.9),
    ],
    hinweis: "RED Survival ist ein schematischer Lern-Explorer — ersetzt keinen Erste-Hilfe-Kurs.",
  };
}
