import type { SzeneModell, SzeneTeil } from "../../../../features/explorer3d/typen";

/* 🚗 RED Garage — Auto-Explorer (schematisch, lehrreich). */

const T = (id: string, label: string, x: number, y: number, z: number, farbe: string, schichtId: string, text: string, fakten: { label: string; wert: string }[], groesse = 1): SzeneTeil =>
  ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, inhalt: { text, fakten, quizFachId: null } });

export function baueAutoModell(): SzeneModell {
  return {
    titel: "RED Garage",
    akzent: "#ef4444",
    schichten: [
      { id: "antrieb", label: "Antrieb", farbe: "#ef4444" },
      { id: "fahrwerk", label: "Fahrwerk", farbe: "#94a3b8" },
      { id: "elektrik", label: "Elektrik", farbe: "#facc15" },
    ],
    teile: [
      T("motor", "🔧 Motor", -0.55, -0.3, 0.3, "#ef4444", "antrieb",
        "Das Herz des Autos — verbrennt Kraftstoff (oder nutzt Strom) und erzeugt Bewegung.",
        [{ label: "Zylinder", wert: "meist 3–6" }], 1.4),
      T("getriebe", "⚙️ Getriebe", -0.3, -0.05, 0.1, "#f97316", "antrieb",
        "Passt Drehzahl und Kraft an — Gänge übersetzen die Motorkraft auf die Räder.",
        [{ label: "Gänge", wert: "5–8" }], 1.1),
      T("auspuff", "💨 Auspuff", -0.7, 0.2, -0.2, "#fb923c", "antrieb",
        "Leitet Abgase ab und reinigt sie im Katalysator; dämpft den Lärm.",
        [{ label: "Bauteil", wert: "Kat + Schalldämpfer" }], 0.9),
      T("reifen", "🛞 Reifen", 0.3, 0.4, 0.35, "#64748b", "fahrwerk",
        "Einziger Kontakt zur Straße — Profil sorgt für Grip, besonders bei Nässe.",
        [{ label: "Profil min.", wert: "1,6 mm" }], 1.1),
      T("bremsen", "🛑 Bremsen", 0.5, 0.15, -0.1, "#dc2626", "fahrwerk",
        "Wandeln Bewegung in Wärme um — Beläge pressen auf die Bremsscheibe.",
        [{ label: "Prinzip", wert: "Reibung" }], 1),
      T("federung", "🌀 Federung", 0.15, 0.35, -0.25, "#94a3b8", "fahrwerk",
        "Dämpft Stöße für Komfort und Bodenhaftung — Federn plus Stoßdämpfer.",
        [{ label: "Aufgabe", wert: "Dämpfung" }], 0.9),
      T("batterie", "🔋 Batterie", 0.4, -0.45, 0.2, "#facc15", "elektrik",
        "Speichert Strom, startet den Motor und versorgt die Elektronik.",
        [{ label: "Spannung", wert: "12 V" }], 1),
      T("oel", "🛢 Öl", -0.1, -0.5, -0.15, "#a16207", "antrieb",
        "Schmiert und kühlt den Motor — regelmäßiger Wechsel verlängert die Lebensdauer.",
        [{ label: "Wechsel", wert: "~15.000 km" }], 0.85),
      T("licht", "💡 Beleuchtung", 0.65, -0.25, -0.2, "#fde047", "elektrik",
        "Scheinwerfer, Blinker und Rücklichter — Sicherheit und Kommunikation im Verkehr.",
        [{ label: "Trend", wert: "LED" }], 0.85),
    ],
    hinweis: "RED Garage ist ein schematischer Lern-Explorer — keine Reparaturanleitung.",
  };
}
