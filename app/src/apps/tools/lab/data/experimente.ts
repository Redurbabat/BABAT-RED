import type { SzeneModell, SzeneTeil } from "../../../../features/explorer3d/typen";

/* 🧪 RED Lab — Experimente-Explorer (schematisch, lehrreich). */

const T = (id: string, label: string, x: number, y: number, z: number, farbe: string, schichtId: string, text: string, fakten: { label: string; wert: string }[], groesse = 1): SzeneTeil =>
  ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, inhalt: { text, fakten, quizFachId: null } });

export function baueExperimente(): SzeneModell {
  return {
    titel: "RED Labor",
    akzent: "#4ade80",
    schichten: [
      { id: "chemie", label: "Chemie", farbe: "#4ade80" },
      { id: "physik", label: "Physik", farbe: "#60a5fa" },
      { id: "biologie", label: "Biologie", farbe: "#f472b6" },
    ],
    teile: [
      T("vulkan", "🌋 Vulkan-Reaktion", -0.55, -0.3, 0.25, "#4ade80", "chemie",
        "Natron und Essig reagieren zu CO₂ — das Gas schäumt sichtbar auf. Säure trifft Base.",
        [{ label: "Reaktion", wert: "Säure + Base" }], 1.1),
      T("kristall", "💎 Kristalle züchten", -0.35, 0.05, -0.15, "#22c55e", "chemie",
        "Gelöstes Salz bildet beim Verdunsten geordnete Kristalle — Geduld macht sie groß.",
        [{ label: "Prozess", wert: "Kristallisation" }], 0.9),
      T("indikator", "🎨 Rotkohl-Indikator", -0.65, 0.25, 0.1, "#16a34a", "chemie",
        "Rotkohlsaft färbt sich je nach pH-Wert — von Rot (sauer) bis Grün (basisch).",
        [{ label: "Zeigt", wert: "pH-Wert" }], 0.85),
      T("pendel", "⏱ Pendel", 0.25, -0.4, 0.2, "#60a5fa", "physik",
        "Ein Pendel schwingt gleichmäßig — die Dauer hängt nur von der Länge ab, nicht vom Gewicht.",
        [{ label: "Abhängig von", wert: "Länge" }], 1),
      T("prisma", "🌈 Prisma", 0.5, -0.1, -0.1, "#3b82f6", "physik",
        "Ein Prisma zerlegt weißes Licht in die Regenbogenfarben — Brechung nach Wellenlänge.",
        [{ label: "Effekt", wert: "Lichtbrechung" }], 0.95),
      T("magnet", "🧲 Magnetismus", 0.2, 0.3, 0.15, "#2563eb", "physik",
        "Magnete ziehen Eisen an und richten Kompassnadeln aus — Feldlinien machen es sichtbar.",
        [{ label: "Pole", wert: "Nord/Süd" }], 0.9),
      T("zelle", "🔬 Zelle unterm Mikroskop", -0.1, 0.45, -0.2, "#f472b6", "biologie",
        "Zellen sind die Bausteine des Lebens — im Mikroskop werden Zellkern und Wände sichtbar.",
        [{ label: "Einheit", wert: "Grundbaustein" }], 1),
      T("keimung", "🌱 Keimung", 0.4, 0.4, -0.25, "#ec4899", "biologie",
        "Eine Bohne keimt mit Wasser, Wärme und Licht — Beobachtung über Tage zeigt Wachstum.",
        [{ label: "Braucht", wert: "Wasser+Licht" }], 0.9),
      T("dichte", "🧊 Dichte-Turm", 0.6, 0.1, 0.2, "#818cf8", "physik",
        "Honig, Wasser und Öl schichten sich nach Dichte — schwerer sinkt, leichter schwimmt oben.",
        [{ label: "Ordnet", wert: "nach Dichte" }], 0.9),
    ],
    hinweis: "RED Lab ist ein schematischer Lern-Explorer — echte Experimente nur mit Aufsicht.",
  };
}
