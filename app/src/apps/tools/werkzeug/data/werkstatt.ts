import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* 🔧 RED Workshop — Werkzeug-Explorer als echtes 3D-Modell (Canvas 2D).
 * Werkbank + Werkzeuge als solide Körper; Antippen öffnet das Wissenspanel. */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

/* 🖼 Selbst gezeichnete Werkstatt-Illustration (Lochwand + Werkbank, kein Foto). */
const WERK_SVG = `
<defs>
  <linearGradient id="wand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f3a4a"/><stop offset="1" stop-color="#222a36"/></linearGradient>
  <linearGradient id="holz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b07a3c"/><stop offset="1" stop-color="#7f5222"/></linearGradient>
  <linearGradient id="metall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe5ec"/><stop offset="1" stop-color="#9aa4b1"/></linearGradient>
</defs>
<rect x="16" y="14" width="368" height="168" rx="8" fill="url(#wand)"/>
<g fill="#1b2230">
  ${Array.from({ length: 9 }, (_, r) => Array.from({ length: 20 }, (_, c) => `<circle cx="${34 + c * 17}" cy="${30 + r * 17}" r="1.6"/>`).join("")).join("")}
</g>
<rect x="8" y="188" width="384" height="24" rx="4" fill="url(#holz)" stroke="#5c3a17" stroke-width="1.5"/>
<rect x="8" y="188" width="384" height="6" rx="3" fill="#c98f4c" opacity="0.6"/>
<!-- Hammer -->
<g><rect x="52" y="52" width="8" height="60" rx="3" fill="#8a5a2b"/><rect x="40" y="44" width="34" height="14" rx="3" fill="#3f4653"/><rect x="66" y="44" width="10" height="14" rx="2" fill="#2b313c"/></g>
<!-- Schraubendreher -->
<g><rect x="104" y="42" width="12" height="30" rx="5" fill="#e0a02a"/><rect x="107" y="70" width="6" height="42" rx="2" fill="url(#metall)"/><rect x="108" y="110" width="4" height="8" fill="#6b7481"/></g>
<!-- Zange -->
<g stroke="#b9c2ce" stroke-width="7" fill="none" stroke-linecap="round"><path d="M150,44 L162,86"/><path d="M172,44 L160,86"/></g><rect x="150" y="84" width="22" height="26" rx="6" fill="#d23f3f"/>
<!-- Säge -->
<g><rect x="206" y="52" width="70" height="10" rx="3" fill="#8a5a2b"/><path d="M206,64 L286,64 L286,72 L206,72 Z" fill="url(#metall)"/><path d="M210,72 l6,6 l6,-6 l6,6 l6,-6 l6,6 l6,-6 l6,6 l6,-6 l6,6 l6,-6 l6,6 l6,-6" fill="none" stroke="#9aa4b1" stroke-width="1.5"/></g>
<!-- Bohrmaschine -->
<g><rect x="300" y="46" width="46" height="26" rx="8" fill="#2f9ad6"/><rect x="322" y="70" width="14" height="26" rx="3" fill="#1f6f9e"/><rect x="344" y="52" width="22" height="10" rx="4" fill="#cbd5e1"/><rect x="366" y="54" width="12" height="6" rx="3" fill="#94a3b8"/></g>
<!-- Werkbank-Ablage: Multimeter + Massband + Akkuschrauber -->
<g><rect x="60" y="150" width="40" height="30" rx="5" fill="#7fbf3f"/><rect x="66" y="156" width="28" height="12" rx="2" fill="#0b3d16"/><text x="80" y="166" font-size="8" fill="#7fffa0" text-anchor="middle">V·A·Ω</text></g>
<g><rect x="150" y="150" width="32" height="30" rx="6" fill="#a3d030"/><rect x="176" y="158" width="14" height="8" rx="2" fill="#eab308"/></g>
<g><rect x="250" y="146" width="26" height="34" rx="5" fill="#38bdf8"/><rect x="256" y="180" width="14" height="14" rx="2" fill="#0e7490"/><rect x="272" y="150" width="14" height="8" rx="3" fill="#cbd5e1"/></g>
`;

const WERK_POS: Record<string, { x: number; y: number }> = {
  bank: { x: 50, y: 77 },
  "hammer-kopf": { x: 14, y: 19 }, "hammer-stiel": { x: 14, y: 33 },
  schraubendreher: { x: 27, y: 30 }, zange: { x: 40, y: 33 }, saege: { x: 61, y: 24 },
  bohrmaschine: { x: 83, y: 22 }, bohrer: { x: 93, y: 22 }, schleifer: { x: 90, y: 40 },
  akkuschrauber: { x: 66, y: 62 }, multimeter: { x: 20, y: 63 }, massband: { x: 42, y: 63 },
};

export function baueWerkstatt(): SzeneModell {
  return {
    titel: "RED Workshop",
    akzent: "#f59e0b",
    schichten: [
      { id: "werkbank", label: "Werkbank", farbe: "#a16207" },
      { id: "hand", label: "Handwerkzeug", farbe: "#f59e0b" },
      { id: "elektro", label: "Elektrowerkzeug", farbe: "#38bdf8" },
      { id: "mess", label: "Messgeräte", farbe: "#a3e635" },
    ],
    teile: [
      // — Werkbank (Bühne) —
      T("bank", "🪵 Werkbank", 0, 0.42, 0, "#92400e", "werkbank",
        { art: "box", masse: { x: 0.95, y: 0.03, z: 0.42 } },
        "Die stabile Arbeitsfläche — sauber und aufgeräumt arbeitet es sich sicherer und schneller.",
        [{ label: "Regel", wert: "Ordnung = Sicherheit" }], 1.2),
      // — Handwerkzeug —
      T("hammer-kopf", "🔨 Hammer", -0.72, 0.24, 0.12, "#57534e", "hand",
        { art: "box", masse: { x: 0.06, y: 0.05, z: 0.11 } },
        "Schlägt Nägel ein und formt Material — Kraft durch Hebel und Masse des Kopfes.",
        [{ label: "Prinzip", wert: "Impuls" }], 1),
      T("hammer-stiel", "🪵 Hammerstiel", -0.72, 0.34, 0.12, "#b45309", "hand",
        { art: "zylinder", masse: { r: 0.02, h: 0.2 } },
        "Der Stiel verlängert den Hebel — Holz oder Fiberglas dämpft den Schlag.",
        [{ label: "Material", wert: "Holz/Fiberglas" }], 0.7),
      T("schraubendreher", "🪛 Schraubendreher", -0.42, 0.28, -0.14, "#eab308", "hand",
        { art: "zylinder", masse: { r: 0.02, h: 0.3 }, dreh: { z: RAD * 0.5 } },
        "Überträgt Drehmoment auf Schrauben — Kreuz- (PH) oder Schlitzprofil.",
        [{ label: "Typen", wert: "PH/PZ/Torx" }], 0.9),
      T("zange", "🗜 Zange", -0.16, 0.3, 0.16, "#fbbf24", "hand",
        { art: "box", masse: { x: 0.03, y: 0.02, z: 0.16 } },
        "Greift, hält und schneidet — verlängerter Hebel für mehr Kraft.",
        [{ label: "Hebel", wert: "Kraftverstärkung" }], 0.9),
      T("saege", "🪚 Säge", 0.12, 0.3, -0.16, "#f97316", "hand",
        { art: "box", masse: { x: 0.28, y: 0.005, z: 0.05 } },
        "Trennt Material durch gezahnte Schneide — jeder Zahn trägt einen Span ab.",
        [{ label: "Schnitt", wert: "Zahnung" }], 1),
      // — Elektrowerkzeug —
      T("bohrmaschine", "🔩 Bohrmaschine", 0.42, 0.26, 0.18, "#38bdf8", "elektro",
        { art: "box", masse: { x: 0.12, y: 0.08, z: 0.07 } },
        "Dreht Bohrer mit hoher Drehzahl — Elektromotor treibt das Bohrfutter an.",
        [{ label: "Antrieb", wert: "E-Motor" }], 1.1),
      T("bohrer", "🌀 Bohrer", 0.6, 0.28, 0.18, "#cbd5e1", "elektro",
        { art: "zylinder", masse: { r: 0.012, h: 0.18 }, dreh: { z: RAD } },
        "Das Bohrfutter spannt den Bohrer — Spiralnut führt die Späne aus dem Loch.",
        [{ label: "Wechsel", wert: "Bohrfutter" }], 0.7),
      T("schleifer", "🌀 Winkelschleifer", 0.66, 0.28, -0.16, "#0ea5e9", "elektro",
        { art: "zylinder", masse: { r: 0.1, h: 0.02 }, dreh: { x: RAD } },
        "Glättet und trennt mit rotierender Scheibe — Reibung trägt Material ab. Immer mit Schutzbrille!",
        [{ label: "Wirkung", wert: "Abrasion" }], 1),
      T("akkuschrauber", "🔋 Akkuschrauber", 0.2, 0.28, 0.26, "#7dd3fc", "elektro",
        { art: "box", masse: { x: 0.05, y: 0.09, z: 0.05 } },
        "Schraubt kabellos mit einstellbarem Drehmoment — Akku als Energiequelle.",
        [{ label: "Energie", wert: "Akku" }], 1),
      // — Messgeräte —
      T("multimeter", "📟 Multimeter", -0.05, 0.26, 0.26, "#a3e635", "mess",
        { art: "box", masse: { x: 0.07, y: 0.02, z: 0.11 } },
        "Misst Spannung, Strom und Widerstand — das wichtigste Werkzeug der Elektrik.",
        [{ label: "Misst", wert: "V · A · Ω" }], 0.9),
      T("massband", "📏 Massband", -0.3, 0.28, 0.24, "#84cc16", "mess",
        { art: "box", masse: { x: 0.06, y: 0.04, z: 0.06 } },
        "Misst Längen präzise — Grundlage für sauberes Arbeiten (erst messen, dann schneiden).",
        [{ label: "Regel", wert: "2× messen" }], 0.8),
    ].map((t) => ({ ...t, bild: WERK_POS[t.id] })),
    bildSvg: WERK_SVG,
    bildViewBox: "0 0 400 220",
    hinweis: "RED Workshop ist ein schematischer Lern-Explorer.",
  };
}
