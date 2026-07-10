import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* 🏗 RED Builder — Bauen · Materialien · Fabrik als echtes 3D-Modell (Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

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
      // — Materialien (Stapel) —
      T("beton", "🧱 Beton", -0.62, 0.28, 0.2, "#94a3b8", "material",
        { art: "box", masse: { x: 0.1, y: 0.08, z: 0.1 } },
        "Zement, Sand, Kies und Wasser — druckfest, mit Stahl kombiniert auch zugfest.",
        [{ label: "Stärke", wert: "Druck" }], 1),
      T("stahl", "🔩 Stahlträger", -0.5, 0.24, -0.18, "#cbd5e1", "material",
        { art: "box", masse: { x: 0.28, y: 0.03, z: 0.03 } },
        "Fest und zugbelastbar — Bewehrung im Beton und Tragwerk grosser Bauten.",
        [{ label: "Stärke", wert: "Zug" }], 1),
      T("holz", "🪵 Holzbalken", -0.66, 0.1, 0.06, "#a16207", "material",
        { art: "zylinder", masse: { r: 0.03, h: 0.26 }, dreh: { z: RAD } },
        "Nachwachsend, leicht und tragfähig — bindet CO₂ und ist gut zu bearbeiten.",
        [{ label: "Vorteil", wert: "nachhaltig" }], 0.9),
      T("daemmung", "🧊 Dämmung", -0.34, 0.28, 0.24, "#e2e8f0", "material",
        { art: "box", masse: { x: 0.12, y: 0.05, z: 0.1 } },
        "Hält Wärme im Haus — spart Energie und Heizkosten.",
        [{ label: "Nutzen", wert: "Energie sparen" }], 0.85),
      // — Bauteil (kleines Haus) —
      T("fundament", "🏗 Fundament", 0.12, 0.32, 0, "#64748b", "bau",
        { art: "box", masse: { x: 0.3, y: 0.03, z: 0.28 } },
        "Trägt das ganze Gebäude und verteilt die Last in den Boden.",
        [{ label: "Aufgabe", wert: "Last verteilen" }], 1.2),
      T("wand", "🧱 Tragwand", 0.12, 0.12, 0, "#9ca3af", "bau",
        { art: "box", masse: { x: 0.28, y: 0.16, z: 0.26 } },
        "Trägt Decken und Dach — Öffnungen brauchen Stürze als Überbrückung.",
        [{ label: "Trägt", wert: "Decke/Dach" }], 1),
      T("dach", "🏠 Dach", 0.12, -0.06, 0, "#78716c", "bau",
        { art: "box", masse: { x: 0.32, y: 0.04, z: 0.3 }, dreh: { z: RAD * 0.05 } },
        "Schützt vor Wetter — die Neigung leitet Regen und Schnee ab.",
        [{ label: "Schützt vor", wert: "Wetter" }], 1),
      // — Fabrik-Kette —
      T("erz", "⛏ Erz → Stahl", 0.62, 0.28, 0.24, "#a3e635", "fabrik",
        { art: "kugel", masse: { r: 0.06 } },
        "Erste Stufe der Kette: Aus Eisenerz wird im Hochofen Stahl.",
        [{ label: "Schritt", wert: "1 · Rohstoff" }], 0.9),
      T("motor", "⚙️ Stahl → Motor", 0.68, 0.12, -0.12, "#84cc16", "fabrik",
        { art: "zylinder", masse: { r: 0.06, h: 0.08 }, dreh: { z: RAD } },
        "Zweite Stufe: Aus Stahl werden Teile und Motoren gefertigt.",
        [{ label: "Schritt", wert: "2 · Bauteil" }], 0.9),
      T("auto", "🚗 Motor → Auto", 0.58, -0.04, 0.1, "#65a30d", "fabrik",
        { art: "box", masse: { x: 0.14, y: 0.05, z: 0.08 } },
        "Endstufe: Aus vielen Teilen entsteht am Fliessband ein Auto. KI optimiert den Durchsatz.",
        [{ label: "Schritt", wert: "3 · Produkt" }], 0.9),
    ],
    hinweis: "RED Builder ist ein schematischer Lern-Explorer.",
  };
}
