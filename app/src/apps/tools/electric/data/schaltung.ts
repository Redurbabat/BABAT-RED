import type { SzeneModell, SzeneTeil } from "../../../../features/explorer3d/typen";

/* ⚡ RED Electric — Schaltungs-Explorer (schematisch, lehrreich). */

const T = (id: string, label: string, x: number, y: number, z: number, farbe: string, schichtId: string, text: string, fakten: { label: string; wert: string }[], groesse = 1): SzeneTeil =>
  ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, inhalt: { text, fakten, quizFachId: null } });

export function baueSchaltung(): SzeneModell {
  return {
    titel: "RED Electric",
    akzent: "#facc15",
    schichten: [
      { id: "quelle", label: "Stromquelle", farbe: "#facc15" },
      { id: "bauteile", label: "Bauteile", farbe: "#38bdf8" },
      { id: "steuerung", label: "Steuerung", farbe: "#4ade80" },
    ],
    teile: [
      T("batterie", "🔋 Batterie", -0.6, -0.3, 0.25, "#facc15", "quelle",
        "Liefert Gleichspannung — treibt Elektronen durch den Stromkreis. Ohne Quelle kein Strom.",
        [{ label: "Größe", wert: "Spannung U (V)" }], 1.1),
      T("netzteil", "🔌 Netzteil", -0.5, 0.1, -0.2, "#eab308", "quelle",
        "Wandelt 230 V Wechselstrom in eine sichere Kleinspannung für die Elektronik.",
        [{ label: "Aufgabe", wert: "AC→DC" }], 1),
      T("widerstand", "🟫 Widerstand", 0.2, -0.4, 0.2, "#38bdf8", "bauteile",
        "Begrenzt den Strom — Ohmsches Gesetz: U = R × I. Schützt empfindliche Bauteile.",
        [{ label: "Gesetz", wert: "U = R·I" }], 0.9),
      T("led", "💡 LED", 0.45, -0.15, 0.3, "#f87171", "bauteile",
        "Leuchtet, wenn Strom in Durchlassrichtung fließt — braucht einen Vorwiderstand.",
        [{ label: "Braucht", wert: "Vorwiderstand" }], 0.9),
      T("kondensator", "⚡ Kondensator", 0.15, 0.2, -0.15, "#0ea5e9", "bauteile",
        "Speichert Ladung kurzzeitig — glättet Spannung und puffert Energie.",
        [{ label: "Speichert", wert: "Ladung Q" }], 0.9),
      T("schalter", "🔘 Schalter", -0.15, 0.4, 0.1, "#4ade80", "steuerung",
        "Öffnet oder schließt den Stromkreis — nur ein geschlossener Kreis leitet Strom.",
        [{ label: "Zustand", wert: "auf/zu" }], 0.85),
      T("arduino", "🧠 Arduino", 0.5, 0.35, 0.15, "#22c55e", "steuerung",
        "Kleiner Mikrocontroller — liest Sensoren und steuert Bauteile per Programm.",
        [{ label: "Rolle", wert: "Steuerung" }], 1.1),
      T("sensor", "📡 Sensor", 0.65, 0.05, -0.2, "#86efac", "steuerung",
        "Misst Umwelt (Licht, Temperatur, Abstand) und liefert Signale an die Steuerung.",
        [{ label: "Beispiel", wert: "Temperatur" }], 0.85),
      T("kabel", "➰ Kabel", -0.3, -0.05, 0.35, "#60a5fa", "bauteile",
        "Leitet den Strom zwischen den Bauteilen — der geschlossene Weg macht den Kreis.",
        [{ label: "Funktion", wert: "Leiter" }], 0.8),
    ],
    hinweis: "RED Electric ist ein schematischer Lern-Explorer — immer sicher arbeiten.",
  };
}
