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

/* 🖼 Selbst gezeichnete Auto-Illustration (Seitenansicht, kein Foto/Fremdbild). */
const AUTO_SVG = `
<defs>
  <linearGradient id="karo" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f97070"/><stop offset="0.5" stop-color="#e23b3b"/><stop offset="1" stop-color="#a11d1d"/>
  </linearGradient>
  <linearGradient id="glas" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#dcefff"/><stop offset="1" stop-color="#7fb0d8"/>
  </linearGradient>
  <radialGradient id="reifen" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0.45" stop-color="#2b2b30"/><stop offset="0.75" stop-color="#141417"/><stop offset="1" stop-color="#0a0a0c"/>
  </radialGradient>
  <radialGradient id="felge" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#e7ecf2"/><stop offset="1" stop-color="#8a95a3"/>
  </radialGradient>
</defs>
<ellipse cx="200" cy="200" rx="165" ry="16" fill="#000" opacity="0.32"/>
<path d="M40,158 Q40,140 66,136 L104,132 Q118,102 152,96 L236,95 Q270,100 286,132 L338,140 Q362,146 362,166 L362,180 Q362,188 352,188 L52,188 Q40,188 40,178 Z" fill="url(#karo)" stroke="#7c1414" stroke-width="1.5"/>
<path d="M126,130 Q150,104 176,103 L226,103 Q252,106 262,130 Z" fill="url(#glas)" stroke="#5b8bb0" stroke-width="1.2"/>
<line x1="192" y1="104" x2="192" y2="130" stroke="#5b8bb0" stroke-width="2"/>
<path d="M52,170 L338,170" stroke="#7c1414" stroke-width="1" opacity="0.5"/>
<rect x="200" y="140" width="2.5" height="44" rx="1" fill="#7c1414" opacity="0.6"/>
<rect x="176" y="150" width="16" height="4" rx="2" fill="#2b0d0d" opacity="0.7"/>
<ellipse cx="52" cy="156" rx="9" ry="7" fill="#fff2b0" stroke="#d9b93a" stroke-width="1.2"/>
<ellipse cx="352" cy="156" rx="7" ry="6" fill="#ff7676" stroke="#b02525" stroke-width="1"/>
<g>
  <circle cx="116" cy="188" r="36" fill="url(#reifen)"/>
  <circle cx="116" cy="188" r="19" fill="url(#felge)"/>
  <circle cx="116" cy="188" r="5" fill="#5c6473"/>
  <g stroke="#7c8695" stroke-width="3">
    <line x1="116" y1="171" x2="116" y2="205"/><line x1="99" y1="188" x2="133" y2="188"/>
    <line x1="104" y1="176" x2="128" y2="200"/><line x1="128" y1="176" x2="104" y2="200"/>
  </g>
</g>
<g>
  <circle cx="292" cy="188" r="36" fill="url(#reifen)"/>
  <circle cx="292" cy="188" r="19" fill="url(#felge)"/>
  <circle cx="292" cy="188" r="5" fill="#5c6473"/>
  <g stroke="#7c8695" stroke-width="3">
    <line x1="292" y1="171" x2="292" y2="205"/><line x1="275" y1="188" x2="309" y2="188"/>
    <line x1="280" y1="176" x2="304" y2="200"/><line x1="304" y1="176" x2="280" y2="200"/>
  </g>
</g>
<path d="M158,188 Q116,120 74,164" fill="none" stroke="#7c1414" stroke-width="2" opacity="0.35"/>
`;

const AUTO_POS: Record<string, { x: number; y: number }> = {
  chassis: { x: 50, y: 68 }, kabine: { x: 48, y: 46 }, motorhaube: { x: 27, y: 55 },
  motor: { x: 22, y: 62 }, getriebe: { x: 37, y: 70 }, auspuff: { x: 84, y: 76 }, oel: { x: 30, y: 74 },
  batterie: { x: 24, y: 58 }, licht: { x: 13, y: 65 },
  "rad-vl": { x: 29, y: 76 }, "rad-vr": { x: 29, y: 84 }, "rad-hl": { x: 73, y: 76 }, "rad-hr": { x: 73, y: 84 },
  bremsen: { x: 29, y: 70 }, federung: { x: 70, y: 72 },
};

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
    ].map((t) => ({ ...t, bild: AUTO_POS[t.id] })),
    bildSvg: AUTO_SVG,
    bildViewBox: "0 0 400 240",
    hinweis: "RED Garage ist ein schematischer Lern-Explorer — keine Reparaturanleitung.",
  };
}
