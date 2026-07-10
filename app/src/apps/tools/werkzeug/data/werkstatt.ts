import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* 🔧 RED Workshop — Werkzeug-Explorer als echtes 3D-Modell (Canvas 2D).
 * Werkbank + Werkzeuge als solide Körper; Antippen öffnet das Wissenspanel. */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

export function baueWerkstatt(): SzeneModell {
  return {
    titel: "RED Workshop",
    akzent: "#f59e0b",
    schichten: [
      { id: "werkbank", label: "Werkbank", farbe: "#a16207" },
      { id: "hand", label: "Handwerkzeug", farbe: "#f59e0b" },
      { id: "elektro", label: "Elektrowerkzeug", farbe: "#38bdf8" },
      { id: "mess", label: "Messgeräte", farbe: "#a3e635" },
    ],
    teile: [
      // — Werkbank (Bühne) —
      T("bank", "🪵 Werkbank", 0, 0.42, 0, "#92400e", "werkbank",
        { art: "box", masse: { x: 0.95, y: 0.03, z: 0.42 } },
        "Die stabile Arbeitsfläche — sauber und aufgeräumt arbeitet es sich sicherer und schneller.",
        [{ label: "Regel", wert: "Ordnung = Sicherheit" }], 1.2),
      // — Handwerkzeug —
      T("hammer-kopf", "🔨 Hammer", -0.72, 0.24, 0.12, "#57534e", "hand",
        { art: "box", masse: { x: 0.06, y: 0.05, z: 0.11 } },
        "Schlägt Nägel ein und formt Material — Kraft durch Hebel und Masse des Kopfes.",
        [{ label: "Prinzip", wert: "Impuls" }], 1),
      T("hammer-stiel", "🪵 Hammerstiel", -0.72, 0.34, 0.12, "#b45309", "hand",
        { art: "zylinder", masse: { r: 0.02, h: 0.2 } },
        "Der Stiel verlängert den Hebel — Holz oder Fiberglas dämpft den Schlag.",
        [{ label: "Material", wert: "Holz/Fiberglas" }], 0.7),
      T("schraubendreher", "🪛 Schraubendreher", -0.42, 0.28, -0.14, "#eab308", "hand",
        { art: "zylinder", masse: { r: 0.02, h: 0.3 }, dreh: { z: RAD * 0.5 } },
        "Überträgt Drehmoment auf Schrauben — Kreuz- (PH) oder Schlitzprofil.",
        [{ label: "Typen", wert: "PH/PZ/Torx" }], 0.9),
      T("zange", "🗜 Zange", -0.16, 0.3, 0.16, "#fbbf24", "hand",
        { art: "box", masse: { x: 0.03, y: 0.02, z: 0.16 } },
        "Greift, hält und schneidet — verlängerter Hebel für mehr Kraft.",
        [{ label: "Hebel", wert: "Kraftverstärkung" }], 0.9),
      T("saege", "🪚 Säge", 0.12, 0.3, -0.16, "#f97316", "hand",
        { art: "box", masse: { x: 0.28, y: 0.005, z: 0.05 } },
        "Trennt Material durch gezahnte Schneide — jeder Zahn trägt einen Span ab.",
        [{ label: "Schnitt", wert: "Zahnung" }], 1),
      // — Elektrowerkzeug —
      T("bohrmaschine", "🔩 Bohrmaschine", 0.42, 0.26, 0.18, "#38bdf8", "elektro",
        { art: "box", masse: { x: 0.12, y: 0.08, z: 0.07 } },
        "Dreht Bohrer mit hoher Drehzahl — Elektromotor treibt das Bohrfutter an.",
        [{ label: "Antrieb", wert: "E-Motor" }], 1.1),
      T("bohrer", "🌀 Bohrer", 0.6, 0.28, 0.18, "#cbd5e1", "elektro",
        { art: "zylinder", masse: { r: 0.012, h: 0.18 }, dreh: { z: RAD } },
        "Das Bohrfutter spannt den Bohrer — Spiralnut führt die Späne aus dem Loch.",
        [{ label: "Wechsel", wert: "Bohrfutter" }], 0.7),
      T("schleifer", "🌀 Winkelschleifer", 0.66, 0.28, -0.16, "#0ea5e9", "elektro",
        { art: "zylinder", masse: { r: 0.1, h: 0.02 }, dreh: { x: RAD } },
        "Glättet und trennt mit rotierender Scheibe — Reibung trägt Material ab. Immer mit Schutzbrille!",
        [{ label: "Wirkung", wert: "Abrasion" }], 1),
      T("akkuschrauber", "🔋 Akkuschrauber", 0.2, 0.28, 0.26, "#7dd3fc", "elektro",
        { art: "box", masse: { x: 0.05, y: 0.09, z: 0.05 } },
        "Schraubt kabellos mit einstellbarem Drehmoment — Akku als Energiequelle.",
        [{ label: "Energie", wert: "Akku" }], 1),
      // — Messgeräte —
      T("multimeter", "📟 Multimeter", -0.05, 0.26, 0.26, "#a3e635", "mess",
        { art: "box", masse: { x: 0.07, y: 0.02, z: 0.11 } },
        "Misst Spannung, Strom und Widerstand — das wichtigste Werkzeug der Elektrik.",
        [{ label: "Misst", wert: "V · A · Ω" }], 0.9),
      T("massband", "📏 Massband", -0.3, 0.28, 0.24, "#84cc16", "mess",
        { art: "box", masse: { x: 0.06, y: 0.04, z: 0.06 } },
        "Misst Längen präzise — Grundlage für sauberes Arbeiten (erst messen, dann schneiden).",
        [{ label: "Regel", wert: "2× messen" }], 0.8),
    ],
    hinweis: "RED Workshop ist ein schematischer Lern-Explorer.",
  };
}
