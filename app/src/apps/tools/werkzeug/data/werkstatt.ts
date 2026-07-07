import type { SzeneModell, SzeneTeil } from "../../../../features/explorer3d/typen";

/* 🔧 RED Workshop — Werkzeug-Explorer (schematisch, lehrreich). */

const T = (id: string, label: string, x: number, y: number, z: number, farbe: string, schichtId: string, text: string, fakten: { label: string; wert: string }[], groesse = 1): SzeneTeil =>
  ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, inhalt: { text, fakten, quizFachId: null } });

export function baueWerkstatt(): SzeneModell {
  return {
    titel: "RED Workshop",
    akzent: "#f59e0b",
    schichten: [
      { id: "hand", label: "Handwerkzeug", farbe: "#f59e0b" },
      { id: "elektro", label: "Elektrowerkzeug", farbe: "#38bdf8" },
      { id: "mess", label: "Messgeräte", farbe: "#a3e635" },
    ],
    teile: [
      T("hammer", "🔨 Hammer", -0.7, -0.4, 0.2, "#f59e0b", "hand",
        "Schlägt Nägel ein und formt Material — Kraft durch Hebel und Masse des Kopfes.",
        [{ label: "Prinzip", wert: "Impuls" }], 1),
      T("schraubendreher", "🪛 Schraubendreher", -0.5, -0.1, -0.2, "#eab308", "hand",
        "Überträgt Drehmoment auf Schrauben — Kreuz- (PH) oder Schlitzprofil.",
        [{ label: "Typen", wert: "PH/PZ/Torx" }], 0.9),
      T("zange", "🗜 Zange", -0.65, 0.2, 0.1, "#fbbf24", "hand",
        "Greift, hält und schneidet — verlängerter Hebel für mehr Kraft.",
        [{ label: "Hebel", wert: "Kraftverstärkung" }], 0.9),
      T("saege", "🪚 Säge", -0.3, 0.4, -0.1, "#f97316", "hand",
        "Trennt Material durch gezahnte Schneide — jeder Zahn trägt einen Span ab.",
        [{ label: "Schnitt", wert: "Zahnung" }], 1),
      T("bohrmaschine", "🔩 Bohrmaschine", 0.3, -0.5, 0.2, "#38bdf8", "elektro",
        "Dreht Bohrer mit hoher Drehzahl — Elektromotor treibt das Bohrfutter an.",
        [{ label: "Antrieb", wert: "E-Motor" }], 1.2),
      T("schleifer", "🌀 Schleifer", 0.55, -0.2, -0.15, "#0ea5e9", "elektro",
        "Glättet und trennt mit rotierender Scheibe — Reibung trägt Material ab.",
        [{ label: "Wirkung", wert: "Abrasion" }], 1.1),
      T("akkuschrauber", "🔋 Akkuschrauber", 0.4, 0.15, 0.25, "#7dd3fc", "elektro",
        "Schraubt kabellos mit einstellbarem Drehmoment — Akku als Energiequelle.",
        [{ label: "Energie", wert: "Akku" }], 1),
      T("multimeter", "📟 Multimeter", 0.05, 0.5, 0.1, "#a3e635", "mess",
        "Misst Spannung, Strom und Widerstand — das wichtigste Werkzeug der Elektrik.",
        [{ label: "Misst", wert: "V · A · Ω" }], 0.9),
      T("massband", "📏 Maßband", -0.1, -0.6, -0.2, "#84cc16", "mess",
        "Misst Längen präzise — Grundlage für sauberes Arbeiten (erst messen, dann schneiden).",
        [{ label: "Regel", wert: "2× messen" }], 0.8),
    ],
    hinweis: "RED Workshop ist ein schematischer Lern-Explorer.",
  };
}
