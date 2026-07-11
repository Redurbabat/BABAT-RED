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

/* 🖼 Selbst gezeichnete Auto-Illustration (Seitenansicht, realistisch schattiert,
 * kein Foto/Fremdbild). Metallic-Lack mit Glanzkante, Glas-Reflexe, Alufelgen
 * mit Bremsscheibe, Chromleisten und weichem Bodenschatten. */
const AUTO_SVG = `
<!-- gg Werkstatt-Hintergrund (hinter dem Auto) -->
<defs>
  <linearGradient id="ggWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3444"/><stop offset="1" stop-color="#1c2430"/></linearGradient>
  <linearGradient id="ggFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4150"/><stop offset="1" stop-color="#252b36"/></linearGradient>
  <linearGradient id="ggCart" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2564f"/><stop offset="1" stop-color="#a81f1f"/></linearGradient>
  <linearGradient id="ggDrum" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#256038"/><stop offset="0.5" stop-color="#4fae6a"/><stop offset="1" stop-color="#256038"/></linearGradient>
  <radialGradient id="ggTire" cx="0.4" cy="0.4" r="0.6"><stop offset="0.5" stop-color="#2c2c31"/><stop offset="1" stop-color="#0d0d10"/></radialGradient>
</defs>
<rect x="0" y="0" width="400" height="152" fill="url(#ggWall)"/>
<rect x="0" y="150" width="400" height="90" fill="url(#ggFloor)"/>
<rect x="0" y="148" width="400" height="4" fill="#0f151d" opacity="0.6"/>
<line x1="60" y1="240" x2="150" y2="152" stroke="#5a6472" stroke-width="1" opacity="0.25"/>
<line x1="360" y1="240" x2="250" y2="152" stroke="#5a6472" stroke-width="1" opacity="0.25"/>
<line x1="120" y1="0" x2="120" y2="148" stroke="#38424f" stroke-width="1.5" opacity="0.5"/>
<line x1="280" y1="0" x2="280" y2="148" stroke="#38424f" stroke-width="1.5" opacity="0.5"/>
<!-- Werkzeugwand (Pegboard) -->
<rect x="22" y="12" width="118" height="56" rx="3" fill="#24303c" stroke="#46586b" stroke-width="1.5"/>
<rect x="34" y="22" width="6" height="30" rx="3" fill="#b8c0cc" transform="rotate(18 37 37)"/>
<circle cx="33" cy="24" r="5" fill="none" stroke="#b8c0cc" stroke-width="3"/>
<rect x="66" y="20" width="4" height="30" rx="2" fill="#8a5a2b"/>
<rect x="60" y="18" width="18" height="8" rx="2" fill="#7c8794"/>
<rect x="98" y="20" width="4" height="20" rx="2" fill="#c0c7d0"/>
<rect x="96" y="38" width="8" height="12" rx="3" fill="#e0a83a"/>
<path d="M118,20 L124,44 M128,20 L122,44" stroke="#9aa4b1" stroke-width="3" stroke-linecap="round"/>
<!-- Uhr -->
<circle cx="164" cy="34" r="13" fill="#f4f1e8" stroke="#2b3444" stroke-width="2.5"/>
<line x1="164" y1="34" x2="164" y2="26" stroke="#1c2430" stroke-width="2"/>
<line x1="164" y1="34" x2="170" y2="37" stroke="#1c2430" stroke-width="2"/>
<circle cx="164" cy="34" r="1.6" fill="#c0392b"/>
<!-- Wandschild GARAGE -->
<rect x="186" y="16" width="160" height="28" rx="4" fill="#141b24" stroke="#f2b632" stroke-width="2.4"/>
<text x="266" y="35" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" font-weight="700" letter-spacing="4" fill="#f2b632">GARAGE</text>
<!-- Bodenmarkierung (Parkfeld) -->
<rect x="30" y="206" width="344" height="26" rx="2" fill="none" stroke="#e6b23a" stroke-width="2" stroke-dasharray="10 7" opacity="0.35"/>
<!-- Ölfleck -->
<ellipse cx="210" cy="214" rx="46" ry="9" fill="#0a0a0c" opacity="0.35"/>
<ellipse cx="234" cy="212" rx="10" ry="3" fill="#0a0a0c" opacity="0.3"/>
<!-- Roter Werkzeugwagen (links) -->
<rect x="2" y="150" width="38" height="52" rx="3" fill="url(#ggCart)" stroke="#7d1414" stroke-width="1.2"/>
<rect x="0" y="146" width="42" height="6" rx="2" fill="#c9d1db"/>
<rect x="7" y="158" width="28" height="9" rx="2" fill="#b83030"/><line x1="14" y1="162.5" x2="28" y2="162.5" stroke="#f3d9d9" stroke-width="1.4"/>
<rect x="7" y="170" width="28" height="9" rx="2" fill="#b83030"/><line x1="14" y1="174.5" x2="28" y2="174.5" stroke="#f3d9d9" stroke-width="1.4"/>
<rect x="7" y="182" width="28" height="12" rx="2" fill="#b83030"/><line x1="14" y1="188" x2="28" y2="188" stroke="#f3d9d9" stroke-width="1.4"/>
<circle cx="11" cy="204" r="3" fill="#1a1a1e"/><circle cx="31" cy="204" r="3" fill="#1a1a1e"/>
<!-- Reifenstapel (links) -->
<ellipse cx="60" cy="200" rx="20" ry="7" fill="url(#ggTire)"/><ellipse cx="60" cy="200" rx="8" ry="2.6" fill="#42424a"/>
<ellipse cx="60" cy="190" rx="20" ry="7" fill="url(#ggTire)"/><ellipse cx="60" cy="190" rx="8" ry="2.6" fill="#42424a"/>
<ellipse cx="60" cy="180" rx="20" ry="7" fill="url(#ggTire)"/><ellipse cx="60" cy="180" rx="8" ry="2.6" fill="#42424a"/>
<!-- Ölfass (rechts) -->
<ellipse cx="380" cy="150" rx="15" ry="4.5" fill="#2f6f43"/>
<rect x="365" y="150" width="30" height="54" fill="url(#ggDrum)"/>
<ellipse cx="380" cy="204" rx="15" ry="4.5" fill="#1d4a2c"/>
<line x1="365" y1="164" x2="395" y2="164" stroke="#1d4a2c" stroke-width="2"/>
<line x1="365" y1="190" x2="395" y2="190" stroke="#1d4a2c" stroke-width="2"/>
<rect x="370" y="170" width="20" height="14" rx="1.5" fill="#e8efe6" opacity="0.85"/>
<text x="380" y="180" text-anchor="middle" font-family="Arial, sans-serif" font-size="7" font-weight="700" fill="#2f6f43">OIL</text>
<defs>
  <linearGradient id="karo" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ff9a9a"/><stop offset="0.16" stop-color="#f36b6b"/><stop offset="0.5" stop-color="#df3535"/><stop offset="0.82" stop-color="#b21f1f"/><stop offset="1" stop-color="#7d1414"/>
  </linearGradient>
  <linearGradient id="karoLow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f1a1a"/><stop offset="1" stop-color="#4d0d0d"/></linearGradient>
  <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="glas" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#eaf6ff"/><stop offset="0.5" stop-color="#a9cde8"/><stop offset="1" stop-color="#5f89ad"/></linearGradient>
  <radialGradient id="reifen" cx="0.42" cy="0.4" r="0.62"><stop offset="0.5" stop-color="#33333a"/><stop offset="0.78" stop-color="#17171b"/><stop offset="1" stop-color="#070709"/></radialGradient>
  <radialGradient id="alu" cx="0.4" cy="0.36" r="0.7"><stop offset="0" stop-color="#f4f7fb"/><stop offset="0.55" stop-color="#c2cad6"/><stop offset="1" stop-color="#6c7683"/></radialGradient>
  <radialGradient id="disc" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#9aa2ad"/><stop offset="1" stop-color="#4c525c"/></radialGradient>
  <radialGradient id="lampe" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stop-color="#ffffff"/><stop offset="0.4" stop-color="#fff4c0"/><stop offset="1" stop-color="#d7b23a"/></radialGradient>
  <filter id="weich" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
</defs>
<ellipse cx="204" cy="202" rx="168" ry="15" fill="#000" opacity="0.34" filter="url(#weich)"/>
<!-- Karosserie-Unterschatten -->
<path d="M40,168 C40,150 48,146 60,144 L300,138 C340,142 356,150 358,164 L358,182 C358,187 354,189 348,189 L52,189 C44,189 40,185 40,178 Z" fill="url(#karoLow)"/>
<!-- Hauptkarosserie -->
<path d="M40,166 C40,149 49,145 61,143 L104,139 C112,137 116,135 122,132 L150,103 C158,96 166,93 178,92 L240,92 C257,93 267,99 275,112 L300,137 C341,141 356,150 358,163 L358,172 C358,177 354,179 349,179 L51,179 C44,179 40,176 40,170 Z" fill="url(#karo)" stroke="#6f1212" stroke-width="1.4"/>
<!-- Glanzkante oben -->
<path d="M126,128 L152,102 C160,95 168,93 178,92.5 L240,92.5 C252,93.4 260,97 267,107" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0.5"/>
<!-- Sicke / Character-Line -->
<path d="M62,150 L300,150" stroke="#fff" stroke-width="1.4" opacity="0.28"/>
<path d="M62,153 L300,153" stroke="#5c0f0f" stroke-width="1.2" opacity="0.4"/>
<!-- Fenster (Greenhouse) mit Reflex -->
<path d="M130,130 L153,105 C160,99 167,97 177,97 L235,97 C247,98 253,102 259,111 L270,130 Z" fill="url(#glas)" stroke="#3f6484" stroke-width="1.4"/>
<path d="M138,128 L156,106 L176,124 Z" fill="#fff" opacity="0.28"/>
<path d="M198,100 L214,100 L228,128 L212,128 Z" fill="#fff" opacity="0.16"/>
<!-- B-Säule + Chromrahmen -->
<rect x="196" y="99" width="5" height="31" rx="1" fill="#2b3a47"/>
<path d="M130,131 L270,131" stroke="#dfe7ee" stroke-width="2" opacity="0.85"/>
<!-- Türspalt + Griff -->
<path d="M204,132 L204,178" stroke="#5c0f0f" stroke-width="1.4" opacity="0.6"/>
<rect x="176" y="146" width="18" height="5" rx="2.5" fill="#e8edf2" stroke="#9aa4b1" stroke-width="0.6"/>
<!-- Seitenspiegel -->
<path d="M126,120 q-10,-2 -12,8 q10,3 14,-2 Z" fill="#c0322f"/>
<!-- Schweller (dunkel) -->
<rect x="70" y="172" width="266" height="9" rx="3" fill="#2a0c0c" opacity="0.55"/>
<!-- Scheinwerfer + Rücklicht -->
<g><ellipse cx="50" cy="150" rx="11" ry="9" fill="url(#lampe)" stroke="#c79f2c" stroke-width="1.2"/><ellipse cx="50" cy="150" rx="4" ry="3.4" fill="#fff"/></g>
<rect x="344" y="142" width="14" height="12" rx="3" fill="#ff5a5a" stroke="#a11d1d" stroke-width="1"/><rect x="346" y="145" width="10" height="3" rx="1" fill="#ffd0d0"/>
<!-- Radkästen (Schatten) -->
<path d="M150,181 A38,38 0 0 0 74,178" fill="#1a0606" opacity="0.5"/>
<path d="M330,181 A38,38 0 0 0 254,178" fill="#1a0606" opacity="0.5"/>
${[116, 300].map((cx) => `
  <g>
    <circle cx="${cx}" cy="184" r="37" fill="url(#reifen)"/>
    ${Array.from({ length: 28 }, (_, i) => { const a = (Math.PI * 2 * i) / 28; return `<line x1="${(cx + Math.cos(a) * 34).toFixed(1)}" y1="${(184 + Math.sin(a) * 34).toFixed(1)}" x2="${(cx + Math.cos(a) * 37).toFixed(1)}" y2="${(184 + Math.sin(a) * 37).toFixed(1)}" stroke="#000" stroke-width="1.4" opacity="0.55"/>`; }).join("")}
    <circle cx="${cx}" cy="184" r="37" fill="none" stroke="#050507" stroke-width="2"/>
    <circle cx="${cx}" cy="184" r="28" fill="#0d0d11"/>
    <circle cx="${cx}" cy="184" r="26" fill="url(#disc)"/>
    <circle cx="${cx}" cy="184" r="22" fill="url(#alu)"/>
    ${Array.from({ length: 6 }, (_, i) => { const a = (Math.PI * 2 * i) / 6; return `<path d="M${cx},184 L${(cx + Math.cos(a) * 21).toFixed(1)},${(184 + Math.sin(a) * 21).toFixed(1)} L${(cx + Math.cos(a + 0.28) * 20).toFixed(1)},${(184 + Math.sin(a + 0.28) * 20).toFixed(1)} Z" fill="#eef2f7" stroke="#8a95a3" stroke-width="0.6"/>`; }).join("")}
    ${Array.from({ length: 5 }, (_, i) => { const a = (Math.PI * 2 * i) / 5 - 0.4; return `<circle cx="${(cx + Math.cos(a) * 10).toFixed(1)}" cy="${(184 + Math.sin(a) * 10).toFixed(1)}" r="1.6" fill="#8a95a3"/>`; }).join("")}
    <circle cx="${cx}" cy="184" r="6.5" fill="#5c6473" stroke="#cdd4dc" stroke-width="1.4"/>
    <circle cx="${(cx - 2).toFixed(0)}" cy="181" r="2" fill="#fff" opacity="0.6"/>
    <circle cx="${(cx - 9).toFixed(0)}" cy="176" r="8" fill="#fff" opacity="0.12"/>
  </g>`).join("")}
<!-- Kühlergrill + Frontstossstange -->
<g><rect x="40" y="160" width="15" height="15" rx="3" fill="#1c1c22"/>${Array.from({ length: 4 }, (_, i) => `<line x1="41" y1="${163 + i * 3}" x2="54" y2="${163 + i * 3}" stroke="#4a4a54" stroke-width="1"/>`).join("")}</g>
<rect x="40" y="176" width="24" height="6" rx="3" fill="#2a2a30"/>
<!-- Tankdeckel -->
<circle cx="330" cy="150" r="4" fill="none" stroke="#7c1414" stroke-width="1" opacity="0.6"/>
<!-- Antenne (Haifisch) -->
<path d="M258,92 q6,-2 10,4 q-6,1 -10,-1 Z" fill="#8f1a1a"/>
<!-- Auspuff-Endrohr + Abgas-Puff -->
<ellipse cx="360" cy="180" rx="4" ry="3" fill="#3a3a40" stroke="#c9ced6" stroke-width="1.2"/>
<g fill="#9aa4b1"><circle class="red-puff" cx="368" cy="180" r="3"/><circle class="red-puff2" cx="368" cy="179" r="4"/></g>
<!-- Lack-Reflex-Streifen -->
<path d="M70,142 L300,138" stroke="url(#sheen)" stroke-width="3" opacity="0.7"/>
<!-- gg Vordergrund-Kleinkram (vor dem Auto) -->
<!-- Wagenheber -->
<rect x="196" y="196" width="16" height="12" rx="2" fill="#2b6cb0"/>
<rect x="201" y="186" width="6" height="12" fill="#4a5568"/>
<circle cx="204" cy="185" r="3" fill="#718096"/>
<!-- Warnkegel links -->
<rect x="160" y="203" width="16" height="4" rx="1.5" fill="#d96a12"/>
<path d="M164,204 L172,204 L169.5,186 L166.5,186 Z" fill="#f07a1e" stroke="#c85a10" stroke-width="0.8"/>
<rect x="165" y="192" width="6" height="3" fill="#fff" opacity="0.9"/>
<!-- Warnkegel rechts -->
<rect x="342" y="203" width="16" height="4" rx="1.5" fill="#d96a12"/>
<path d="M346,204 L354,204 L351.5,186 L348.5,186 Z" fill="#f07a1e" stroke="#c85a10" stroke-width="0.8"/>
<rect x="347" y="192" width="6" height="3" fill="#fff" opacity="0.9"/>
`;

const AUTO_POS: Record<string, { x: number; y: number }> = {
  chassis: { x: 50, y: 68 }, kabine: { x: 48, y: 46 }, motorhaube: { x: 27, y: 55 },
  motor: { x: 22, y: 62 }, getriebe: { x: 37, y: 70 }, auspuff: { x: 84, y: 76 }, oel: { x: 30, y: 74 },
  batterie: { x: 24, y: 58 }, licht: { x: 13, y: 65 },
  "rad-vl": { x: 29, y: 76 }, "rad-vr": { x: 29, y: 84 }, "rad-hl": { x: 73, y: 76 }, "rad-hr": { x: 73, y: 84 },
  bremsen: { x: 29, y: 70 }, federung: { x: 70, y: 72 },
  werkzeugwagen: { x: 5, y: 73 }, reifenstapel: { x: 15, y: 79 }, oelfass: { x: 95, y: 74 },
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
        [{ label: "Bauweise", wert: "meist selbsttragend" }, { label: "Material", wert: "Stahl + Alu" }], 1.2),
      T("kabine", "🪟 Fahrgastzelle", 0.06, -0.16, 0, "#60a5fa", "karosserie",
        { art: "box", masse: { x: 0.42, y: 0.13, z: 0.33 } },
        "Der Innenraum mit Sitzen und Sicherheitszelle — auf Steifigkeit und Crash-Schutz ausgelegt.",
        [{ label: "Schutz", wert: "Knautschzone + Zelle" }, { label: "Airbags", wert: "Front + Seite" }], 1),
      T("motorhaube", "🔺 Motorhaube", -0.62, -0.05, 0, "#3b82f6", "karosserie",
        { art: "box", masse: { x: 0.28, y: 0.04, z: 0.36 } },
        "Deckt den Motorraum ab und lässt sich zur Wartung öffnen.",
        [{ label: "Zugang", wert: "Motor, Öl, Batterie" }, { label: "Dämmung", wert: "Schall + Hitze" }], 0.8),
      // — Räder (Zylinder, seitlich stehend) —
      T("rad-vl", "🛞 Rad vorne links", -0.52, 0.3, 0.36, "#334155", "fahrwerk",
        { art: "zylinder", masse: { r: 0.17, h: 0.12 }, dreh: { x: RAD } },
        "Einziger Kontakt zur Strasse — das Profil sorgt für Grip, besonders bei Nässe.",
        [{ label: "Profil min.", wert: "1,6 mm" }, { label: "Aufbau", wert: "Gummi + Karkasse" }], 1),
      T("rad-vr", "🛞 Rad vorne rechts", -0.52, 0.3, -0.36, "#334155", "fahrwerk",
        { art: "zylinder", masse: { r: 0.17, h: 0.12 }, dreh: { x: RAD } },
        "Gelenkt über die Spurstange — Sturz und Spur beeinflussen Verschleiss und Fahrverhalten.",
        [{ label: "gelenkt", wert: "Vorderachse" }, { label: "Verschleiss", wert: "aussen zuerst" }], 1),
      T("rad-hl", "🛞 Rad hinten links", 0.55, 0.3, 0.36, "#334155", "fahrwerk",
        { art: "zylinder", masse: { r: 0.17, h: 0.12 }, dreh: { x: RAD } },
        "Überträgt bei Heckantrieb die Kraft auf die Strasse.",
        [{ label: "Reifendruck", wert: "regelmässig prüfen" }, { label: "Achse", wert: "Hinterachse" }], 1),
      T("rad-hr", "🛞 Rad hinten rechts", 0.55, 0.3, -0.36, "#334155", "fahrwerk",
        { art: "zylinder", masse: { r: 0.17, h: 0.12 }, dreh: { x: RAD } },
        "Zusammen mit der Bremse Teil des sicherheitsrelevanten Fahrwerks.",
        [{ label: "Wechsel", wert: "achsweise" }, { label: "Auswuchten", wert: "gegen Unwucht" }], 1),
      // — Antrieb —
      T("motor", "🔧 Motor", -0.6, 0.02, 0, "#ef4444", "antrieb",
        { art: "box", masse: { x: 0.16, y: 0.1, z: 0.22 } },
        "Das Herz des Autos — verbrennt Kraftstoff oder nutzt Strom und erzeugt Bewegung.",
        [{ label: "Zylinder", wert: "meist 3–6" }, { label: "Kühlung", wert: "Wasser/Öl" }], 1.2),
      T("getriebe", "⚙️ Getriebe", -0.28, 0.06, 0, "#f97316", "antrieb",
        { art: "zylinder", masse: { r: 0.1, h: 0.28 }, dreh: { x: RAD } },
        "Passt Drehzahl und Kraft an — Gänge übersetzen die Motorkraft auf die Räder.",
        [{ label: "Gänge", wert: "5–8" }, { label: "Arten", wert: "Schalt / Automatik" }], 1),
      T("auspuff", "💨 Auspuff", 0.7, 0.2, 0.16, "#fb923c", "antrieb",
        { art: "zylinder", masse: { r: 0.05, h: 0.5 }, dreh: { z: RAD } },
        "Leitet Abgase ab und reinigt sie im Katalysator; dämpft den Lärm.",
        [{ label: "Bauteil", wert: "Kat + Schalldämpfer" }, { label: "Material", wert: "meist Edelstahl" }], 0.8),
      T("oel", "🛢 Ölwanne", -0.4, 0.16, 0, "#a16207", "antrieb",
        { art: "box", masse: { x: 0.14, y: 0.04, z: 0.16 } },
        "Sammelt und speichert das Motoröl — schmiert und kühlt; regelmässiger Wechsel verlängert die Lebensdauer.",
        [{ label: "Wechsel", wert: "~15.000 km" }, { label: "Kontrolle", wert: "Ölstand am Peilstab" }], 0.8),
      // — Fahrwerk —
      T("bremsen", "🛑 Bremse", -0.52, 0.3, 0.24, "#dc2626", "fahrwerk",
        { art: "zylinder", masse: { r: 0.09, h: 0.04 }, dreh: { x: RAD } },
        "Wandeln Bewegung in Wärme um — Beläge pressen auf die Bremsscheibe.",
        [{ label: "Prinzip", wert: "Reibung" }, { label: "Wartung", wert: "Beläge tauschen" }], 0.9),
      T("federung", "🌀 Federung", 0.2, 0.2, 0.3, "#94a3b8", "fahrwerk",
        { art: "zylinder", masse: { r: 0.04, h: 0.2 } },
        "Dämpft Stösse für Komfort und Bodenhaftung — Federn plus Stossdämpfer.",
        [{ label: "Aufgabe", wert: "Dämpfung" }, { label: "Wirkung", wert: "mehr Bodenhaftung" }], 0.8),
      // — Elektrik —
      T("batterie", "🔋 Batterie", -0.42, -0.02, 0.22, "#facc15", "elektrik",
        { art: "box", masse: { x: 0.1, y: 0.07, z: 0.09 } },
        "Speichert Strom, startet den Motor und versorgt die Elektronik.",
        [{ label: "Spannung", wert: "12 V" }, { label: "Lebensdauer", wert: "etwa 4–6 Jahre" }], 0.9),
      T("licht", "💡 Scheinwerfer", -0.88, 0.02, 0.24, "#fde047", "elektrik",
        { art: "kugel", masse: { r: 0.06 } },
        "Scheinwerfer, Blinker und Rücklichter — Sicherheit und Kommunikation im Verkehr.",
        [{ label: "Trend", wert: "LED" }, { label: "Pflicht", wert: "Abblend + Rücklicht" }], 0.8),
      // — Werkstatt-Umgebung (Lernpunkte auf Hintergrund-Objekten) —
      T("werkzeugwagen", "🧰 Werkzeugwagen", -0.92, 0.24, 0.5, "#94a3b8", "fahrwerk",
        { art: "box", masse: { x: 0.09, y: 0.13, z: 0.08 } },
        "Rollbarer Werkstattwagen mit mehreren Schubladen — hält das Werkzeug sortiert und griffbereit.",
        [{ label: "Nutzen", wert: "Ordnung + Mobilität" }, { label: "Schubladen", wert: "meist mehrere" }], 0.8),
      T("reifenstapel", "🛞 Reifenstapel", -0.74, 0.28, 0.56, "#334155", "fahrwerk",
        { art: "zylinder", masse: { r: 0.12, h: 0.14 }, dreh: { x: RAD } },
        "Eingelagerte Ersatz- oder Saisonreifen — liegend gestapelt, damit sie sich nicht verformen.",
        [{ label: "Lagerung", wert: "kühl + trocken" }, { label: "Alter", wert: "DOT-Nummer beachten" }], 0.8),
      T("oelfass", "🛢 Ölfass", 0.9, 0.2, 0.5, "#f97316", "antrieb",
        { art: "zylinder", masse: { r: 0.1, h: 0.15 } },
        "Vorrat an Motor- oder Getriebeöl — Altöl gehört zur fachgerechten Entsorgung getrennt gesammelt.",
        [{ label: "Fassungsvermögen", wert: "meist 60–208 l" }, { label: "Inhalt", wert: "Motor- / Getriebeöl" }], 0.9),
    ].map((t) => ({ ...t, bild: AUTO_POS[t.id] })),
    bildSvg: AUTO_SVG,
    bildViewBox: "0 0 400 240",
    hinweis: "RED Garage ist ein schematischer Lern-Explorer — keine Reparaturanleitung.",
  };
}
