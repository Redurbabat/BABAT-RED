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

/* 🖼 Selbst gezeichnete Werkstatt-Illustration (Lochwand + Werkbank, realistisch
 * schattiert mit Metall-/Holz-Verläufen und Glanzlichtern, kein Foto). */
const WERK_SVG = `
<defs>
  <linearGradient id="wand" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#37455a"/><stop offset="1" stop-color="#1e2632"/></linearGradient>
  <linearGradient id="holz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98a48"/><stop offset="0.5" stop-color="#a56f30"/><stop offset="1" stop-color="#734a1e"/></linearGradient>
  <linearGradient id="metall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7fb"/><stop offset="0.5" stop-color="#c3cbd6"/><stop offset="1" stop-color="#8a95a3"/></linearGradient>
  <linearGradient id="chrom" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="0.5" stop-color="#aeb8c4"/><stop offset="0.55" stop-color="#7c8794"/><stop offset="1" stop-color="#cdd4dc"/></linearGradient>
  <radialGradient id="griffrot" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#ff6b6b"/><stop offset="1" stop-color="#b02525"/></radialGradient>
  <radialGradient id="griffblau" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#67c7f5"/><stop offset="1" stop-color="#1f6f9e"/></radialGradient>
  <filter id="tsh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1.5" dy="3" stdDeviation="2.2" flood-color="#000" flood-opacity="0.45"/></filter>
</defs>
<rect x="16" y="14" width="368" height="168" rx="8" fill="url(#wand)"/>
<g fill="#141b26">${Array.from({ length: 9 }, (_, r) => Array.from({ length: 20 }, (_, c) => `<circle cx="${34 + c * 17}" cy="${30 + r * 17}" r="1.7"/>`).join("")).join("")}</g>
<g fill="#3a475a" opacity="0.6">${Array.from({ length: 9 }, (_, r) => Array.from({ length: 20 }, (_, c) => `<circle cx="${34 + c * 17}" cy="${28.5 + r * 17}" r="1.7"/>`).join("")).join("")}</g>
<rect x="8" y="188" width="384" height="26" rx="4" fill="url(#holz)" stroke="#5c3a17" stroke-width="1.5"/>
<rect x="8" y="188" width="384" height="5" rx="2" fill="#e2b072" opacity="0.7"/>
<g stroke="#7a501f" stroke-width="1" opacity="0.35">${Array.from({ length: 7 }, (_, i) => `<line x1="${30 + i * 52}" y1="193" x2="${44 + i * 52}" y2="212"/>`).join("")}</g>
<g filter="url(#tsh)">
  <!-- Hammer -->
  <g><rect x="51" y="50" width="9" height="62" rx="4" fill="url(#holz)"/><rect x="52" y="50" width="3" height="62" fill="#e2b072" opacity="0.5"/><path d="M38,42 h30 a4,4 0 0 1 4,4 v10 a4,4 0 0 1 -4,4 h-30 Z" fill="#4a5361"/><rect x="66" y="42" width="12" height="18" rx="2" fill="#2b313c"/><rect x="40" y="44" width="26" height="4" rx="2" fill="#6b7481" opacity="0.7"/></g>
  <!-- Schraubendreher -->
  <g><rect x="103" y="40" width="14" height="32" rx="6" fill="url(#griffrot)"/><rect x="106" y="43" width="3" height="26" fill="#fff" opacity="0.4"/><rect x="107" y="70" width="6" height="44" rx="2" fill="url(#chrom)"/><rect x="108" y="112" width="4" height="8" fill="#556"/></g>
  <!-- Zange -->
  <g><path d="M150,46 L161,88 M172,46 L161,88" stroke="url(#chrom)" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="150" y="84" width="10" height="28" rx="5" fill="url(#griffrot)"/><rect x="162" y="84" width="10" height="28" rx="5" fill="url(#griffrot)"/></g>
  <!-- Säge -->
  <g><rect x="205" y="50" width="72" height="12" rx="4" fill="url(#holz)"/><rect x="206" y="51" width="70" height="3" fill="#e2b072" opacity="0.5"/><path d="M206,64 L288,64 L288,73 L206,73 Z" fill="url(#metall)"/><path d="M208,73 ${Array.from({ length: 20 }, () => `l4,5 l4,-5`).join(" ")}" fill="none" stroke="#7c8694" stroke-width="1.4"/></g>
  <!-- Bohrmaschine -->
  <g><rect x="298" y="44" width="50" height="28" rx="9" fill="url(#griffblau)"/><rect x="302" y="47" width="40" height="4" rx="2" fill="#fff" opacity="0.35"/><rect x="320" y="70" width="16" height="28" rx="4" fill="#1a5f88"/><rect x="346" y="52" width="22" height="11" rx="5" fill="url(#chrom)"/><rect x="368" y="54" width="12" height="6" rx="3" fill="#8a95a3"/></g>
</g>
<!-- Werkbank-Ablage -->
<g filter="url(#tsh)">
  <g><rect x="58" y="148" width="42" height="32" rx="5" fill="#84c743"/><rect x="60" y="150" width="38" height="4" fill="#a8e06a" opacity="0.7"/><rect x="65" y="156" width="28" height="13" rx="2" fill="#08351a"/><text x="79" y="166" font-size="8" fill="#7dffa0" text-anchor="middle" font-family="monospace">V·A·Ω</text><circle cx="70" cy="175" r="2.4" fill="#0b3d16"/><circle cx="88" cy="175" r="2.4" fill="#0b3d16"/></g>
  <g><rect x="148" y="148" width="34" height="32" rx="7" fill="#a3d030"/><rect x="150" y="150" width="30" height="4" fill="#c7e85a" opacity="0.7"/><rect x="176" y="156" width="14" height="9" rx="2" fill="#eab308"/><circle cx="165" cy="166" r="7" fill="#eab308" opacity="0.5"/></g>
  <g><rect x="248" y="144" width="28" height="36" rx="5" fill="url(#griffblau)"/><rect x="250" y="147" width="24" height="4" fill="#fff" opacity="0.3"/><rect x="254" y="180" width="16" height="16" rx="2" fill="#0e7490"/><rect x="270" y="148" width="16" height="9" rx="3" fill="url(#chrom)"/></g>
</g>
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
