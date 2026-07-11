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
<!-- === Labor-/Werkstatt-Umfeld (HINTER dem Roboter, dezent) === -->
<defs>
  <linearGradient id="rbwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2430"/><stop offset="1" stop-color="#2b3745"/></linearGradient>
  <linearGradient id="rbfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4656"/><stop offset="1" stop-color="#232c37"/></linearGradient>
  <linearGradient id="rbscreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f2233"/><stop offset="1" stop-color="#0a1622"/></linearGradient>
  <linearGradient id="rbdock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#475569"/><stop offset="1" stop-color="#293240"/></linearGradient>
  <linearGradient id="rbcrate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b07a43"/><stop offset="1" stop-color="#7c5228"/></linearGradient>
  <radialGradient id="rbgear" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#9aa6b3"/><stop offset="1" stop-color="#4a5461"/></radialGradient>
</defs>
<g opacity="0.96">
  <!-- Wand & Boden -->
  <rect x="0" y="0" width="400" height="300" fill="url(#rbwall)"/>
  <rect x="0" y="206" width="400" height="94" fill="url(#rbfloor)"/>
  <line x1="0" y1="206" x2="400" y2="206" stroke="#5b6675" stroke-width="1.5" opacity="0.5"/>
  <g stroke="#5b6675" stroke-width="1" opacity="0.2">${[20, 120, 280, 380].map((fx) => `<line x1="${fx}" y1="300" x2="200" y2="206"/>`).join("")}</g>
  <g stroke="#5b6675" stroke-width="1" opacity="0.16">${[232, 258, 286].map((fy) => `<line x1="0" y1="${fy}" x2="400" y2="${fy}"/>`).join("")}</g>
  <g stroke="#3d4a5a" stroke-width="1" opacity="0.45">${[70, 130, 270, 330].map((wx) => `<line x1="${wx}" y1="0" x2="${wx}" y2="206"/>`).join("")}<line x1="0" y1="72" x2="400" y2="72"/><line x1="0" y1="142" x2="400" y2="142"/></g>
  <!-- Wandbildschirm mit Linien-Diagramm (links) -->
  <rect x="24" y="30" width="112" height="76" rx="6" fill="#0a1622" stroke="#3d4a5a" stroke-width="2"/>
  <rect x="30" y="36" width="100" height="64" rx="3" fill="url(#rbscreen)"/>
  <g stroke="#1e3a52" stroke-width="0.8" opacity="0.6"><line x1="30" y1="68" x2="130" y2="68"/><line x1="30" y1="84" x2="130" y2="84"/></g>
  <rect x="34" y="40" width="30" height="5" rx="2" fill="#1e4a6b"/>
  <polyline points="34,92 48,80 62,86 76,66 90,72 104,52 124,58" fill="none" stroke="#38bdf8" stroke-width="2" opacity="0.9"/>
  <circle cx="124" cy="58" r="2.5" fill="#7ff0ff"/>
  <!-- Zweiter Wandschirm mit Balken (rechts) -->
  <rect x="264" y="34" width="80" height="60" rx="6" fill="#0a1622" stroke="#3d4a5a" stroke-width="2"/>
  <rect x="269" y="39" width="70" height="50" rx="3" fill="url(#rbscreen)"/>
  <g fill="#34d399" opacity="0.85">${[0, 1, 2, 3, 4].map((b) => `<rect x="${275 + b * 12}" y="${82 - (8 + b * 6)}" width="7" height="${8 + b * 6}" rx="1"/>`).join("")}</g>
  <!-- Hängende Werkzeuge (Ecke oben rechts) -->
  <g stroke="#5b6675" stroke-width="1" opacity="0.6"><line x1="356" y1="0" x2="356" y2="12"/><line x1="374" y1="0" x2="374" y2="12"/></g>
  <circle cx="356" cy="14" r="3.5" fill="none" stroke="#94a3b8" stroke-width="2.5"/>
  <g stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round"><line x1="356" y1="17" x2="351" y2="42"/><line x1="356" y1="17" x2="361" y2="42"/></g>
  <rect x="370" y="14" width="8" height="28" rx="2" fill="#8593a3"/><rect x="367" y="12" width="14" height="7" rx="2" fill="#6b7682"/>
  <!-- Wand-Ladestation / Dockingstation mit Kabel -->
  <rect x="302" y="120" width="66" height="54" rx="5" fill="url(#rbdock)" stroke="#1f2733" stroke-width="1.5"/>
  <rect x="308" y="126" width="54" height="20" rx="3" fill="#0f1622"/>
  <g fill="#22d3ee" opacity="0.85">${[0, 1, 2].map((k) => `<rect x="${312 + k * 16}" y="130" width="12" height="12" rx="2"/>`).join("")}</g>
  <circle cx="312" cy="164" r="4" fill="url(#rlamp)"/>
  <rect x="326" y="160" width="34" height="6" rx="3" fill="#334155"/>
  <path d="M335 174 C 330 190, 320 205, 300 216" fill="none" stroke="#1e293b" stroke-width="4" opacity="0.8"/>
  <!-- Bodenmarkierung unter dem Roboter -->
  <ellipse cx="200" cy="262" rx="150" ry="30" fill="#f59e0b" opacity="0.05"/>
  <ellipse cx="200" cy="262" rx="150" ry="30" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="10 8" opacity="0.32"/>
  <!-- Kabel/Schläuche am Boden (links) -->
  <path d="M20 278 C 70 268, 120 288, 172 276" fill="none" stroke="#334155" stroke-width="5" opacity="0.8"/>
  <path d="M18 285 C 80 279, 132 294, 184 285" fill="none" stroke="#475569" stroke-width="3" opacity="0.7"/>
  <!-- Ersatzteil-Kiste mit Zahnrädern (links) -->
  <rect x="18" y="242" width="74" height="46" rx="4" fill="url(#rbcrate)" stroke="#5a3a18" stroke-width="2"/>
  <rect x="18" y="242" width="74" height="10" rx="4" fill="#c98f52"/>
  <line x1="18" y1="266" x2="92" y2="266" stroke="#5a3a18" stroke-width="1.5" opacity="0.6"/>
  <line x1="55" y1="252" x2="55" y2="288" stroke="#5a3a18" stroke-width="1.5" opacity="0.5"/>
  <circle cx="40" cy="238" r="10" fill="url(#rbgear)"/>
  <g stroke="#4a5461" stroke-width="3">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<line x1="${40 + 10 * Math.cos(a * Math.PI / 180)}" y1="${238 + 10 * Math.sin(a * Math.PI / 180)}" x2="${40 + 14 * Math.cos(a * Math.PI / 180)}" y2="${238 + 14 * Math.sin(a * Math.PI / 180)}"/>`).join("")}</g>
  <circle cx="40" cy="238" r="4" fill="#232c37"/>
  <circle cx="68" cy="244" r="7" fill="url(#rbgear)"/>
  <g stroke="#4a5461" stroke-width="2.5">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<line x1="${68 + 7 * Math.cos(a * Math.PI / 180)}" y1="${244 + 7 * Math.sin(a * Math.PI / 180)}" x2="${68 + 10 * Math.cos(a * Math.PI / 180)}" y2="${244 + 10 * Math.sin(a * Math.PI / 180)}"/>`).join("")}</g>
  <circle cx="68" cy="244" r="2.5" fill="#232c37"/>
  <!-- Steuer-Tablet auf Tischchen (rechts vorne) -->
  <rect x="312" y="262" width="60" height="8" rx="2" fill="#5b6675"/>
  <rect x="318" y="270" width="6" height="20" fill="#3d4a5a"/><rect x="360" y="270" width="6" height="20" fill="#3d4a5a"/>
  <g transform="rotate(-8 342 258)">
    <rect x="322" y="246" width="40" height="26" rx="3" fill="#0f1622" stroke="#475569" stroke-width="1.5"/>
    <rect x="325" y="249" width="34" height="20" rx="2" fill="url(#rbscreen)"/>
    <polyline points="327,264 335,258 343,261 351,252 357,255" fill="none" stroke="#34d399" stroke-width="1.5"/>
  </g>
</g>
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
  <g class="red-breathe"><circle cx="186" cy="85" r="12" fill="url(#augGlow)"/><circle cx="214" cy="85" r="12" fill="url(#augGlow)"/></g>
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
<!-- === Vordergrund-Kleinkram (Roboter nicht überdecken) === -->
<g opacity="0.92">
  <ellipse cx="60" cy="294" rx="11" ry="3" fill="#000" opacity="0.25"/>
  <circle cx="60" cy="290" r="5.5" fill="url(#rbgear)"/><circle cx="60" cy="290" r="2.2" fill="#232c37"/>
  <ellipse cx="306" cy="295" rx="12" ry="3" fill="#000" opacity="0.22"/>
  <rect x="298" y="289" width="17" height="6" rx="3" fill="#64748b"/><rect x="302" y="285" width="8" height="4" rx="1" fill="#94a3b8"/>
  <path d="M96 293 q 8 -6 16 0 q 8 6 16 0" fill="none" stroke="#334155" stroke-width="4" stroke-linecap="round"/>
</g>
`;

const ROBO_POS: Record<string, { x: number; y: number }> = {
  kopf: { x: 50, y: 22 }, rumpf: { x: 50, y: 60 }, kamera: { x: 50, y: 28 },
  abstand: { x: 38, y: 37 }, mikro: { x: 62, y: 37 }, cpu: { x: 50, y: 53 }, akku: { x: 50, y: 66 },
  "arm-l": { x: 29, y: 59 }, "arm-r": { x: 71, y: 59 }, motor: { x: 29, y: 77 },
  "rad-l": { x: 41, y: 83 }, "rad-r": { x: 59, y: 83 },
  // Hotspots auf gezeichneten Umgebungs-Objekten
  ladestation: { x: 84, y: 45 }, kiste: { x: 14, y: 88 }, monitor: { x: 20, y: 23 },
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
        [{ label: "Trägt", wert: "Sensoren" }, { label: "Beweglich", wert: "Schwenk/Neige" }], 1),
      T("rumpf", "🧍 Rumpf", 0, -0.16, 0, "#94a3b8", "koerper",
        { art: "box", masse: { x: 0.18, y: 0.2, z: 0.15 } },
        "Der Rumpf beherbergt Steuerung und Akku — das Zentrum des Roboters.",
        [{ label: "Enthält", wert: "CPU + Akku" }, { label: "Schwerpunkt", wert: "tief = stabil" }], 1.1),
      // — Wahrnehmung —
      T("kamera", "📷 Kamera", 0, -0.55, 0.14, "#38bdf8", "wahrnehmung",
        { art: "kugel", masse: { r: 0.04 } },
        "Das Auge des Roboters — liefert Bilder, aus denen die KI Objekte erkennt.",
        [{ label: "Sinn", wert: "Sehen" }, { label: "Stereo", wert: "Tiefe aus 2 Bildern" }], 1),
      T("abstand", "📡 Abstandssensor", 0.12, -0.18, 0.16, "#0ea5e9", "wahrnehmung",
        { art: "zylinder", masse: { r: 0.03, h: 0.03 }, dreh: { x: RAD } },
        "Misst per Ultraschall oder Laser die Entfernung zu Hindernissen.",
        [{ label: "Technik", wert: "Ultraschall/LiDAR" }, { label: "Prinzip", wert: "Laufzeitmessung" }], 0.9),
      T("mikro", "🎤 Mikrofon", -0.12, -0.5, 0.1, "#7dd3fc", "wahrnehmung",
        { art: "zylinder", masse: { r: 0.018, h: 0.04 } },
        "Nimmt Sprache und Geräusche auf — für Sprachsteuerung und Orientierung.",
        [{ label: "Sinn", wert: "Hören" }, { label: "Array", wert: "ortet Richtung" }], 0.8),
      // — Steuerung & KI —
      T("cpu", "🧠 Steuerung (CPU)", 0, -0.16, 0.02, "#a78bfa", "denken",
        { art: "box", masse: { x: 0.08, y: 0.02, z: 0.08 } },
        "Das Gehirn — verarbeitet Sensordaten und entscheidet über Aktionen.",
        [{ label: "Rolle", wert: "Entscheidung" }, { label: "Arbeitsweise", wert: "Regelkreis" }], 1),
      T("akku", "🔋 Akku", 0, -0.08, -0.08, "#8b5cf6", "denken",
        { art: "box", masse: { x: 0.1, y: 0.06, z: 0.04 } },
        "Versorgt alle Komponenten mit Energie — bestimmt die Laufzeit.",
        [{ label: "Grenze", wert: "Laufzeit" }, { label: "Typ", wert: "Lithium-Ionen" }], 0.9),
      // — Bewegung —
      T("arm-l", "🦾 Arm links", -0.24, -0.14, 0, "#f59e0b", "aktion",
        { art: "zylinder", masse: { r: 0.03, h: 0.28 } },
        "Greift und bewegt Objekte — Gelenke (Achsen) geben Beweglichkeit.",
        [{ label: "Freiheitsgrade", wert: "mehrere Achsen" }, { label: "Werkzeug", wert: "Greifer am Ende" }], 1),
      T("arm-r", "🦾 Arm rechts", 0.24, -0.14, 0, "#f59e0b", "aktion",
        { art: "zylinder", masse: { r: 0.03, h: 0.28 } },
        "Der zweite Arm — koordinierte Bewegung erlaubt komplexe Aufgaben.",
        [{ label: "Antrieb", wert: "Servomotoren" }, { label: "Feedback", wert: "Encoder misst Winkel" }], 1),
      T("motor", "⚙️ Motoren", 0, 0.02, 0.08, "#fbbf24", "aktion",
        { art: "zylinder", masse: { r: 0.04, h: 0.06 }, dreh: { x: RAD } },
        "Wandeln Strom in Bewegung — Servos steuern Winkel sehr genau.",
        [{ label: "Typ", wert: "Servo/Getriebe" }, { label: "Getriebe", wert: "mehr Drehmoment" }], 0.9),
      T("rad-l", "🛞 Rad links", -0.14, 0.28, 0, "#f97316", "aktion",
        { art: "zylinder", masse: { r: 0.12, h: 0.06 }, dreh: { x: RAD } },
        "Machen den Roboter mobil — Räder für Tempo, Beine für schwieriges Gelände.",
        [{ label: "Fortbewegung", wert: "Räder/Beine" }, { label: "Reifen", wert: "Gummi = Grip" }], 0.9),
      T("rad-r", "🛞 Rad rechts", 0.14, 0.28, 0, "#f97316", "aktion",
        { art: "zylinder", masse: { r: 0.12, h: 0.06 }, dreh: { x: RAD } },
        "Zwei angetriebene Räder erlauben Vorwärtsfahrt und Drehen auf der Stelle.",
        [{ label: "Lenkung", wert: "Differenzial" }, { label: "Tempo", wert: "Drehzahl steuert" }], 0.9),
      // — Umgebung (gezeichnete Objekte im Labor) —
      T("ladestation", "🔌 Ladestation", 0.34, -0.14, -0.16, "#22d3ee", "denken",
        { art: "box", masse: { x: 0.08, y: 0.08, z: 0.05 } },
        "An der Wand-Dockingstation faehrt der Roboter selbststaendig an und laedt seinen Akku wieder auf.",
        [{ label: "Zweck", wert: "Akku laden" }, { label: "Ablauf", wert: "Auto-Docking" }], 0.8),
      T("kiste", "📦 Ersatzteil-Kiste", -0.34, 0.2, -0.1, "#b07a43", "aktion",
        { art: "box", masse: { x: 0.1, y: 0.08, z: 0.08 } },
        "In der Kiste liegen Zahnraeder und Ersatzteile — regelmaessige Wartung haelt die Mechanik praezise.",
        [{ label: "Inhalt", wert: "Zahnraeder" }, { label: "Wartung", wert: "Schmieren + Pruefen" }], 0.8),
      T("monitor", "🖥️ Diagnose-Monitor", -0.3, -0.5, -0.16, "#38bdf8", "wahrnehmung",
        { art: "box", masse: { x: 0.1, y: 0.07, z: 0.02 } },
        "Der Wandbildschirm zeigt Live-Messdaten des Roboters, damit Techniker seinen Zustand ueberwachen.",
        [{ label: "Zeigt", wert: "Messdaten" }, { label: "Datenweg", wert: "Telemetrie" }], 0.8),
    ].map((t) => ({ ...t, bild: ROBO_POS[t.id] })),
    bildSvg: ROBO_SVG,
    bildViewBox: "0 0 400 300",
    hinweis: "RED Robotics ist ein schematischer Lern-Explorer.",
  };
}
