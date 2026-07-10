import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* 🧪 RED Lab — Experimente-Explorer als echtes 3D-Modell (Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

export function baueExperimente(): SzeneModell {
  return {
    titel: "RED Labor",
    akzent: "#4ade80",
    schichten: [
      { id: "tisch", label: "Labortisch", farbe: "#334155" },
      { id: "chemie", label: "Chemie", farbe: "#4ade80" },
      { id: "physik", label: "Physik", farbe: "#60a5fa" },
      { id: "biologie", label: "Biologie", farbe: "#f472b6" },
    ],
    teile: [
      T("tisch", "🧫 Labortisch", 0, 0.38, 0, "#475569", "tisch",
        { art: "box", masse: { x: 0.9, y: 0.02, z: 0.46 } },
        "Die Arbeitsfläche — Ordnung, Schutzbrille und Handschuhe gehören zu jedem Versuch.",
        [{ label: "Immer", wert: "Schutzbrille" }], 1.2),
      // — Chemie —
      T("vulkan", "🌋 Vulkan-Reaktion", -0.6, 0.22, 0.2, "#4ade80", "chemie",
        { art: "zylinder", masse: { r: 0.06, h: 0.16 } },
        "Natron und Essig reagieren zu CO₂ — das Gas schäumt sichtbar auf. Säure trifft Base.",
        [{ label: "Reaktion", wert: "Säure + Base" }], 1),
      T("kristall", "💎 Kristalle züchten", -0.38, 0.24, -0.16, "#22c55e", "chemie",
        { art: "kugel", masse: { r: 0.06 } },
        "Gelöstes Salz bildet beim Verdunsten geordnete Kristalle — Geduld macht sie gross.",
        [{ label: "Prozess", wert: "Kristallisation" }], 0.9),
      T("indikator", "🎨 Rotkohl-Indikator", -0.15, 0.24, 0.22, "#16a34a", "chemie",
        { art: "zylinder", masse: { r: 0.045, h: 0.16 } },
        "Rotkohlsaft färbt sich je nach pH-Wert — von Rot (sauer) bis Grün (basisch).",
        [{ label: "Zeigt", wert: "pH-Wert" }], 0.85),
      // — Physik —
      T("pendel", "⏱ Pendel", 0.05, 0.12, -0.16, "#60a5fa", "physik",
        { art: "kugel", masse: { r: 0.05 } },
        "Ein Pendel schwingt gleichmässig — die Dauer hängt nur von der Länge ab, nicht vom Gewicht.",
        [{ label: "Abhängig von", wert: "Länge" }], 1),
      T("prisma", "🌈 Prisma", 0.3, 0.24, 0.18, "#3b82f6", "physik",
        { art: "box", masse: { x: 0.06, y: 0.1, z: 0.06 }, dreh: { z: RAD * 0.5 } },
        "Ein Prisma zerlegt weisses Licht in die Regenbogenfarben — Brechung nach Wellenlänge.",
        [{ label: "Effekt", wert: "Lichtbrechung" }], 0.95),
      T("magnet", "🧲 Magnetismus", 0.5, 0.24, -0.14, "#2563eb", "physik",
        { art: "box", masse: { x: 0.05, y: 0.1, z: 0.04 } },
        "Magnete ziehen Eisen an und richten Kompassnadeln aus — Feldlinien machen es sichtbar.",
        [{ label: "Pole", wert: "Nord/Süd" }], 0.9),
      T("dichte", "🧊 Dichte-Turm", 0.66, 0.2, 0.16, "#818cf8", "physik",
        { art: "zylinder", masse: { r: 0.04, h: 0.2 } },
        "Honig, Wasser und Öl schichten sich nach Dichte — schwerer sinkt, leichter schwimmt oben.",
        [{ label: "Ordnet", wert: "nach Dichte" }], 0.9),
      // — Biologie —
      T("zelle", "🔬 Zelle", -0.6, 0.24, -0.02, "#f472b6", "biologie",
        { art: "kugel", masse: { r: 0.07 } },
        "Zellen sind die Bausteine des Lebens — im Mikroskop werden Zellkern und Wände sichtbar.",
        [{ label: "Einheit", wert: "Grundbaustein" }], 1),
      T("keimung", "🌱 Keimung", -0.32, 0.22, 0.24, "#ec4899", "biologie",
        { art: "zylinder", masse: { r: 0.05, h: 0.12 } },
        "Eine Bohne keimt mit Wasser, Wärme und Licht — Beobachtung über Tage zeigt Wachstum.",
        [{ label: "Braucht", wert: "Wasser+Licht" }], 0.9),
    ],
    hinweis: "RED Lab ist ein schematischer Lern-Explorer — echte Experimente nur mit Aufsicht.",
  };
}
