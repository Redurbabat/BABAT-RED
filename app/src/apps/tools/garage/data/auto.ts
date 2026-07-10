import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* 🚗 RED Garage — Auto-Explorer als echtes 3D-Modell (Canvas 2D, kein three.js).
 * Karosserie + Kabine + 4 Räder geben die Auto-Silhouette; die Lern-Bauteile
 * (Motor, Getriebe, Bremsen …) sitzen als eigene Körper an plausibler Stelle
 * und öffnen beim Antippen ihr Wissenspanel. */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

export function baueAutoModell(): SzeneModell {
  return {
    titel: "RED Garage",
    akzent: "#ef4444",
    schichten: [
      { id: "karosserie", label: "Karosserie", farbe: "#3b82f6" },
      { id: "antrieb", label: "Antrieb", farbe: "#ef4444" },
      { id: "fahrwerk", label: "Fahrwerk", farbe: "#94a3b8" },
      { id: "elektrik", label: "Elektrik", farbe: "#facc15" },
    ],
    teile: [
      // — Karosserie (gibt die Auto-Form) —
      T("chassis", "🚗 Karosserie", 0, 0.06, 0, "#2563eb", "karosserie",
        { art: "box", masse: { x: 0.9, y: 0.11, z: 0.4 } },
        "Die tragende Struktur (Chassis + Aussenhaut). Schützt Insassen und trägt alle Bauteile.",
        [{ label: "Bauweise", wert: "meist selbsttragend" }], 1.2),
      T("kabine", "🪟 Fahrgastzelle", 0.06, -0.16, 0, "#60a5fa", "karosserie",
        { art: "box", masse: { x: 0.42, y: 0.13, z: 0.33 } },
        "Der Innenraum mit Sitzen und Sicherheitszelle — auf Steifigkeit und Crash-Schutz ausgelegt.",
        [{ label: "Schutz", wert: "Knautschzone + Zelle" }], 1),
      T("motorhaube", "🔺 Motorhaube", -0.62, -0.05, 0, "#3b82f6", "karosserie",
        { art: "box", masse: { x: 0.28, y: 0.04, z: 0.36 } },
        "Deckt den Motorraum ab und lässt sich zur Wartung öffnen.",
        [{ label: "Zugang", wert: "Motor, Öl, Batterie" }], 0.8),
      // — Räder (Zylinder, seitlich stehend) —
      T("rad-vl", "🛞 Rad vorne links", -0.52, 0.3, 0.36, "#334155", "fahrwerk",
        { art: "zylinder", masse: { r: 0.17, h: 0.12 }, dreh: { x: RAD } },
        "Einziger Kontakt zur Strasse — das Profil sorgt für Grip, besonders bei Nässe.",
        [{ label: "Profil min.", wert: "1,6 mm" }], 1),
      T("rad-vr", "🛞 Rad vorne rechts", -0.52, 0.3, -0.36, "#334155", "fahrwerk",
        { art: "zylinder", masse: { r: 0.17, h: 0.12 }, dreh: { x: RAD } },
        "Gelenkt über die Spurstange — Sturz und Spur beeinflussen Verschleiss und Fahrverhalten.",
        [{ label: "gelenkt", wert: "Vorderachse" }], 1),
      T("rad-hl", "🛞 Rad hinten links", 0.55, 0.3, 0.36, "#334155", "fahrwerk",
        { art: "zylinder", masse: { r: 0.17, h: 0.12 }, dreh: { x: RAD } },
        "Überträgt bei Heckantrieb die Kraft auf die Strasse.",
        [{ label: "Reifendruck", wert: "regelmässig prüfen" }], 1),
      T("rad-hr", "🛞 Rad hinten rechts", 0.55, 0.3, -0.36, "#334155", "fahrwerk",
        { art: "zylinder", masse: { r: 0.17, h: 0.12 }, dreh: { x: RAD } },
        "Zusammen mit der Bremse Teil des sicherheitsrelevanten Fahrwerks.",
        [{ label: "Wechsel", wert: "achsweise" }], 1),
      // — Antrieb —
      T("motor", "🔧 Motor", -0.6, 0.02, 0, "#ef4444", "antrieb",
        { art: "box", masse: { x: 0.16, y: 0.1, z: 0.22 } },
        "Das Herz des Autos — verbrennt Kraftstoff oder nutzt Strom und erzeugt Bewegung.",
        [{ label: "Zylinder", wert: "meist 3–6" }], 1.2),
      T("getriebe", "⚙️ Getriebe", -0.28, 0.06, 0, "#f97316", "antrieb",
        { art: "zylinder", masse: { r: 0.1, h: 0.28 }, dreh: { x: RAD } },
        "Passt Drehzahl und Kraft an — Gänge übersetzen die Motorkraft auf die Räder.",
        [{ label: "Gänge", wert: "5–8" }], 1),
      T("auspuff", "💨 Auspuff", 0.7, 0.2, 0.16, "#fb923c", "antrieb",
        { art: "zylinder", masse: { r: 0.05, h: 0.5 }, dreh: { z: RAD } },
        "Leitet Abgase ab und reinigt sie im Katalysator; dämpft den Lärm.",
        [{ label: "Bauteil", wert: "Kat + Schalldämpfer" }], 0.8),
      T("oel", "🛢 Ölwanne", -0.4, 0.16, 0, "#a16207", "antrieb",
        { art: "box", masse: { x: 0.14, y: 0.04, z: 0.16 } },
        "Sammelt und speichert das Motoröl — schmiert und kühlt; regelmässiger Wechsel verlängert die Lebensdauer.",
        [{ label: "Wechsel", wert: "~15.000 km" }], 0.8),
      // — Fahrwerk —
      T("bremsen", "🛑 Bremse", -0.52, 0.3, 0.24, "#dc2626", "fahrwerk",
        { art: "zylinder", masse: { r: 0.09, h: 0.04 }, dreh: { x: RAD } },
        "Wandeln Bewegung in Wärme um — Beläge pressen auf die Bremsscheibe.",
        [{ label: "Prinzip", wert: "Reibung" }], 0.9),
      T("federung", "🌀 Federung", 0.2, 0.2, 0.3, "#94a3b8", "fahrwerk",
        { art: "zylinder", masse: { r: 0.04, h: 0.2 } },
        "Dämpft Stösse für Komfort und Bodenhaftung — Federn plus Stossdämpfer.",
        [{ label: "Aufgabe", wert: "Dämpfung" }], 0.8),
      // — Elektrik —
      T("batterie", "🔋 Batterie", -0.42, -0.02, 0.22, "#facc15", "elektrik",
        { art: "box", masse: { x: 0.1, y: 0.07, z: 0.09 } },
        "Speichert Strom, startet den Motor und versorgt die Elektronik.",
        [{ label: "Spannung", wert: "12 V" }], 0.9),
      T("licht", "💡 Scheinwerfer", -0.88, 0.02, 0.24, "#fde047", "elektrik",
        { art: "kugel", masse: { r: 0.06 } },
        "Scheinwerfer, Blinker und Rücklichter — Sicherheit und Kommunikation im Verkehr.",
        [{ label: "Trend", wert: "LED" }], 0.8),
    ],
    hinweis: "RED Garage ist ein schematischer Lern-Explorer — keine Reparaturanleitung.",
  };
}
