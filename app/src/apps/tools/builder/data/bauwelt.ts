import type { SzeneModell, SzeneTeil } from "../../../../features/explorer3d/typen";

/* 🏗 RED Builder — Bauen · Materialien · Fabrik (schematisch, lehrreich). */

const T = (id: string, label: string, x: number, y: number, z: number, farbe: string, schichtId: string, text: string, fakten: { label: string; wert: string }[], groesse = 1): SzeneTeil =>
  ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, inhalt: { text, fakten, quizFachId: null } });

export function baueBauwelt(): SzeneModell {
  return {
    titel: "RED Builder",
    akzent: "#f97316",
    schichten: [
      { id: "material", label: "Materialien", farbe: "#f97316" },
      { id: "bau", label: "Bauteile", farbe: "#94a3b8" },
      { id: "fabrik", label: "Produktionskette", farbe: "#a3e635" },
    ],
    teile: [
      T("beton", "🧱 Beton", -0.6, -0.4, 0.2, "#94a3b8", "material",
        "Zement, Sand, Kies und Wasser — druckfest, mit Stahl kombiniert auch zugfest.",
        [{ label: "Stärke", wert: "Druck" }], 1),
      T("stahl", "🔩 Stahl", -0.5, -0.05, -0.15, "#cbd5e1", "material",
        "Fest und zugbelastbar — Bewehrung im Beton und Tragwerk großer Bauten.",
        [{ label: "Stärke", wert: "Zug" }], 1),
      T("holz", "🪵 Holz", -0.65, 0.25, 0.1, "#a16207", "material",
        "Nachwachsend, leicht und tragfähig — bindet CO₂ und ist gut zu bearbeiten.",
        [{ label: "Vorteil", wert: "nachhaltig" }], 0.9),
      T("daemmung", "🧊 Dämmung", -0.35, 0.45, -0.1, "#e2e8f0", "material",
        "Hält Wärme im Haus — spart Energie und Heizkosten.",
        [{ label: "Nutzen", wert: "Energie sparen" }], 0.85),
      T("fundament", "🏗 Fundament", 0.1, -0.45, 0.2, "#64748b", "bau",
        "Trägt das ganze Gebäude und verteilt die Last in den Boden.",
        [{ label: "Aufgabe", wert: "Last verteilen" }], 1.2),
      T("wand", "🧱 Tragwand", 0.25, -0.1, -0.15, "#9ca3af", "bau",
        "Trägt Decken und Dach — Öffnungen brauchen Stürze als Überbrückung.",
        [{ label: "Trägt", wert: "Decke/Dach" }], 1),
      T("dach", "🏠 Dach", 0.1, 0.35, 0.15, "#78716c", "bau",
        "Schützt vor Wetter — die Neigung leitet Regen und Schnee ab.",
        [{ label: "Schützt vor", wert: "Wetter" }], 1),
      T("erz", "⛏ Erz → Stahl", 0.55, -0.35, 0.25, "#a3e635", "fabrik",
        "Erste Stufe der Kette: Aus Eisenerz wird im Hochofen Stahl.",
        [{ label: "Schritt", wert: "1 · Rohstoff" }], 0.9),
      T("motor", "⚙️ Stahl → Motor", 0.6, 0.0, -0.1, "#84cc16", "fabrik",
        "Zweite Stufe: Aus Stahl werden Teile und Motoren gefertigt.",
        [{ label: "Schritt", wert: "2 · Bauteil" }], 0.9),
      T("auto", "🚗 Motor → Auto", 0.5, 0.35, 0.1, "#65a30d", "fabrik",
        "Endstufe: Aus vielen Teilen entsteht am Fließband ein Auto. KI optimiert den Durchsatz.",
        [{ label: "Schritt", wert: "3 · Produkt" }], 0.9),
    ],
    hinweis: "RED Builder ist ein schematischer Lern-Explorer.",
  };
}
