import type { SzeneModell, SzeneTeil } from "../../explorer3d/typen";

/* ============================================================
 * 🌍 RED Earth — schematischer Pseudo-Globus für den Explorer.
 * Kontinente/Städte auf einer Kugel (Kugel-Koordinaten → x/y/z).
 * Deutsche Kurz-Infos je Ort. Lehrreich, nicht kartografisch exakt.
 * ============================================================ */

// Kugel-Punkt aus geografischer Breite/Länge (grob) → Modell-Koordinaten
const K = (id: string, label: string, latDeg: number, lonDeg: number, farbe: string, schichtId: string, text: string, fakten: { label: string; wert: string }[], groesse = 1): SzeneTeil => {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  const x = Math.cos(lat) * Math.sin(lon);
  const y = -Math.sin(lat);
  const z = Math.cos(lat) * Math.cos(lon);
  return { id, label, pos: { x, y, z }, farbe, schichtId, groesse, inhalt: { text, fakten, quizFachId: null } };
};

export function baueGlobusModell(): SzeneModell {
  return {
    titel: "RED Earth",
    akzent: "#34d399",
    schichten: [
      { id: "kontinente", label: "Kontinente", farbe: "#34d399" },
      { id: "staedte", label: "Städte", farbe: "#f59e0b" },
      { id: "natur", label: "Naturwunder", farbe: "#38bdf8" },
    ],
    teile: [
      // Kontinente (grobe Mittelpunkte)
      K("europa", "🇪🇺 Europa", 50, 10, "#34d399", "kontinente",
        "Kleiner, dicht besiedelter Kontinent mit großer sprachlicher und kultureller Vielfalt.",
        [{ label: "Länder", wert: "~44" }], 1.1),
      K("afrika", "🌍 Afrika", 2, 20, "#f97316", "kontinente",
        "Zweitgrößter Kontinent — Wiege der Menschheit, enorme Artenvielfalt und die Sahara.",
        [{ label: "Länder", wert: "54" }], 1.3),
      K("asien", "🌏 Asien", 40, 90, "#eab308", "kontinente",
        "Größter und bevölkerungsreichster Kontinent — vom Himalaya bis zu den Tropen.",
        [{ label: "Bevölkerung", wert: "~4,7 Mrd." }], 1.5),
      K("nordamerika", "🌎 Nordamerika", 45, -100, "#60a5fa", "kontinente",
        "Von der Arktis bis Mittelamerika — Rocky Mountains, Great Lakes und weite Prärien.",
        [{ label: "Länder", wert: "23" }], 1.3),
      K("suedamerika", "🌎 Südamerika", -15, -60, "#22c55e", "kontinente",
        "Heimat des Amazonas-Regenwaldes und der Anden, dem längsten Gebirge der Welt.",
        [{ label: "Anden", wert: "~7.000 km" }], 1.2),
      K("australien", "🦘 Australien", -25, 135, "#f472b6", "kontinente",
        "Kleinster Kontinent und zugleich Insel — einzigartige Tierwelt wie Känguru und Koala.",
        [{ label: "Fläche", wert: "~7,7 Mio. km²" }], 1),
      K("antarktis", "❄️ Antarktis", -80, 0, "#e2e8f0", "kontinente",
        "Der kälteste Kontinent — fast vollständig von Eis bedeckt, ohne feste Bevölkerung.",
        [{ label: "Eisdicke", wert: "bis 4 km" }], 1),
      // Städte
      K("zuerich", "🇨🇭 Zürich", 47.4, 8.5, "#f59e0b", "staedte",
        "Größte Stadt der Schweiz — Finanzzentrum am Zürichsee, hohe Lebensqualität.",
        [{ label: "Land", wert: "Schweiz" }], 0.7),
      K("tokio", "🗼 Tokio", 35.7, 139.7, "#f59e0b", "staedte",
        "Eine der größten Metropolregionen der Welt — Hauptstadt Japans.",
        [{ label: "Region", wert: "~37 Mio." }], 0.75),
      K("newyork", "🗽 New York", 40.7, -74, "#f59e0b", "staedte",
        "Weltmetropole an der US-Ostküste — Wall Street, Freiheitsstatue, Kulturschmelztiegel.",
        [{ label: "Spitzname", wert: "Big Apple" }], 0.75),
      // Naturwunder
      K("amazonas", "🌳 Amazonas", -3, -62, "#38bdf8", "natur",
        "Größter Regenwald der Erde — grüne Lunge des Planeten mit gewaltiger Artenvielfalt.",
        [{ label: "Fläche", wert: "~5,5 Mio. km²" }], 0.85),
      K("himalaya", "🏔 Himalaya", 28, 85, "#38bdf8", "natur",
        "Höchstes Gebirge der Erde mit dem Mount Everest (8.849 m).",
        [{ label: "Everest", wert: "8.849 m" }], 0.85),
      /* ===== Inhalts-Welle L18 (2026-07-19): 6 weitere Orte ===== */
      K("sahara", "🏜 Sahara", 23, 10, "#fbbf24", "natur",
        "Grösste heisse Wüste der Erde — fast so gross wie ganz Europa. Nachts kann es trotz Tageshitze empfindlich kalt werden.",
        [{ label: "Fläche", wert: "~9 Mio. km²" }], 0.9),
      K("barriereriff", "🪸 Great Barrier Reef", -18, 147, "#38bdf8", "natur",
        "Grösstes Korallenriff der Erde vor Australien — das grösste von Lebewesen geschaffene Bauwerk, sogar aus dem All erkennbar.",
        [{ label: "Länge", wert: "~2.300 km" }], 0.85),
      K("nil", "🏞 Nil", 25, 32, "#0ea5e9", "natur",
        "Gilt klassisch als längster Fluss der Erde (mit dem Amazonas im Rekord-Streit) — seine Überschwemmungen machten das alte Ägypten fruchtbar.",
        [{ label: "Länge", wert: "~6.650 km (Richtwert)" }], 0.85),
      K("grandcanyon", "🏜 Grand Canyon", 36, -112, "#f97316", "natur",
        "Vom Colorado River über Millionen Jahre in den Fels gegraben — die Gesteinsschichten sind ein offenes Erdgeschichts-Buch.",
        [{ label: "Tiefe", wert: "bis ~1.800 m" }], 0.85),
      K("london", "🇬🇧 London", 51.5, 0, "#f59e0b", "staedte",
        "Metropole an der Themse — durch Greenwich läuft der Nullmeridian, der Ausgangspunkt aller Längengrade.",
        [{ label: "Besonderheit", wert: "Nullmeridian" }], 0.85),
      K("kapstadt", "🇿🇦 Kapstadt", -34, 18, "#f59e0b", "staedte",
        "Hafenstadt am Fuss des Tafelbergs, nahe der Südspitze Afrikas — wo sich Atlantik und Indischer Ozean begegnen.",
        [{ label: "Wahrzeichen", wert: "Tafelberg" }], 0.85),
    ],
    hinweis: "RED Earth ist ein schematischer Lern-Globus — nicht kartografisch exakt.",
  };
}
