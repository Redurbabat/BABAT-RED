import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* 🤖 RED Robotics — Roboter-Explorer als echtes 3D-Modell (Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

/* 🖼 Selbst gezeichnete Roboter-Illustration (Frontansicht, realistisch schattiert,
 * metallischer Look mit Glanzlichtern, leuchtenden Augen und Fugen, kein Foto). */
const ROBO_SVG = `
<defs>
  <linearGradient id="rmet" x1="0" y1="0" x2="0.5" y2="1"><stop offset="0" stop-color="#f4f8fc"/><stop offset="0.5" stop-color="#c8d1dc"/><stop offset="1" stop-color="#7c8794"/></linearGradient>
  <linearGradient id="rtor" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#d3dbe4"/><stop offset="0.55" stop-color="#a3aeba"/><stop offset="1" stop-color="#6b7682"/></linearGradient>
  <radialGradient id="auge" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#ffffff"/><stop offset="0.4" stop-color="#7ff0ff"/><stop offset="1" stop-color="#0663a0"/></radialGradient>
  <radialGradient id="augGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#7ff0ff" stop-opacity="0.7"/><stop offset="1" stop-color="#7ff0ff" stop-opacity="0"/></radialGradient>
  <linearGradient id="rpanel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4b5fd"/><stop offset="1" stop-color="#7c3aed"/></linearGradient>
  <radialGradient id="rrad" cx="0.5" cy="0.4" r="0.6"><stop offset="0.55" stop-color="#2b3340"/><stop offset="1" stop-color="#0d1016"/></radialGradient>
  <linearGradient id="rgloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0.85"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
  <radialGradient id="rscrew" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#e9eef4"/><stop offset="0.55" stop-color="#9aa6b3"/><stop offset="1" stop-color="#4a5461"/></radialGradient>
  <radialGradient id="rlamp" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#ffffff"/><stop offset="0.5" stop-color="#4ade80"/><stop offset="1" stop-color="#15803d"/></radialGradient>
  <filter id="rsh" x="-30%" y="-20%" width="160%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#000" flood-opacity="0.4"/></filter>
</defs>
<ellipse cx="200" cy="280" rx="112" ry="14" fill="#000" opacity="0.3" filter="url(#rsh)"/>
<g filter="url(#rsh)">
  <line x1="200" y1="44" x2="200" y2="24" stroke="#8090a0" stroke-width="4"/><line x1="199" y1="43" x2="199" y2="26" stroke="#dfe6ee" stroke-width="1" opacity="0.7"/><circle cx="200" cy="20" r="18" fill="url(#augGlow)"/><circle cx="200" cy="20" r="8" fill="#38bdf8"/><circle cx="200" cy="20" r="8" fill="url(#rgloss)" opacity="0.7"/><circle cx="197" cy="17" r="2" fill="#fff"/>
  <!-- Arme (hinter dem Rumpf) -->
  <rect x="104" y="132" width="26" height="92" rx="13" fill="url(#rmet)" stroke="#5b6675" stroke-width="1.5"/><rect x="270" y="132" width="26" height="92" rx="13" fill="url(#rmet)" stroke="#5b6675" stroke-width="1.5"/>
  <rect x="108" y="136" width="6" height="84" rx="3" fill="url(#rgloss)" opacity="0.55"/><rect x="274" y="136" width="6" height="84" rx="3" fill="url(#rgloss)" opacity="0.55"/>
  <line x1="104" y1="172" x2="130" y2="172" stroke="#5b6675" stroke-width="1" opacity="0.7"/><line x1="270" y1="172" x2="296" y2="172" stroke="#5b6675" stroke-width="1" opacity="0.7"/>
  <line x1="104" y1="190" x2="130" y2="190" stroke="#5b6675" stroke-width="1" opacity="0.55"/><line x1="270" y1="190" x2="296" y2="190" stroke="#5b6675" stroke-width="1" opacity="0.55"/>
  <circle cx="117" cy="228" r="15" fill="url(#rmet)" stroke="#5b6675" stroke-width="1.5"/><circle cx="283" cy="228" r="15" fill="url(#rmet)" stroke="#5b6675" stroke-width="1.5"/>
  <circle cx="117" cy="228" r="8" fill="none" stroke="#5b6675" stroke-width="1.2" opacity="0.7"/><circle cx="283" cy="228" r="8" fill="none" stroke="#5b6675" stroke-width="1.2" opacity="0.7"/>
  <circle cx="117" cy="228" r="3" fill="url(#rscrew)"/><circle cx="283" cy="228" r="3" fill="url(#rscrew)"/>
  <circle cx="117" cy="132" r="2" fill="url(#rscrew)"/><circle cx="283" cy="132" r="2" fill="url(#rscrew)"/>
  <!-- Kopf -->
  <rect x="150" y="46" width="100" height="78" rx="20" fill="url(#rmet)" stroke="#5b6675" stroke-width="2"/>
  <path d="M150 88 h100" stroke="#5b6675" stroke-width="1" opacity="0.5"/>
  <path d="M170 47 v76" stroke="#5b6675" stroke-width="0.9" opacity="0.4"/><path d="M230 47 v76" stroke="#5b6675" stroke-width="0.9" opacity="0.4"/>
  <circle cx="159" cy="55" r="2" fill="url(#rscrew)"/><circle cx="241" cy="55" r="2" fill="url(#rscrew)"/><circle cx="159" cy="115" r="2" fill="url(#rscrew)"/><circle cx="241" cy="115" r="2" fill="url(#rscrew)"/>
  <rect x="158" y="52" width="84" height="16" rx="8" fill="url(#rgloss)" opacity="0.4"/>
  <rect x="164" y="68" width="72" height="34" rx="14" fill="#0f1622"/>
  <circle cx="186" cy="85" r="12" fill="url(#augGlow)"/><circle cx="214" cy="85" r="12" fill="url(#augGlow)"/>
  <circle cx="186" cy="85" r="8.5" fill="url(#auge)"/><circle cx="214" cy="85" r="8.5" fill="url(#auge)"/>
  <circle cx="183" cy="82" r="2.4" fill="#fff"/><circle cx="211" cy="82" r="2.4" fill="#fff"/>
  <rect x="176" y="110" width="48" height="6" rx="3" fill="#64748b"/>
  <g fill="#334155">${[180, 188, 196, 204, 212, 220].map((vx) => `<rect x="${vx}" y="111" width="2" height="4" rx="1"/>`).join("")}</g>
  <circle cx="152" cy="112" r="6" fill="url(#augGlow)"/><circle cx="248" cy="112" r="6" fill="url(#augGlow)"/>
  <circle cx="152" cy="112" r="4" fill="#0ea5e9"/><circle cx="248" cy="112" r="4" fill="#7dd3fc"/>
  <circle cx="152" cy="112" r="4" fill="none" stroke="#5b6675" stroke-width="1" opacity="0.7"/><circle cx="248" cy="112" r="4" fill="none" stroke="#5b6675" stroke-width="1" opacity="0.7"/>
  <!-- Rumpf -->
  <rect x="138" y="128" width="124" height="106" rx="18" fill="url(#rtor)" stroke="#5b6675" stroke-width="2"/>
  <rect x="145" y="134" width="10" height="98" rx="5" fill="url(#rgloss)" opacity="0.4"/>
  <path d="M138 182 h124" stroke="#5b6675" stroke-width="1" opacity="0.4"/>
  <circle cx="147" cy="137" r="2.2" fill="url(#rscrew)"/><circle cx="253" cy="137" r="2.2" fill="url(#rscrew)"/><circle cx="147" cy="225" r="2.2" fill="url(#rscrew)"/><circle cx="253" cy="225" r="2.2" fill="url(#rscrew)"/>
  <g fill="#5b6675" opacity="0.65">${[0, 1, 2, 3].map((k) => `<rect x="144" y="${192 + k * 7}" width="14" height="2.4" rx="1.2"/><rect x="242" y="${192 + k * 7}" width="14" height="2.4" rx="1.2"/>`).join("")}</g>
  <rect x="146" y="134" width="108" height="12" rx="6" fill="#fff" opacity="0.3"/>
  <rect x="164" y="148" width="72" height="30" rx="5" fill="url(#rpanel)"/><rect x="164" y="148" width="72" height="30" rx="5" fill="none" stroke="#4c1d95" stroke-width="1"/><rect x="168" y="152" width="64" height="6" rx="3" fill="#fff" opacity="0.3"/>
  <g>${[0, 1, 2, 3, 4, 5].map((k) => `<rect x="${170 + k * 10}" y="${172 - (2 + (k % 4) * 3)}" width="6" height="${2 + (k % 4) * 3}" rx="1" fill="#ede9fe" opacity="0.85"/>`).join("")}</g>
  <circle cx="182" cy="201" r="7" fill="url(#rlamp)"/><circle cx="180" cy="199" r="2" fill="#fff" opacity="0.8"/>
  <rect x="164" y="186" width="72" height="30" rx="5" fill="#7c3aed"/><rect x="164" y="186" width="72" height="30" rx="5" fill="none" stroke="#4c1d95" stroke-width="1"/><rect x="198" y="194" width="32" height="14" rx="3" fill="#5b21b6"/>
  <g>${[0, 1, 2].map((k) => `<circle cx="${205 + k * 9}" cy="201" r="2.4" fill="${["#4ade80", "#facc15", "#f87171"][k]}"/>`).join("")}</g>
  <rect x="164" y="187" width="72" height="4" rx="2" fill="url(#rgloss)" opacity="0.35"/>
  <circle cx="146" cy="230" r="2.4" fill="#5b6675"/><circle cx="254" cy="230" r="2.4" fill="#5b6675"/>
  <!-- Räder -->
  <circle cx="164" cy="248" r="27" fill="url(#rrad)" stroke="#f97316" stroke-width="4"/>
  <g stroke="#0d1016" stroke-width="2" opacity="0.6">${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => `<line x1="${164 + 23 * Math.cos(a * Math.PI / 180)}" y1="${248 + 23 * Math.sin(a * Math.PI / 180)}" x2="${164 + 27 * Math.cos(a * Math.PI / 180)}" y2="${248 + 27 * Math.sin(a * Math.PI / 180)}"/>`).join("")}</g>
  <circle cx="164" cy="248" r="18" fill="none" stroke="#0d1016" stroke-width="1.5" opacity="0.5"/>
  <circle cx="164" cy="248" r="11" fill="#f59e0b" stroke="#b45309" stroke-width="1.5"/>
  <g fill="#7c2d12">${[0, 90, 180, 270].map((a) => `<circle cx="${164 + 7 * Math.cos(a * Math.PI / 180)}" cy="${248 + 7 * Math.sin(a * Math.PI / 180)}" r="1.6"/>`).join("")}</g>
  <circle cx="159" cy="243" r="3" fill="#fff" opacity="0.5"/>
  <circle cx="236" cy="248" r="27" fill="url(#rrad)" stroke="#f97316" stroke-width="4"/>
  <g stroke="#0d1016" stroke-width="2" opacity="0.6">${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => `<line x1="${236 + 23 * Math.cos(a * Math.PI / 180)}" y1="${248 + 23 * Math.sin(a * Math.PI / 180)}" x2="${236 + 27 * Math.cos(a * Math.PI / 180)}" y2="${248 + 27 * Math.sin(a * Math.PI / 180)}"/>`).join("")}</g>
  <circle cx="236" cy="248" r="18" fill="none" stroke="#0d1016" stroke-width="1.5" opacity="0.5"/>
  <circle cx="236" cy="248" r="11" fill="#f59e0b" stroke="#b45309" stroke-width="1.5"/>
  <g fill="#7c2d12">${[0, 90, 180, 270].map((a) => `<circle cx="${236 + 7 * Math.cos(a * Math.PI / 180)}" cy="${248 + 7 * Math.sin(a * Math.PI / 180)}" r="1.6"/>`).join("")}</g>
  <circle cx="231" cy="243" r="3" fill="#fff" opacity="0.5"/>
</g>
`;

const ROBO_POS: Record<string, { x: number; y: number }> = {
  kopf: { x: 50, y: 22 }, rumpf: { x: 50, y: 60 }, kamera: { x: 50, y: 28 },
  abstand: { x: 38, y: 37 }, mikro: { x: 62, y: 37 }, cpu: { x: 50, y: 53 }, akku: { x: 50, y: 66 },
  "arm-l": { x: 29, y: 59 }, "arm-r": { x: 71, y: 59 }, motor: { x: 29, y: 77 },
  "rad-l": { x: 41, y: 83 }, "rad-r": { x: 59, y: 83 },
};

export function baueRoboter(): SzeneModell {
  return {
    titel: "RED Robotics",
    akzent: "#38bdf8",
    schichten: [
      { id: "koerper", label: "Körper", farbe: "#94a3b8" },
      { id: "wahrnehmung", label: "Wahrnehmung", farbe: "#38bdf8" },
      { id: "denken", label: "Steuerung & KI", farbe: "#a78bfa" },
      { id: "aktion", label: "Bewegung", farbe: "#f59e0b" },
    ],
    teile: [
      // — Körper (gibt die Roboter-Silhouette) —
      T("kopf", "🤖 Kopf", 0, -0.5, 0, "#cbd5e1", "koerper",
        { art: "box", masse: { x: 0.13, y: 0.11, z: 0.13 } },
        "Der Kopf trägt Kamera und Mikrofon — die Sinne des Roboters.",
        [{ label: "Trägt", wert: "Sensoren" }], 1),
      T("rumpf", "🧍 Rumpf", 0, -0.16, 0, "#94a3b8", "koerper",
        { art: "box", masse: { x: 0.18, y: 0.2, z: 0.15 } },
        "Der Rumpf beherbergt Steuerung und Akku — das Zentrum des Roboters.",
        [{ label: "Enthält", wert: "CPU + Akku" }], 1.1),
      // — Wahrnehmung —
      T("kamera", "📷 Kamera", 0, -0.55, 0.14, "#38bdf8", "wahrnehmung",
        { art: "kugel", masse: { r: 0.04 } },
        "Das Auge des Roboters — liefert Bilder, aus denen die KI Objekte erkennt.",
        [{ label: "Sinn", wert: "Sehen" }], 1),
      T("abstand", "📡 Abstandssensor", 0.12, -0.18, 0.16, "#0ea5e9", "wahrnehmung",
        { art: "zylinder", masse: { r: 0.03, h: 0.03 }, dreh: { x: RAD } },
        "Misst per Ultraschall oder Laser die Entfernung zu Hindernissen.",
        [{ label: "Technik", wert: "Ultraschall/LiDAR" }], 0.9),
      T("mikro", "🎤 Mikrofon", -0.12, -0.5, 0.1, "#7dd3fc", "wahrnehmung",
        { art: "zylinder", masse: { r: 0.018, h: 0.04 } },
        "Nimmt Sprache und Geräusche auf — für Sprachsteuerung und Orientierung.",
        [{ label: "Sinn", wert: "Hören" }], 0.8),
      // — Steuerung & KI —
      T("cpu", "🧠 Steuerung (CPU)", 0, -0.16, 0.02, "#a78bfa", "denken",
        { art: "box", masse: { x: 0.08, y: 0.02, z: 0.08 } },
        "Das Gehirn — verarbeitet Sensordaten und entscheidet über Aktionen.",
        [{ label: "Rolle", wert: "Entscheidung" }], 1),
      T("akku", "🔋 Akku", 0, -0.08, -0.08, "#8b5cf6", "denken",
        { art: "box", masse: { x: 0.1, y: 0.06, z: 0.04 } },
        "Versorgt alle Komponenten mit Energie — bestimmt die Laufzeit.",
        [{ label: "Grenze", wert: "Laufzeit" }], 0.9),
      // — Bewegung —
      T("arm-l", "🦾 Arm links", -0.24, -0.14, 0, "#f59e0b", "aktion",
        { art: "zylinder", masse: { r: 0.03, h: 0.28 } },
        "Greift und bewegt Objekte — Gelenke (Achsen) geben Beweglichkeit.",
        [{ label: "Freiheitsgrade", wert: "mehrere Achsen" }], 1),
      T("arm-r", "🦾 Arm rechts", 0.24, -0.14, 0, "#f59e0b", "aktion",
        { art: "zylinder", masse: { r: 0.03, h: 0.28 } },
        "Der zweite Arm — koordinierte Bewegung erlaubt komplexe Aufgaben.",
        [{ label: "Antrieb", wert: "Servomotoren" }], 1),
      T("motor", "⚙️ Motoren", 0, 0.02, 0.08, "#fbbf24", "aktion",
        { art: "zylinder", masse: { r: 0.04, h: 0.06 }, dreh: { x: RAD } },
        "Wandeln Strom in Bewegung — Servos steuern Winkel sehr genau.",
        [{ label: "Typ", wert: "Servo/Getriebe" }], 0.9),
      T("rad-l", "🛞 Rad links", -0.14, 0.28, 0, "#f97316", "aktion",
        { art: "zylinder", masse: { r: 0.12, h: 0.06 }, dreh: { x: RAD } },
        "Machen den Roboter mobil — Räder für Tempo, Beine für schwieriges Gelände.",
        [{ label: "Fortbewegung", wert: "Räder/Beine" }], 0.9),
      T("rad-r", "🛞 Rad rechts", 0.14, 0.28, 0, "#f97316", "aktion",
        { art: "zylinder", masse: { r: 0.12, h: 0.06 }, dreh: { x: RAD } },
        "Zwei angetriebene Räder erlauben Vorwärtsfahrt und Drehen auf der Stelle.",
        [{ label: "Lenkung", wert: "Differenzial" }], 0.9),
    ].map((t) => ({ ...t, bild: ROBO_POS[t.id] })),
    bildSvg: ROBO_SVG,
    bildViewBox: "0 0 400 300",
    hinweis: "RED Robotics ist ein schematischer Lern-Explorer.",
  };
}
