import type { SzeneModell, SzeneTeil } from "../../explorer3d/typen";

/* ============================================================
 * 🏛 RED Galerie — kuratiertes Wissens-Museum als Pseudo-3D-Explorer.
 * Themen-Flügel (Schichten) mit Exponaten (Teile). Deutsche Kurz-Infos.
 * Ergänzt das persönliche Trophäen-Museum (Bereich „museum"), ersetzt es nicht.
 * ============================================================ */

const T = (id: string, label: string, x: number, y: number, z: number, farbe: string, schichtId: string, text: string, fakten: { label: string; wert: string }[], groesse = 1): SzeneTeil =>
  ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, inhalt: { text, fakten, quizFachId: null } });

export function baueAusstellung(): SzeneModell {
  return {
    titel: "RED Galerie",
    akzent: "#e8b339",
    schichten: [
      { id: "dino", label: "Dinosaurier", farbe: "#84cc16" },
      { id: "raumfahrt", label: "Raumfahrt", farbe: "#60a5fa" },
      { id: "kunst", label: "Kunst", farbe: "#f472b6" },
      { id: "technik", label: "Technik", farbe: "#38bdf8" },
      { id: "geschichte", label: "Geschichte", farbe: "#f59e0b" },
    ],
    teile: [
      // Dinosaurier-Flügel
      T("trex", "🦖 T. rex", -0.7, -0.6, 0.2, "#84cc16", "dino",
        "Einer der größten Raubsaurier — lebte vor rund 68 Millionen Jahren in Nordamerika.",
        [{ label: "Länge", wert: "~12 m" }, { label: "Zähne", wert: "bis 30 cm" }], 1.4),
      T("triceratops", "🦕 Triceratops", -0.55, -0.3, -0.2, "#65a30d", "dino",
        "Pflanzenfresser mit drei Hörnern und einem mächtigen Nackenschild zur Verteidigung.",
        [{ label: "Hörner", wert: "3" }], 1.2),
      T("ammonit", "🐚 Ammonit", -0.8, -0.05, 0.1, "#a3e635", "dino",
        "Ausgestorbenes Meerestier mit spiraliger Schale — ein beliebtes Leitfossil.",
        [{ label: "Ausgestorben", wert: "vor ~66 Mio. J." }], 0.7),
      // Raumfahrt-Flügel
      T("apollo", "🚀 Apollo 11", -0.15, -0.65, 0.3, "#60a5fa", "raumfahrt",
        "1969 landeten mit Apollo 11 erstmals Menschen auf dem Mond.",
        [{ label: "Jahr", wert: "1969" }, { label: "Crew", wert: "3" }], 1.1),
      T("sputnik", "🛰 Sputnik", -0.05, -0.35, -0.15, "#3b82f6", "raumfahrt",
        "Der erste künstliche Satellit (1957) — Startschuss des Weltraumzeitalters.",
        [{ label: "Jahr", wert: "1957" }], 0.8),
      T("iss", "🛰 ISS", -0.2, -0.1, 0.25, "#93c5fd", "raumfahrt",
        "Internationale Raumstation — ein bewohntes Labor, das die Erde alle ~90 Minuten umrundet.",
        [{ label: "Höhe", wert: "~400 km" }], 1),
      // Kunst-Flügel
      T("mona", "🖼 Mona Lisa", 0.35, -0.6, 0.2, "#f472b6", "kunst",
        "Weltberühmtes Gemälde von Leonardo da Vinci — bekannt für ihr rätselhaftes Lächeln.",
        [{ label: "Künstler", wert: "da Vinci" }, { label: "um", wert: "1503" }], 1),
      T("statue", "🗽 Skulptur", 0.5, -0.3, -0.1, "#ec4899", "kunst",
        "Bildhauerei formt Stein, Metall oder Ton zu dreidimensionalen Kunstwerken.",
        [{ label: "Material", wert: "Stein/Bronze" }], 0.9),
      T("farbe", "🎨 Farbenlehre", 0.3, -0.02, 0.15, "#f9a8d4", "kunst",
        "Aus drei Grundfarben lassen sich alle weiteren Farbtöne mischen.",
        [{ label: "Grundfarben", wert: "3" }], 0.8),
      // Technik-Flügel
      T("rad", "⚙️ Das Rad", 0.7, -0.55, 0.25, "#38bdf8", "technik",
        "Eine der wichtigsten Erfindungen — ermöglichte Transport, Maschinen und Mühlen.",
        [{ label: "Erfunden", wert: "~3500 v. Chr." }], 1),
      T("dampf", "🚂 Dampfmaschine", 0.8, -0.25, -0.1, "#0ea5e9", "technik",
        "Motor der industriellen Revolution — verwandelte Wärme in Bewegung.",
        [{ label: "18. Jh.", wert: "Industrie" }], 1),
      T("computer", "💻 Computer", 0.62, 0.02, 0.2, "#7dd3fc", "technik",
        "Rechenmaschinen, die aus 0 und 1 die digitale Welt formen.",
        [{ label: "Basis", wert: "Binär 0/1" }], 1),
      // Geschichte-Flügel
      T("pyramide", "🏛 Pyramiden", 0.05, 0.45, 0.2, "#f59e0b", "geschichte",
        "Die Pyramiden von Gizeh sind über 4.500 Jahre alte Grabmäler der Pharaonen.",
        [{ label: "Alter", wert: ">4500 J." }], 1.2),
      T("gutenberg", "📜 Buchdruck", -0.25, 0.55, -0.1, "#fbbf24", "geschichte",
        "Gutenbergs Druck mit beweglichen Lettern (um 1450) machte Wissen für viele zugänglich.",
        [{ label: "um", wert: "1450" }], 0.9),
      T("mauer", "🧱 Mauerfall", 0.3, 0.6, 0.1, "#fcd34d", "geschichte",
        "1989 fiel die Berliner Mauer — ein Wendepunkt der jüngeren Geschichte.",
        [{ label: "Jahr", wert: "1989" }], 0.9),
    ],
    hinweis: "RED Galerie ist ein kuratierter Lern-Explorer — Auswahl exemplarisch.",
  };
}
