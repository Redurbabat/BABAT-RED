import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* 🧪 RED Lab — Experimente-Explorer als echtes 3D-Modell (Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

/* 🖼 Selbst gezeichnete Labor-Illustration (Labortisch, realistisch: Glasgefässe
 * mit Reflexen, Flüssigkeits-Glanz, Schatten, kein Foto). */
const LAB_SVG = `
<defs>
  <linearGradient id="ltisch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#67748a"/><stop offset="1" stop-color="#333c4b"/></linearGradient>
  <linearGradient id="fluessig" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86efac"/><stop offset="1" stop-color="#16a34a"/></linearGradient>
  <linearGradient id="ph" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4b5fd"/><stop offset="0.5" stop-color="#22c55e"/><stop offset="1" stop-color="#15803d"/></linearGradient>
  <radialGradient id="lblase" cx="0.35" cy="0.32" r="0.68"><stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
  <linearGradient id="ldampf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e6fff0" stop-opacity="0.5"/><stop offset="1" stop-color="#e6fff0" stop-opacity="0"/></linearGradient>
  <linearGradient id="lglas" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity="0.7"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
  <linearGradient id="lschild" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fefce8"/><stop offset="1" stop-color="#fde68a"/></linearGradient>
  <filter id="lsh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1" dy="3" stdDeviation="2.5" flood-color="#000" flood-opacity="0.35"/></filter>
  <linearGradient id="lbshelf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b98ad"/><stop offset="1" stop-color="#4a5568"/></linearGradient>
  <linearGradient id="lbamber" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbbf24"/><stop offset="1" stop-color="#b45309"/></linearGradient>
  <linearGradient id="lbblue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93c5fd"/><stop offset="1" stop-color="#1d4ed8"/></linearGradient>
</defs>
<!-- WAND: Periodensystem-Poster, Warnschild, Wandregal mit Glasware (hinter den Geraeten) -->
<g opacity="0.9">
  <rect x="14" y="12" width="76" height="52" rx="2" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/>
  <rect x="14" y="12" width="76" height="9" rx="2" fill="#334155"/>
  <text x="52" y="19" text-anchor="middle" font-size="5" fill="#e2e8f0" font-family="Segoe UI, sans-serif" font-weight="700">PERIODENSYSTEM</text>
  <g stroke="#cbd5e1" stroke-width="0.5"><line x1="22" y1="24" x2="22" y2="61"/><line x1="33" y1="24" x2="33" y2="61"/><line x1="44" y1="24" x2="44" y2="61"/><line x1="55" y1="24" x2="55" y2="61"/><line x1="66" y1="24" x2="66" y2="61"/><line x1="77" y1="24" x2="77" y2="61"/><line x1="18" y1="33" x2="86" y2="33"/><line x1="18" y1="42" x2="86" y2="42"/><line x1="18" y1="51" x2="86" y2="51"/></g>
  <rect x="18" y="24" width="4" height="9" fill="#f87171" opacity="0.7"/><rect x="82" y="24" width="4" height="9" fill="#c084fc" opacity="0.7"/><rect x="44" y="42" width="11" height="9" fill="#4ade80" opacity="0.6"/><rect x="55" y="51" width="11" height="9" fill="#60a5fa" opacity="0.6"/>
</g>
<g>
  <polygon points="120,16 138,50 102,50" fill="#facc15" stroke="#a16207" stroke-width="1.5"/>
  <text x="120" y="47" text-anchor="middle" font-size="20" fill="#1c1917" font-family="Segoe UI, sans-serif" font-weight="900">!</text>
</g>
<g>
  <rect x="252" y="60" width="4" height="14" fill="#3a4250"/><rect x="382" y="60" width="4" height="14" fill="#3a4250"/>
  <rect x="244" y="60" width="150" height="7" rx="2" fill="url(#lbshelf)"/><rect x="244" y="67" width="150" height="3" fill="#000" opacity="0.25"/>
  <!-- Amber-Flasche -->
  <rect x="263" y="28" width="6" height="7" fill="#78350f"/><rect x="258" y="34" width="16" height="26" rx="3" fill="url(#lbamber)" stroke="#92400e" stroke-width="0.8"/><rect x="260" y="43" width="12" height="10" rx="1" fill="#fef3c7" opacity="0.85"/><rect x="261" y="37" width="3" height="20" rx="1.5" fill="#fff" opacity="0.3"/>
  <!-- Blaue Flasche -->
  <rect x="286" y="32" width="6" height="7" fill="#1e3a8a"/><rect x="282" y="38" width="15" height="22" rx="3" fill="url(#lbblue)" stroke="#1e3a8a" stroke-width="0.8"/><rect x="283" y="41" width="3" height="17" rx="1.5" fill="#fff" opacity="0.3"/>
  <!-- Becherglas -->
  <path d="M304,40 L304,60 L320,60 L320,40" fill="#dbeafe" opacity="0.5" stroke="#93c5fd" stroke-width="1"/><rect x="304" y="52" width="16" height="8" fill="#60a5fa" opacity="0.55"/><line x1="316" y1="44" x2="316" y2="58" stroke="#fff" stroke-width="1" opacity="0.4"/>
  <!-- Reagenzglas-Staender -->
  <rect x="356" y="52" width="32" height="8" rx="1" fill="#7c5a3a"/><rect x="356" y="45" width="32" height="3" fill="#8b6a45"/>
  <rect x="360" y="41" width="5" height="17" rx="2.5" fill="#fca5a5" opacity="0.75" stroke="#fff" stroke-width="0.4"/><rect x="369" y="41" width="5" height="17" rx="2.5" fill="#86efac" opacity="0.75" stroke="#fff" stroke-width="0.4"/><rect x="378" y="41" width="5" height="17" rx="2.5" fill="#93c5fd" opacity="0.75" stroke="#fff" stroke-width="0.4"/>
</g>
<ellipse cx="200" cy="238" rx="152" ry="11" fill="#000" opacity="0.24" filter="url(#lsh)"/>
<rect x="20" y="196" width="360" height="22" rx="4" fill="url(#ltisch)"/><rect x="20" y="196" width="360" height="5" rx="2" fill="#8b98ad" opacity="0.6"/>
<rect x="20" y="216" width="360" height="3" rx="1.5" fill="#1c222c" opacity="0.55"/><rect x="20" y="218" width="360" height="4" fill="#000" opacity="0.18"/>
<g filter="url(#lsh)">
  <!-- Erlenmeyer (Vulkan) -->
  <path d="M52,196 L64,150 L60,142 L84,142 L80,150 L92,196 Z" fill="#dff3e4" opacity="0.55" stroke="#9fdfb2" stroke-width="1.5"/><path d="M55,180 L89,180 L92,196 L52,196 Z" fill="url(#fluessig)"/><path d="M62,178 q10,-4 20,0" fill="none" stroke="#fff" stroke-width="1" opacity="0.5"/><circle cx="68" cy="146" r="4" fill="#a3e635"/><circle cx="77" cy="139" r="3" fill="#bef264"/><path d="M66,150 l2,-8 l3,6 l3,-9" fill="none" stroke="#a3e635" stroke-width="1.4"/>
  <!-- Kristall -->
  <g fill="#34d399" stroke="#166534" stroke-width="1"><polygon points="120,196 111,166 129,166"/><polygon points="133,196 127,174 141,174"/></g><polygon points="120,196 115,172 120,166" fill="#a7f3d0" opacity="0.6"/>
  <!-- pH-Reagenzglas -->
  <rect x="157" y="150" width="15" height="46" rx="7.5" fill="url(#ph)" stroke="#9fdfb2" stroke-width="1.2"/><rect x="160" y="154" width="3" height="38" rx="1.5" fill="#fff" opacity="0.4"/>
  <!-- Pendel-Stativ -->
  <rect x="196" y="120" width="6" height="76" fill="#5b6675"/><rect x="196" y="120" width="42" height="6" rx="2" fill="#5b6675"/><line x1="233" y1="126" x2="233" y2="163" stroke="#94a3b8" stroke-width="2"/><circle cx="233" cy="172" r="10" fill="#3b82f6"/><circle cx="229" cy="168" r="3" fill="#bfdbfe"/>
  <!-- Prisma -->
  <polygon points="262,190 282,152 302,190" fill="#60a5fa" opacity="0.5" stroke="#93c5fd" stroke-width="1.5"/><polygon points="282,152 288,166 276,166" fill="#fff" opacity="0.3"/><g stroke-width="2.2"><line x1="302" y1="174" x2="332" y2="167" stroke="#ef4444"/><line x1="302" y1="179" x2="332" y2="179" stroke="#facc15"/><line x1="302" y1="184" x2="332" y2="191" stroke="#22c55e"/></g>
  <!-- Magnet -->
  <path d="M330,150 h-10 v34 a24,24 0 0 0 48,0 v-34 h-10 v34 a14,14 0 0 1 -28,0 z" fill="#dc2626"/><rect x="320" y="150" width="10" height="13" fill="#2563eb"/><rect x="358" y="150" width="10" height="13" fill="#2563eb"/><path d="M322,152 v30 a20,20 0 0 0 4,12" fill="none" stroke="#fff" stroke-width="1.2" opacity="0.35"/>
</g>
<!-- Feindetails: Skalen, Reflexe, Blasen, Dampf, Feldlinien, Schilder -->
<g opacity="0.9">
  <!-- Erlenmeyer: Dampf/Schaum, Skala, Reflexe, Blasen -->
  <path d="M64,142 q-6,-14 4,-22 q-8,-2 -2,-14 q10,4 12,14 q10,-8 8,4 q8,6 -2,18 q-4,8 -20,0 Z" fill="url(#ldampf)"/>
  <circle cx="66" cy="118" r="3.5" fill="#ffffff" opacity="0.3"/><circle cx="78" cy="112" r="4.5" fill="#ffffff" opacity="0.28"/><circle cx="72" cy="104" r="3" fill="#ffffff" opacity="0.22"/>
  <g stroke="#2f6b40" stroke-width="0.9" opacity="0.55"><line x1="83" y1="185" x2="89" y2="185"/><line x1="82" y1="189" x2="89" y2="189"/><line x1="83" y1="193" x2="89" y2="193"/></g>
  <path d="M63,168 L61,192" stroke="url(#lglas)" stroke-width="3" fill="none" opacity="0.75"/>
  <g fill="url(#lblase)" style="transform-box:view-box"><g class="red-bubble"><circle cx="66" cy="191" r="2.4"/><circle cx="82" cy="192" r="2"/></g><g class="red-bubble2"><circle cx="74" cy="186" r="1.8"/><circle cx="70" cy="183" r="1.4"/></g><g class="red-bubble3"><circle cx="78" cy="189" r="1.5"/></g></g>
  <!-- Kristall: Facetten + Glanz -->
  <g stroke="#d1fae5" stroke-width="0.7" opacity="0.7"><line x1="120" y1="168" x2="116" y2="188"/><line x1="120" y1="168" x2="125" y2="186"/><line x1="115" y1="178" x2="126" y2="178"/><line x1="134" y1="176" x2="131" y2="190"/></g>
  <polygon points="120,168 123,176 120,180 117,176" fill="#ecfdf5" opacity="0.55"/>
  <!-- pH-Glas: Skala, Reflex, Blasen -->
  <g stroke="#ffffff" stroke-width="0.8" opacity="0.55"><line x1="166" y1="162" x2="171" y2="162"/><line x1="166" y1="170" x2="171" y2="170"/><line x1="166" y1="178" x2="171" y2="178"/><line x1="166" y1="186" x2="171" y2="186"/></g>
  <g fill="url(#lblase)"><circle cx="164" cy="188" r="1.6"/><circle cx="167" cy="181" r="1.2"/><circle cx="165" cy="174" r="1"/></g>
  <ellipse cx="164.5" cy="152" rx="6" ry="2.4" fill="#e9d5ff" opacity="0.7"/>
  <!-- Stativ-Klemme + Skala am Fuss -->
  <rect x="192" y="132" width="14" height="7" rx="2" fill="#475569"/><rect x="204" y="134" width="8" height="3" rx="1.5" fill="#64748b"/><circle cx="207" cy="135.5" r="1.6" fill="#94a3b8"/>
  <g stroke="#94a3b8" stroke-width="0.6" opacity="0.5"><line x1="233" y1="132" x2="236" y2="132"/><line x1="233" y1="140" x2="236" y2="140"/><line x1="233" y1="148" x2="236" y2="148"/><line x1="233" y1="156" x2="236" y2="156"/></g>
  <path d="M228,148 q-4,4 0,8" stroke="#93c5fd" stroke-width="0.8" fill="none" opacity="0.5"/>
  <!-- Prisma: einfallender Lichtstrahl -->
  <line x1="228" y1="158" x2="273" y2="171" stroke="#fef9c3" stroke-width="2.6" opacity="0.85"/><line x1="228" y1="158" x2="273" y2="171" stroke="#ffffff" stroke-width="1" opacity="0.9"/>
  <circle cx="273" cy="171" r="2.2" fill="#ffffff" opacity="0.8"/>
  <line x1="266" y1="166" x2="298" y2="185" stroke="#ffffff" stroke-width="1.6" opacity="0.35"/>
  <!-- Magnet: Feldlinien zwischen den Polen -->
  <g fill="none" stroke="#f87171" stroke-width="1" opacity="0.55"><path d="M325,150 q19,-10 38,0"/><path d="M324,150 q20,-19 40,0"/><path d="M323,150 q21,-28 42,0"/></g>
  <polygon points="344,140 348,143 340,143" fill="#f87171" opacity="0.6"/>
  <!-- Beschriftungsschildchen -->
  <g font-family="Segoe UI, sans-serif" font-weight="700">
    <rect x="54" y="200" width="24" height="11" rx="2" fill="url(#lschild)" stroke="#d97706" stroke-width="0.6"/><text x="66" y="208.5" text-anchor="middle" font-size="7" fill="#7c2d12">H2O</text>
    <rect x="150" y="200" width="24" height="11" rx="2" fill="url(#lschild)" stroke="#d97706" stroke-width="0.6"/><text x="162" y="208.5" text-anchor="middle" font-size="7" fill="#7c2d12">pH 7</text>
    <rect x="332" y="200" width="24" height="11" rx="2" fill="url(#lschild)" stroke="#d97706" stroke-width="0.6"/><text x="344" y="208.5" text-anchor="middle" font-size="7" fill="#7c2d12">N-S</text>
  </g>
</g>
<!-- Kleinkram auf dem Tisch: Mikroskop, Bunsenbrenner, Petrischale, Schutzbrille -->
<g filter="url(#lsh)">
  <ellipse cx="35" cy="195" rx="15" ry="3.5" fill="#000" opacity="0.25"/>
  <path d="M24,194 L46,194 L44,187 L26,187 Z" fill="#3f4a5a"/>
  <rect x="32.5" y="162" width="5" height="26" rx="1" fill="#5b6675"/>
  <rect x="27" y="176" width="16" height="4" rx="1" fill="#475569"/><circle cx="35" cy="178" r="1.8" fill="#bfdbfe"/>
  <rect x="33" y="171" width="9" height="6" rx="1" fill="#475569"/>
  <g transform="rotate(20 40 158)"><rect x="36" y="150" width="8" height="24" rx="4" fill="#334155"/><circle cx="40" cy="150" r="3.5" fill="#1e293b"/></g>
  <rect x="40" y="164" width="6" height="5" rx="2" fill="#64748b"/>
</g>
<g filter="url(#lsh)">
  <ellipse cx="252" cy="195" rx="9" ry="2.5" fill="#000" opacity="0.25"/>
  <path d="M246,195 L258,195 L255,186 L249,186 Z" fill="#3f4a5a"/>
  <rect x="250" y="164" width="5" height="24" fill="#64748b"/><rect x="248" y="176" width="9" height="4" fill="#475569"/>
  <path d="M252.5,164 q-6,-10 0,-22 q6,12 0,22 Z" fill="#fb923c" opacity="0.85"/>
  <path d="M252.5,162 q-3,-7 0,-15 q3,8 0,15 Z" fill="#60a5fa" opacity="0.9"/>
</g>
<g>
  <ellipse cx="101" cy="193" rx="12" ry="3.5" fill="#cbd5e1" opacity="0.5" stroke="#94a3b8" stroke-width="0.8"/>
  <ellipse cx="101" cy="192" rx="9" ry="2.4" fill="#fca5a5" opacity="0.4"/>
  <ellipse cx="98" cy="191.5" rx="2" ry="0.8" fill="#fff" opacity="0.5"/>
</g>
<g filter="url(#lsh)">
  <ellipse cx="182" cy="192" rx="12" ry="2.6" fill="#000" opacity="0.2"/>
  <rect x="172" y="184" width="20" height="9" rx="4.5" fill="#38bdf8" opacity="0.55" stroke="#0284c7" stroke-width="1"/>
  <line x1="182" y1="184" x2="182" y2="193" stroke="#0284c7" stroke-width="1"/>
  <path d="M172,187 q-4,0 -5,4" stroke="#0284c7" stroke-width="1.5" fill="none"/>
  <ellipse cx="177" cy="188" rx="2.5" ry="1.2" fill="#fff" opacity="0.5"/>
</g>
`;
const LAB_POS: Record<string, { x: number; y: number }> = {
  tisch: { x: 50, y: 79 }, vulkan: { x: 18, y: 66 }, kristall: { x: 31, y: 70 }, indikator: { x: 41, y: 68 },
  pendel: { x: 58, y: 68 }, prisma: { x: 70, y: 70 }, magnet: { x: 86, y: 66 }, dichte: { x: 46, y: 60 },
  zelle: { x: 24, y: 58 }, keimung: { x: 34, y: 58 },
  mikroskop: { x: 8.75, y: 70 }, brenner: { x: 63, y: 68 }, petrischale: { x: 25, y: 77 },
  /* Inhalts-Welle L18 */
  zitrone: { x: 78, y: 75 }, elektromagnet: { x: 92, y: 73 }, statik: { x: 66, y: 58 },
  hefe: { x: 15, y: 76 }, chromatografie: { x: 37, y: 77 }, oberflaeche: { x: 54, y: 58 },
};

export function baueExperimente(): SzeneModell {
  return {
    titel: "RED Labor",
    akzent: "#4ade80",
    schichten: [
      { id: "tisch", label: "Labortisch", farbe: "#334155" },
      { id: "chemie", label: "Chemie", farbe: "#4ade80" },
      { id: "physik", label: "Physik", farbe: "#60a5fa" },
      { id: "biologie", label: "Biologie", farbe: "#f472b6" },
    ],
    teile: [
      T("tisch", "🧫 Labortisch", 0, 0.38, 0, "#475569", "tisch",
        { art: "box", masse: { x: 0.9, y: 0.02, z: 0.46 } },
        "Die Arbeitsfläche — Ordnung, Schutzbrille und Handschuhe gehören zu jedem Versuch.",
        [{ label: "Immer", wert: "Schutzbrille" }, { label: "Regel", wert: "kein Essen/Trinken" }], 1.2),
      // — Chemie —
      T("vulkan", "🌋 Vulkan-Reaktion", -0.6, 0.22, 0.2, "#4ade80", "chemie",
        { art: "zylinder", masse: { r: 0.06, h: 0.16 } },
        "Natron und Essig reagieren zu CO₂ — das Gas schäumt sichtbar auf. Säure trifft Base.",
        [{ label: "Reaktion", wert: "Säure + Base" }, { label: "Entsteht", wert: "CO2-Schaum" }], 1),
      T("kristall", "💎 Kristalle züchten", -0.38, 0.24, -0.16, "#22c55e", "chemie",
        { art: "kugel", masse: { r: 0.06 } },
        "Gelöstes Salz bildet beim Verdunsten geordnete Kristalle — Geduld macht sie gross.",
        [{ label: "Prozess", wert: "Kristallisation" }, { label: "Form", wert: "geordnetes Gitter" }], 0.9),
      T("indikator", "🎨 Rotkohl-Indikator", -0.15, 0.24, 0.22, "#16a34a", "chemie",
        { art: "zylinder", masse: { r: 0.045, h: 0.16 } },
        "Rotkohlsaft färbt sich je nach pH-Wert — von Rot (sauer) bis Grün (basisch).",
        [{ label: "Zeigt", wert: "pH-Wert" }, { label: "Basisch", wert: "wird grün" }], 0.85),
      // — Physik —
      T("pendel", "⏱ Pendel", 0.05, 0.12, -0.16, "#60a5fa", "physik",
        { art: "kugel", masse: { r: 0.05 } },
        "Ein Pendel schwingt gleichmässig — die Dauer hängt nur von der Länge ab, nicht vom Gewicht.",
        [{ label: "Abhängig von", wert: "Länge" }, { label: "Unabhängig", wert: "vom Gewicht" }], 1),
      T("prisma", "🌈 Prisma", 0.3, 0.24, 0.18, "#3b82f6", "physik",
        { art: "box", masse: { x: 0.06, y: 0.1, z: 0.06 }, dreh: { z: RAD * 0.5 } },
        "Ein Prisma zerlegt weisses Licht in die Regenbogenfarben — Brechung nach Wellenlänge.",
        [{ label: "Effekt", wert: "Lichtbrechung" }, { label: "Ursache", wert: "Wellenlänge" }], 0.95),
      T("magnet", "🧲 Magnetismus", 0.5, 0.24, -0.14, "#2563eb", "physik",
        { art: "box", masse: { x: 0.05, y: 0.1, z: 0.04 } },
        "Magnete ziehen Eisen an und richten Kompassnadeln aus — Feldlinien machen es sichtbar.",
        [{ label: "Pole", wert: "Nord/Süd" }, { label: "Gleiche Pole", wert: "stossen ab" }], 0.9),
      T("dichte", "🧊 Dichte-Turm", 0.66, 0.2, 0.16, "#818cf8", "physik",
        { art: "zylinder", masse: { r: 0.04, h: 0.2 } },
        "Honig, Wasser und Öl schichten sich nach Dichte — schwerer sinkt, leichter schwimmt oben.",
        [{ label: "Ordnet", wert: "nach Dichte" }, { label: "Unten", wert: "das Schwerste" }], 0.9),
      // — Biologie —
      T("zelle", "🔬 Zelle", -0.6, 0.24, -0.02, "#f472b6", "biologie",
        { art: "kugel", masse: { r: 0.07 } },
        "Zellen sind die Bausteine des Lebens — im Mikroskop werden Zellkern und Wände sichtbar.",
        [{ label: "Einheit", wert: "Grundbaustein" }, { label: "Enthält", wert: "Zellkern" }], 1),
      T("keimung", "🌱 Keimung", -0.32, 0.22, 0.24, "#ec4899", "biologie",
        { art: "zylinder", masse: { r: 0.05, h: 0.12 } },
        "Eine Bohne keimt mit Wasser, Wärme und Licht — Beobachtung über Tage zeigt Wachstum.",
        [{ label: "Braucht", wert: "Wasser+Licht" }, { label: "Zuerst", wert: "die Wurzel" }], 0.9),
      // — Geräte auf dem Tisch (Hintergrund-Objekte) —
      T("mikroskop", "🔬 Mikroskop", -0.62, 0.18, 0.1, "#f472b6", "biologie",
        { art: "zylinder", masse: { r: 0.05, h: 0.15 } },
        "Ein Mikroskop vergrössert winzige Strukturen mit Linsen — so werden einzelne Zellen sichtbar.",
        [{ label: "Vergrössert", wert: "mit Linsen" }, { label: "Bis zu", wert: "1000-fach" }], 0.9),
      T("brenner", "🔥 Bunsenbrenner", 0.15, 0.16, -0.1, "#4ade80", "chemie",
        { art: "zylinder", masse: { r: 0.05, h: 0.12 } },
        "Der Bunsenbrenner erzeugt eine heisse Flamme — die blaue Zone verbrennt vollständig und ist am heissesten.",
        [{ label: "Heisseste Zone", wert: "blau" }, { label: "Erreicht", wert: "ca. 1500 Grad" }], 0.85),
      T("petrischale", "🧫 Petrischale", -0.28, 0.16, 0.14, "#ec4899", "biologie",
        { art: "zylinder", masse: { r: 0.07, h: 0.05 } },
        "In der Petrischale wachsen Mikroorganismen auf Nährboden — ideal, um Bakterienkulturen zu beobachten.",
        [{ label: "Für", wert: "Kulturen" }, { label: "Nährboden", wert: "Agar-Gel" }], 0.85),
      /* ===== Inhalts-Welle L18 (2026-07-19): 6 weitere Experimente ===== */
      T("zitrone", "🍋 Zitronen-Batterie", 0.72, 0.22, -0.12, "#facc15", "chemie",
        { art: "kugel", masse: { r: 0.055 } },
        "Zwei verschiedene Metalle (Kupfer + Zink) in einer Zitrone bilden eine galvanische Zelle — die Säure ist der Elektrolyt. Mehrere Zitronen in Serie treiben eine LED an.",
        [{ label: "Spannung", wert: "~0,9 V je Zelle (Richtwert)" }, { label: "Prinzip", wert: "galvanische Zelle" }], 0.9),
      T("elektromagnet", "🧲 Elektromagnet", 0.4, 0.2, 0.24, "#60a5fa", "physik",
        { art: "zylinder", masse: { r: 0.04, h: 0.14 } },
        "Ein Draht um einen Eisennagel plus Batterie: Strom erzeugt ein Magnetfeld, der Nagel wird magnetisch. Mehr Windungen oder mehr Strom = stärkerer Magnet — Strom weg, Magnet weg.",
        [{ label: "Stärker durch", wert: "mehr Windungen" }, { label: "Nutzt", wert: "Stromwirkung magnetisch" }], 0.95),
      T("statik", "🎈 Statische Ladung", 0.2, 0.3, 0.02, "#93c5fd", "physik",
        { art: "kugel", masse: { r: 0.05 } },
        "Ein am Pullover geriebener Ballon zieht Haare und Papierschnipsel an — Reibung trennt Ladungen. Gleiche Ladungen stossen sich ab, ungleiche ziehen sich an.",
        [{ label: "Ursache", wert: "Ladungstrennung" }, { label: "Gleich + gleich", wert: "stossen ab" }], 0.85),
      T("hefe", "🎈 Hefe-Ballon", -0.47, 0.2, 0.05, "#ec4899", "biologie",
        { art: "zylinder", masse: { r: 0.045, h: 0.14 } },
        "Hefe frisst Zucker und produziert CO₂ (Gärung) — das Gas bläst einen Ballon über der Flasche auf. Dasselbe lässt Brotteig aufgehen.",
        [{ label: "Prozess", wert: "Gärung" }, { label: "Gas", wert: "CO₂" }], 0.85),
      T("chromatografie", "🖊 Filzstift-Chromatografie", -0.05, 0.2, -0.2, "#22c55e", "chemie",
        { art: "zylinder", masse: { r: 0.05, h: 0.08 } },
        "Ein schwarzer Filzstift-Punkt auf Filterpapier, unten ins Wasser gestellt: Das Wasser trennt die Tinte in ihre Farbstoffe — jeder wandert unterschiedlich schnell.",
        [{ label: "Trennt nach", wert: "Laufgeschwindigkeit" }, { label: "Schwarz ist", wert: "ein Farb-Mix" }], 0.85),
      T("oberflaeche", "💧 Oberflächenspannung", 0.6, 0.28, -0.24, "#38bdf8", "physik",
        { art: "kugel", masse: { r: 0.045 } },
        "Pfeffer schwimmt auf Wasser wie auf einer Haut — ein Tropfen Spülmittel zerstört die Oberflächenspannung und der Pfeffer schiesst zum Rand.",
        [{ label: "Effekt", wert: "Wasser-Haut" }, { label: "Spülmittel", wert: "senkt die Spannung" }], 0.85),
    ].map((t) => ({ ...t, bild: LAB_POS[t.id] })),
    bildSvg: LAB_SVG,
    bildViewBox: "0 0 400 250",
    hinweis: "RED Lab ist ein schematischer Lern-Explorer — echte Experimente nur mit Aufsicht.",
  };
}
