import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* ⚡ RED Electric — Schaltungs-Explorer als echtes 3D-Modell (Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

export function baueSchaltung(): SzeneModell {
  return {
    titel: "RED Electric",
    akzent: "#facc15",
    schichten: [
      { id: "platine", label: "Platine", farbe: "#166534" },
      { id: "quelle", label: "Stromquelle", farbe: "#facc15" },
      { id: "bauteile", label: "Bauteile", farbe: "#38bdf8" },
      { id: "steuerung", label: "Steuerung", farbe: "#4ade80" },
    ],
    teile: [
      // — Platine (Bühne) —
      T("board", "🟩 Platine", 0, 0.32, 0, "#15803d", "platine",
        { art: "box", masse: { x: 0.8, y: 0.02, z: 0.45 } },
        "Die Leiterplatte trägt und verbindet alle Bauteile — Kupferbahnen ersetzen Kabel.",
        [{ label: "Verbindet", wert: "Kupferbahnen" }], 1.2),
      // — Quelle —
      T("batterie", "🔋 Batterie", -0.6, 0.16, 0.2, "#facc15", "quelle",
        { art: "zylinder", masse: { r: 0.05, h: 0.2 }, dreh: { z: RAD } },
        "Liefert Gleichspannung — treibt Elektronen durch den Stromkreis. Ohne Quelle kein Strom.",
        [{ label: "Grösse", wert: "Spannung U (V)" }], 1),
      T("netzteil", "🔌 Netzteil", -0.55, 0.14, -0.2, "#eab308", "quelle",
        { art: "box", masse: { x: 0.1, y: 0.06, z: 0.08 } },
        "Wandelt 230 V Wechselstrom in eine sichere Kleinspannung für die Elektronik.",
        [{ label: "Aufgabe", wert: "AC→DC" }], 1),
      // — Bauteile —
      T("widerstand", "🟫 Widerstand", -0.2, 0.2, 0.16, "#a16207", "bauteile",
        { art: "zylinder", masse: { r: 0.02, h: 0.12 }, dreh: { z: RAD } },
        "Begrenzt den Strom — Ohmsches Gesetz: U = R × I. Schützt empfindliche Bauteile.",
        [{ label: "Gesetz", wert: "U = R·I" }], 0.9),
      T("led", "💡 LED", 0.05, 0.18, 0.24, "#f87171", "bauteile",
        { art: "kugel", masse: { r: 0.045 } },
        "Leuchtet, wenn Strom in Durchlassrichtung fliesst — braucht einen Vorwiderstand.",
        [{ label: "Braucht", wert: "Vorwiderstand" }], 0.9),
      T("kondensator", "⚡ Kondensator", -0.05, 0.16, -0.14, "#0ea5e9", "bauteile",
        { art: "zylinder", masse: { r: 0.035, h: 0.1 } },
        "Speichert Ladung kurzzeitig — glättet Spannung und puffert Energie.",
        [{ label: "Speichert", wert: "Ladung Q" }], 0.9),
      // — Steuerung —
      T("schalter", "🔘 Schalter", -0.35, 0.2, -0.05, "#4ade80", "steuerung",
        { art: "box", masse: { x: 0.05, y: 0.04, z: 0.05 } },
        "Öffnet oder schliesst den Stromkreis — nur ein geschlossener Kreis leitet Strom.",
        [{ label: "Zustand", wert: "auf/zu" }], 0.85),
      T("arduino", "🧠 Mikrocontroller", 0.4, 0.2, 0.12, "#22c55e", "steuerung",
        { art: "box", masse: { x: 0.16, y: 0.02, z: 0.1 } },
        "Kleiner Mikrocontroller — liest Sensoren und steuert Bauteile per Programm.",
        [{ label: "Rolle", wert: "Steuerung" }], 1.1),
      T("sensor", "📡 Sensor", 0.6, 0.18, -0.16, "#86efac", "steuerung",
        { art: "box", masse: { x: 0.05, y: 0.03, z: 0.04 } },
        "Misst Umwelt (Licht, Temperatur, Abstand) und liefert Signale an die Steuerung.",
        [{ label: "Beispiel", wert: "Temperatur" }], 0.85),
    ],
    hinweis: "RED Electric ist ein schematischer Lern-Explorer — immer sicher arbeiten.",
  };
}
