import type { SzeneModell, SzeneTeil } from "../../explorer3d/typen";

/* ============================================================
 * 🚀 RED Space — schematisches Sonnensystem für den Explorer.
 * Planeten grob nach Bahn angeordnet (nicht maßstabsgetreu). Deutsche
 * Kurz-Infos + „Missionen" (Quiz aus den Lernkarten). Lehrreich, nicht exakt.
 * ============================================================ */

const T = (id: string, label: string, x: number, y: number, z: number, farbe: string, schichtId: string, text: string, fakten: { label: string; wert: string }[], groesse = 1): SzeneTeil =>
  ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, inhalt: { text, fakten, quizFachId: null } });

export function baueSonnensystemModell(): SzeneModell {
  return {
    titel: "RED Space",
    akzent: "#fbbf24",
    schichten: [
      { id: "stern", label: "Stern", farbe: "#fbbf24" },
      { id: "innere", label: "Innere Planeten", farbe: "#f97316" },
      { id: "aeussere", label: "Äußere Planeten", farbe: "#60a5fa" },
      { id: "klein", label: "Zwerge & Monde", farbe: "#94a3b8" },
    ],
    teile: [
      T("sonne", "☀️ Sonne", 0, 0, 0, "#fbbf24", "stern",
        "Unser Stern: eine glühende Gaskugel, die 99,8 % der Masse des Sonnensystems ausmacht und alles durch ihre Schwerkraft bindet.",
        [{ label: "Kerntemperatur", wert: "~15 Mio. °C" }, { label: "Alter", wert: "~4,6 Mrd. Jahre" }], 2),
      T("merkur", "☿ Merkur", -0.28, 0.02, 0.06, "#a3a3a3", "innere",
        "Kleinster Planet und der Sonne am nächsten — extreme Temperaturunterschiede zwischen Tag und Nacht.",
        [{ label: "Umlauf", wert: "88 Tage" }, { label: "Monde", wert: "0" }], 0.6),
      T("venus", "♀ Venus", -0.44, -0.05, -0.1, "#eab308", "innere",
        "Heißester Planet durch einen extremen Treibhauseffekt — dichte CO₂-Atmosphäre.",
        [{ label: "Oberfläche", wert: "~465 °C" }, { label: "Monde", wert: "0" }], 0.85),
      T("erde", "🌍 Erde", -0.6, 0.04, 0.12, "#3b82f6", "innere",
        "Unser Heimatplanet — der einzige bekannte Ort mit flüssigem Wasser und Leben.",
        [{ label: "Umlauf", wert: "365 Tage" }, { label: "Monde", wert: "1" }], 0.9),
      T("mars", "♂ Mars", -0.76, -0.03, -0.08, "#ef4444", "innere",
        "Der rote Planet — Rost (Eisenoxid) färbt den Boden. Ziel künftiger bemannter Missionen.",
        [{ label: "Tag", wert: "~24,6 h" }, { label: "Monde", wert: "2" }], 0.75),
      T("jupiter", "🪐 Jupiter", 0.34, 0.06, 0.2, "#f59e0b", "aeussere",
        "Größter Planet — ein Gasriese mit dem „Großen Roten Fleck“, einem Sturm größer als die Erde.",
        [{ label: "Monde", wert: "95+" }, { label: "Durchmesser", wert: "11× Erde" }], 1.6),
      T("saturn", "💫 Saturn", 0.54, -0.06, -0.15, "#fcd34d", "aeussere",
        "Berühmt für sein prächtiges Ringsystem aus Eis und Gestein.",
        [{ label: "Ringe", wert: "tausende" }, { label: "Monde", wert: "140+" }], 1.4),
      T("uranus", "🔵 Uranus", 0.72, 0.05, 0.1, "#67e8f9", "aeussere",
        "Ein Eisriese, der „auf der Seite liegt“ — seine Achse ist fast 90° gekippt.",
        [{ label: "Achsneigung", wert: "~98°" }, { label: "Monde", wert: "27+" }], 1.1),
      T("neptun", "🌀 Neptun", 0.86, -0.04, -0.12, "#3b82f6", "aeussere",
        "Fernster Planet — stürmische Winde bis 2.000 km/h in einer tiefblauen Atmosphäre.",
        [{ label: "Umlauf", wert: "165 Jahre" }, { label: "Monde", wert: "14+" }], 1.1),
      T("mond", "🌕 Mond", -0.6, 0.2, 0.05, "#e5e7eb", "klein",
        "Der Erdtrabant — beeinflusst Ebbe und Flut. Auf ihm standen bislang zwölf Menschen.",
        [{ label: "Distanz", wert: "~384.000 km" }], 0.5),
      T("pluto", "❄️ Pluto", 1.0, 0.08, 0.08, "#cbd5e1", "klein",
        "Zwergplanet am Rand des Sonnensystems — seit 2006 nicht mehr als „echter“ Planet gezählt.",
        [{ label: "Status", wert: "Zwergplanet" }], 0.45),
      /* ===== Inhalts-Welle L17 (2026-07-19): 4 weitere Stationen ===== */
      T("europa", "🧊 Europa (Jupitermond)", 0.05, 0.22, -0.12, "#bae6fd", "klein",
        "Unter seinem kilometerdicken Eispanzer liegt vermutlich ein riesiger Ozean aus flüssigem Wasser — einer der spannendsten Orte für die Suche nach Leben.",
        [{ label: "Besonderheit", wert: "Ozean unter Eis" }], 0.5),
      T("titan", "🟠 Titan (Saturnmond)", 0.4, 0.24, 0.1, "#fdba74", "klein",
        "Der einzige Mond mit dichter Atmosphäre — auf ihm regnet flüssiges Methan und bildet Seen und Flüsse.",
        [{ label: "Atmosphäre", wert: "dichter als die der Erde" }], 0.55),
      T("asteroiden", "🪨 Asteroidengürtel", -0.85, -0.06, -0.05, "#a8a29e", "klein",
        "Millionen Gesteinsbrocken zwischen Mars und Jupiter — Überreste aus der Entstehungszeit des Sonnensystems, kein zerbrochener Planet.",
        [{ label: "Lage", wert: "zwischen Mars & Jupiter" }], 0.6),
      T("komet", "☄️ Komet", 0.75, -0.25, 0.15, "#93c5fd", "klein",
        "Schmutziger Schneeball aus Eis und Staub — nähert er sich der Sonne, verdampft Eis und bildet den berühmten Schweif, der immer von der Sonne weg zeigt.",
        [{ label: "Schweif", wert: "zeigt von der Sonne weg" }], 0.5),
    ],
    hinweis: "RED Space ist ein schematischer Lern-Explorer — nicht maßstabsgetreu.",
  };
}
