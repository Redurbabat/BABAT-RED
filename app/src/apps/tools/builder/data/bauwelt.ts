import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* 🏗 RED Builder — Bauen · Materialien · Fabrik als echtes 3D-Modell (Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

/* 🖼 Selbst gezeichnete Bau-Illustration (Materialstapel + Rohbau + Fabrik,
 * realistisch: Material-Verläufe, Kran, Schatten, kein Foto). */
const BAU_SVG = `
<defs>
  <linearGradient id="bhimmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#243449"/><stop offset="1" stop-color="#0d1524"/></linearGradient>
  <linearGradient id="beton" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3cad4"/><stop offset="1" stop-color="#868e9a"/></linearGradient>
  <linearGradient id="bholz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98a48"/><stop offset="1" stop-color="#7a4e20"/></linearGradient>
  <linearGradient id="bkran" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbbf24"/><stop offset="1" stop-color="#d97706"/></linearGradient>
  <linearGradient id="bstahl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e5edf5"/><stop offset="0.5" stop-color="#aab6c4"/><stop offset="1" stop-color="#7b8695"/></linearGradient>
  <linearGradient id="bziegel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b45c3a"/><stop offset="1" stop-color="#7f3a22"/></linearGradient>
  <radialGradient id="bfunke" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff7d6"/><stop offset="0.4" stop-color="#fbbf24"/><stop offset="1" stop-color="#f9731600"/></radialGradient>
  <pattern id="bwarn" width="14" height="7" patternUnits="userSpaceOnUse"><rect width="14" height="7" fill="#facc15"/><polygon points="0,0 7,0 0,7" fill="#1f2937"/><polygon points="14,0 14,7 7,7" fill="#1f2937"/></pattern>
  <filter id="bsh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="1" dy="3" stdDeviation="2.5" flood-color="#000" flood-opacity="0.4"/></filter>
</defs>
<rect x="16" y="20" width="368" height="200" rx="8" fill="url(#bhimmel)"/>
<!-- bb Himmel-Deko: Sonne + Wolken (hinter den Zonen) -->
<defs>
  <radialGradient id="bbsonne" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff4c2"/><stop offset="0.6" stop-color="#fcd34d"/><stop offset="1" stop-color="#f59e0b00"/></radialGradient>
  <linearGradient id="bbtrommel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f59e0b"/><stop offset="1" stop-color="#b45309"/></linearGradient>
</defs>
<circle cx="354" cy="42" r="20" fill="url(#bbsonne)"/><circle cx="354" cy="42" r="9" fill="#fde68a" opacity="0.9"/>
<g fill="#3b4a63" opacity="0.5">
  <ellipse cx="120" cy="40" rx="18" ry="7"/><ellipse cx="134" cy="36" rx="12" ry="8"/><ellipse cx="106" cy="38" rx="10" ry="6"/>
  <ellipse cx="250" cy="32" rx="16" ry="6"/><ellipse cx="262" cy="29" rx="11" ry="7"/>
</g>
<rect x="16" y="196" width="368" height="24" fill="#3a4632"/><rect x="16" y="196" width="368" height="4" fill="#4d5b40" opacity="0.7"/>
<!-- Boden-Schatten unter den Zonen -->
<ellipse cx="70" cy="196" rx="52" ry="7" fill="#000" opacity="0.28"/><ellipse cx="212" cy="197" rx="60" ry="7" fill="#000" opacity="0.3"/><ellipse cx="342" cy="196" rx="40" ry="6" fill="#000" opacity="0.26"/>
<g filter="url(#bsh)">
  <!-- Materialstapel links -->
  <rect x="40" y="150" width="46" height="20" rx="2" fill="url(#beton)" stroke="#6b7280"/><rect x="46" y="130" width="46" height="20" rx="2" fill="url(#beton)" stroke="#6b7280"/><line x1="63" y1="130" x2="63" y2="170" stroke="#6b7280" stroke-width="0.8" opacity="0.5"/>
  <!-- Betonstruktur (Rasterfugen) -->
  ${Array.from({ length: 3 }, (_, i) => `<line x1="40" y1="${157 + i * 5}" x2="86" y2="${157 + i * 5}" stroke="#7b8695" stroke-width="0.6" opacity="0.5"/>`).join("")}
  <line x1="69" y1="130" x2="69" y2="150" stroke="#7b8695" stroke-width="0.6" opacity="0.45"/>
  <!-- Stahlträger mit Bewehrungs-Enden -->
  <rect x="34" y="172" width="72" height="8" rx="2" fill="url(#bstahl)"/><rect x="34" y="172" width="72" height="3" fill="#fff" opacity="0.4"/>
  ${Array.from({ length: 4 }, (_, i) => `<line x1="${104 + i * 3}" y1="174" x2="${112 + i * 3}" y2="174" stroke="#9aa6b4" stroke-width="1.6"/><circle cx="${112 + i * 3}" cy="174" r="1.4" fill="#e2e8f0"/>`).join("")}
  <!-- Holzbalken mit Maserung -->
  <rect x="40" y="104" width="62" height="9" rx="2" fill="url(#bholz)"/><rect x="44" y="115" width="62" height="9" rx="2" fill="url(#bholz)"/>
  ${Array.from({ length: 2 }, (_, i) => `<path d="M42 ${107 + i * 11} q30 ${i ? 2 : -2} 58 0" stroke="#5c3813" stroke-width="0.6" fill="none" opacity="0.55"/><path d="M42 ${110 + i * 11} q30 ${i ? -1.5 : 1.5} 58 0" stroke="#8a5a25" stroke-width="0.5" fill="none" opacity="0.5"/>`).join("")}
  <ellipse cx="41" cy="108.5" rx="1.6" ry="4" fill="#5c3813" opacity="0.6"/><ellipse cx="45" cy="119.5" rx="1.6" ry="4" fill="#5c3813" opacity="0.6"/>
  <!-- Dämmung -->
  <rect x="112" y="150" width="26" height="46" fill="#eef2f6" opacity="0.65"/>
  ${Array.from({ length: 5 }, (_, i) => `<line x1="112" y1="${155 + i * 8}" x2="138" y2="${155 + i * 8}" stroke="#cdd7e2" stroke-width="0.8" opacity="0.7"/>`).join("")}
  <!-- Rohbau Mitte -->
  <rect x="168" y="182" width="94" height="14" fill="#5b6675"/>
  ${Array.from({ length: 5 }, (_, i) => `<line x1="${176 + i * 18}" y1="182" x2="${176 + i * 18}" y2="196" stroke="#48525f" stroke-width="0.8"/>`).join("")}
  <line x1="168" y1="189" x2="262" y2="189" stroke="#48525f" stroke-width="0.8"/>
  <rect x="176" y="128" width="78" height="54" fill="none" stroke="#aab2bd" stroke-width="6"/>
  <line x1="215" y1="128" x2="215" y2="182" stroke="#aab2bd" stroke-width="4"/>
  <!-- Backstein-Raster in der Tragwand -->
  ${Array.from({ length: 4 }, (_, i) => `<line x1="182" y1="${138 + i * 10}" x2="248" y2="${138 + i * 10}" stroke="#8b93a0" stroke-width="0.7" opacity="0.7"/>`).join("")}
  ${Array.from({ length: 10 }, (_, i) => `<line x1="${188 + (i % 5) * 12}" y1="${133 + Math.floor(i / 5) * 20}" x2="${188 + (i % 5) * 12}" y2="${143 + Math.floor(i / 5) * 20}" stroke="#8b93a0" stroke-width="0.6" opacity="0.6"/>`).join("")}
  <!-- Bewehrungsstahl-Enden oben aus der Wand -->
  ${Array.from({ length: 4 }, (_, i) => `<line x1="${184 + i * 20}" y1="128" x2="${184 + i * 20}" y2="120" stroke="#cbd5e1" stroke-width="1.4"/><circle cx="${184 + i * 20}" cy="120" r="1.3" fill="#e2e8f0"/>`).join("")}
  <!-- Dach mit Ziegeln -->
  <polygon points="215,96 264,128 166,128" fill="url(#bziegel)" stroke="#57342a" stroke-width="2"/>
  ${Array.from({ length: 3 }, (_, i) => `<line x1="${190 - i * 12}" y1="${112 + i * 8}" x2="${240 + i * 12}" y2="${112 + i * 8}" stroke="#5f2f1f" stroke-width="0.8" opacity="0.75"/>`).join("")}
  ${Array.from({ length: 6 }, (_, i) => `<line x1="${196 + i * 8}" y1="112" x2="${192 + i * 8}" y2="120" stroke="#5f2f1f" stroke-width="0.6" opacity="0.6"/>`).join("")}
  <polygon points="215,96 222,100 176,128 166,128" fill="#fff" opacity="0.1"/>
</g>
<!-- Kran mit Gitterstruktur, Seil, Haken und Last -->
<g filter="url(#bsh)">
  <line x1="286" y1="58" x2="286" y2="182" stroke="url(#bkran)" stroke-width="3"/><line x1="294" y1="58" x2="294" y2="182" stroke="url(#bkran)" stroke-width="3"/>
  ${Array.from({ length: 7 }, (_, i) => `<line x1="286" y1="${64 + i * 17}" x2="294" y2="${72 + i * 17}" stroke="#d97706" stroke-width="1"/><line x1="294" y1="${64 + i * 17}" x2="286" y2="${72 + i * 17}" stroke="#d97706" stroke-width="1"/>`).join("")}
  <line x1="228" y1="55" x2="332" y2="55" stroke="url(#bkran)" stroke-width="2.5"/><line x1="228" y1="61" x2="332" y2="61" stroke="url(#bkran)" stroke-width="2.5"/>
  ${Array.from({ length: 8 }, (_, i) => `<line x1="${232 + i * 12}" y1="55" x2="${238 + i * 12}" y2="61" stroke="#d97706" stroke-width="0.9"/><line x1="${238 + i * 12}" y1="55" x2="${232 + i * 12}" y2="61" stroke="#d97706" stroke-width="0.9"/>`).join("")}
  <polygon points="290,44 300,58 280,58" fill="#d97706"/><rect x="284" y="44" width="12" height="6" rx="1" fill="#fbbf24"/>
  <g class="red-swing" style="transform-origin:248px 61px">
    <line x1="248" y1="61" x2="248" y2="104" stroke="#94a3b8" stroke-width="1"/>
    <path d="M248 104 q-3 4 0 7 q3 3 0 6" stroke="#e2e8f0" stroke-width="1.6" fill="none"/>
    <rect x="238" y="118" width="20" height="12" rx="1" fill="url(#beton)" stroke="#6b7280"/><line x1="238" y1="124" x2="258" y2="124" stroke="#7b8695" stroke-width="0.6"/>
  </g>
  <line x1="318" y1="61" x2="318" y2="150" stroke="#64748b" stroke-width="1"/><circle cx="290" cy="61" r="3.5" fill="#334155"/>
</g>
<!-- Fabrik-Kette rechts: Förderband, Rollen, Zahnräder, Funken -->
<g filter="url(#bsh)">
  <rect x="304" y="150" width="76" height="9" rx="4" fill="#2b3644"/>
  ${Array.from({ length: 6 }, (_, i) => `<circle cx="${312 + i * 12}" cy="154.5" r="3.2" fill="#3f4c5e" stroke="#1c242f" stroke-width="0.6"/>`).join("")}
  <circle cx="311" cy="154.5" r="7.5" fill="#556275"/><circle cx="373" cy="154.5" r="7.5" fill="#556275"/>
  <circle cx="320" cy="139" r="8" fill="#a3e635"/><rect x="338" y="133" width="16" height="15" rx="3" fill="#84cc16"/><rect x="356" y="131" width="18" height="16" rx="3" fill="#65a30d"/><circle cx="360" cy="149" r="3" fill="#1f2937"/><circle cx="370" cy="149" r="3" fill="#1f2937"/>
  <circle cx="346" cy="120" r="6" fill="none" stroke="#64748b" stroke-width="2.5"/><circle cx="346" cy="120" r="1.6" fill="#94a3b8"/>
  ${Array.from({ length: 8 }, (_, i) => `<line x1="${346 + Math.cos(i * 0.785) * 6}" y1="${120 + Math.sin(i * 0.785) * 6}" x2="${346 + Math.cos(i * 0.785) * 9}" y2="${120 + Math.sin(i * 0.785) * 9}" stroke="#64748b" stroke-width="1.8"/>`).join("")}
  <circle cx="357" cy="126" r="4" fill="none" stroke="#475569" stroke-width="2"/>
  ${Array.from({ length: 6 }, (_, i) => `<line x1="${357 + Math.cos(i * 1.047) * 4}" y1="${126 + Math.sin(i * 1.047) * 4}" x2="${357 + Math.cos(i * 1.047) * 6.5}" y2="${126 + Math.sin(i * 1.047) * 6.5}" stroke="#475569" stroke-width="1.4"/>`).join("")}
  <circle cx="323" cy="128" r="5" fill="url(#bfunke)" opacity="0.85"/>
  ${Array.from({ length: 5 }, (_, i) => `<line x1="323" y1="128" x2="${323 + Math.cos(i * 1.25 - 1) * 12}" y2="${128 + Math.sin(i * 1.25 - 1) * 10}" stroke="#fbbf24" stroke-width="0.9" opacity="0.8"/>`).join("")}
  ${Array.from({ length: 4 }, (_, i) => `<circle cx="${330 + i * 4}" cy="${124 - i * 3}" r="0.9" fill="#fde68a"/>`).join("")}
</g>
<!-- Bauzaun mit Warnstreifen und Absperrpfosten -->
<g>
  <rect x="150" y="200" width="120" height="6" rx="1" fill="url(#bwarn)" opacity="0.92"/>
  ${Array.from({ length: 4 }, (_, i) => `<rect x="${152 + i * 38}" y="200" width="3" height="14" fill="#b91c1c"/><rect x="${152 + i * 38}" y="200" width="3" height="4" fill="#fca5a5"/>`).join("")}
  <rect x="30" y="188" width="46" height="4" rx="1" fill="url(#bwarn)" opacity="0.85"/>
</g>
<!-- bb Bauschild (Himmel-Ecke links) -->
<g filter="url(#bsh)">
  <rect x="36" y="30" width="52" height="30" rx="2" fill="#eab308" stroke="#a16207" stroke-width="1.5"/>
  <rect x="36" y="30" width="52" height="8" fill="#1f2937"/>
  <line x1="42" y1="46" x2="82" y2="46" stroke="#78350f" stroke-width="1.4"/><line x1="42" y1="51" x2="74" y2="51" stroke="#78350f" stroke-width="1.2"/><line x1="42" y1="56" x2="78" y2="56" stroke="#78350f" stroke-width="1.2"/>
  <polygon points="34,60 40,60 40,54" fill="#1f2937"/>
</g>
<!-- bb Gerüst (Gasse links vom Rohbau) -->
<g stroke="#cbd5e1" stroke-width="1.6" opacity="0.9">
  <line x1="156" y1="132" x2="156" y2="196"/><line x1="170" y1="132" x2="170" y2="196"/>
  <line x1="156" y1="146" x2="170" y2="146"/><line x1="156" y1="162" x2="170" y2="162"/><line x1="156" y1="178" x2="170" y2="178"/>
  <line x1="156" y1="146" x2="170" y2="162"/><line x1="156" y1="178" x2="170" y2="162"/>
</g>
<rect x="154" y="145" width="18" height="3" fill="#a16207"/><rect x="154" y="177" width="18" height="3" fill="#a16207"/>
<!-- bb kleiner Bagger (Gasse links) -->
<g filter="url(#bsh)">
  <rect x="138" y="185" width="18" height="9" rx="2" fill="#f59e0b"/>
  <rect x="141" y="179" width="10" height="7" rx="1" fill="#fbbf24"/><rect x="142" y="180" width="5" height="4" fill="#93c5fd"/>
  <path d="M155 182 q11 -6 15 5" stroke="#b45309" stroke-width="2.5" fill="none"/>
  <path d="M170 188 l5 6 -7 1 z" fill="#78716c"/>
  <rect x="136" y="193" width="22" height="5" rx="2.5" fill="#1f2937"/>
  <circle cx="141" cy="195.5" r="1.6" fill="#6b7280"/><circle cx="153" cy="195.5" r="1.6" fill="#6b7280"/>
</g>
<!-- bb Betonmischer (Gasse rechts) -->
<g filter="url(#bsh)">
  <rect x="266" y="182" width="20" height="12" rx="2" fill="#2563eb"/>
  <rect x="268" y="184" width="8" height="7" rx="1" fill="#93c5fd"/>
  <ellipse cx="292" cy="179" rx="12" ry="9" fill="url(#bbtrommel)" stroke="#7c2d12" stroke-width="1"/>
  <path d="M284 173 l8 12 M291 171 l6 14 M298 174 l3 11" stroke="#7c2d12" stroke-width="1" fill="none" opacity="0.7"/>
  <circle cx="272" cy="196" r="4" fill="#1f2937" stroke="#374151"/><circle cx="288" cy="196" r="4" fill="#1f2937" stroke="#374151"/><circle cx="299" cy="196" r="4" fill="#1f2937" stroke="#374151"/>
  <circle cx="272" cy="196" r="1.4" fill="#6b7280"/><circle cx="288" cy="196" r="1.4" fill="#6b7280"/><circle cx="299" cy="196" r="1.4" fill="#6b7280"/>
</g>
<!-- bb Bauplan-Tafel (Staffelei, Vordergrund links) -->
<g filter="url(#bsh)">
  <rect x="40" y="196" width="30" height="20" rx="1.5" fill="#1d4ed8" stroke="#1e3a8a"/>
  <g stroke="#93c5fd" stroke-width="0.7" opacity="0.85" fill="none">
    <rect x="44" y="200" width="10" height="8"/><line x1="44" y1="212" x2="66" y2="212"/><line x1="58" y1="200" x2="66" y2="200"/><circle cx="62" cy="204" r="2.4"/>
  </g>
  <line x1="42" y1="216" x2="38" y2="220" stroke="#78716c" stroke-width="2"/><line x1="68" y1="216" x2="72" y2="220" stroke="#78716c" stroke-width="2"/>
</g>
<!-- bb Bauarbeiter mit Helm (Vordergrund links) -->
<g filter="url(#bsh)">
  <ellipse cx="100" cy="216" rx="7" ry="2" fill="#000" opacity="0.25"/>
  <rect x="97" y="206" width="3" height="9" fill="#1f2937"/><rect x="101" y="206" width="3" height="9" fill="#1f2937"/>
  <rect x="95.5" y="196" width="9" height="12" rx="2" fill="#f97316"/>
  <rect x="95.5" y="199" width="9" height="2.5" fill="#fde68a"/>
  <line x1="104.5" y1="199" x2="110" y2="205" stroke="#f97316" stroke-width="3"/>
  <circle cx="100" cy="192" r="4" fill="#f2c9a0"/>
  <path d="M95.5 191.5 a4.5 4.5 0 0 1 9 0 z" fill="#facc15"/><rect x="94.5" y="190.5" width="11" height="2" rx="1" fill="#eab308"/>
</g>
<!-- bb Schubkarre (Vordergrund) -->
<g filter="url(#bsh)">
  <path d="M118 201 l20 0 -4 8 -12 0 z" fill="#dc2626" stroke="#991b1b"/>
  <path d="M120 203 q4 3 12 3 q4 0 4 -2" fill="#b45309" opacity="0.9"/>
  <line x1="138" y1="201" x2="147" y2="207" stroke="#78716c" stroke-width="2"/>
  <line x1="122" y1="209" x2="126" y2="215" stroke="#374151" stroke-width="2"/>
  <circle cx="120" cy="213" r="4" fill="#1f2937" stroke="#4b5563"/><circle cx="120" cy="213" r="1.4" fill="#6b7280"/>
</g>
<!-- bb Ziegelpalette (Vordergrund rechts) -->
<g filter="url(#bsh)">
  <rect x="306" y="212" width="30" height="5" fill="#8a5a25"/><rect x="308" y="216" width="4" height="3" fill="#5c3813"/><rect x="330" y="216" width="4" height="3" fill="#5c3813"/>
  ${Array.from({ length: 8 }, (_, i) => `<rect x="${308 + (i % 4) * 7}" y="${203 + Math.floor(i / 4) * 4.5}" width="6" height="4" rx="0.5" fill="url(#bziegel)" stroke="#57342a" stroke-width="0.4"/>`).join("")}
</g>
<!-- bb Verkehrskegel (Vordergrund) -->
<g filter="url(#bsh)">
  ${Array.from([82, 300, 332], (cx) => `<polygon points="${cx},203 ${cx - 5},216 ${cx + 5},216" fill="#f97316"/><rect x="${cx - 6}" y="215" width="12" height="3" rx="1" fill="#ea580c"/><rect x="${cx - 3.4}" y="207" width="6.8" height="2.4" fill="#fff" opacity="0.85"/>`).join("")}
</g>
`;
const BAU_POS: Record<string, { x: number; y: number }> = {
  beton: { x: 16, y: 62 }, stahl: { x: 18, y: 47 }, holz: { x: 18, y: 45 }, daemmung: { x: 31, y: 70 },
  fundament: { x: 54, y: 76 }, wand: { x: 54, y: 63 }, dach: { x: 54, y: 47 },
  erz: { x: 80, y: 58 }, motor: { x: 86, y: 57 }, auto: { x: 91, y: 58 },
  mischer: { x: 73, y: 75 }, bagger: { x: 37, y: 79 }, helm: { x: 25, y: 80 },
};

export function baueBauwelt(): SzeneModell {
  return {
    titel: "RED Builder",
    akzent: "#f97316",
    schichten: [
      { id: "material", label: "Materialien", farbe: "#f97316" },
      { id: "bau", label: "Bauteile", farbe: "#94a3b8" },
      { id: "fabrik", label: "Produktionskette", farbe: "#a3e635" },
    ],
    teile: [
      // — Materialien (Stapel) —
      T("beton", "🧱 Beton", -0.62, 0.28, 0.2, "#94a3b8", "material",
        { art: "box", masse: { x: 0.1, y: 0.08, z: 0.1 } },
        "Zement, Sand, Kies und Wasser — druckfest, mit Stahl kombiniert auch zugfest.",
        [{ label: "Stärke", wert: "Druck" }, { label: "Reife", wert: "28 Tage stark" }], 1),
      T("stahl", "🔩 Stahlträger", -0.5, 0.24, -0.18, "#cbd5e1", "material",
        { art: "box", masse: { x: 0.28, y: 0.03, z: 0.03 } },
        "Fest und zugbelastbar — Bewehrung im Beton und Tragwerk grosser Bauten.",
        [{ label: "Stärke", wert: "Zug" }, { label: "Schmelzpunkt", wert: "ca. 1500 Grad" }], 1),
      T("holz", "🪵 Holzbalken", -0.66, 0.1, 0.06, "#a16207", "material",
        { art: "zylinder", masse: { r: 0.03, h: 0.26 }, dreh: { z: RAD } },
        "Nachwachsend, leicht und tragfähig — bindet CO₂ und ist gut zu bearbeiten.",
        [{ label: "Vorteil", wert: "nachhaltig" }, { label: "Brennbar", wert: "Brandschutz noetig" }], 0.9),
      T("daemmung", "🧊 Dämmung", -0.34, 0.28, 0.24, "#e2e8f0", "material",
        { art: "box", masse: { x: 0.12, y: 0.05, z: 0.1 } },
        "Hält Wärme im Haus — spart Energie und Heizkosten.",
        [{ label: "Nutzen", wert: "Energie sparen" }, { label: "Material", wert: "Wolle, Schaum, Kork" }], 0.85),
      // — Bauteil (kleines Haus) —
      T("fundament", "🏗 Fundament", 0.12, 0.32, 0, "#64748b", "bau",
        { art: "box", masse: { x: 0.3, y: 0.03, z: 0.28 } },
        "Trägt das ganze Gebäude und verteilt die Last in den Boden.",
        [{ label: "Aufgabe", wert: "Last verteilen" }, { label: "Liegt", wert: "frostfrei tief" }], 1.2),
      T("wand", "🧱 Tragwand", 0.12, 0.12, 0, "#9ca3af", "bau",
        { art: "box", masse: { x: 0.28, y: 0.16, z: 0.26 } },
        "Trägt Decken und Dach — Öffnungen brauchen Stürze als Überbrückung.",
        [{ label: "Trägt", wert: "Decke/Dach" }, { label: "Öffnung", wert: "braucht Sturz" }], 1),
      T("dach", "🏠 Dach", 0.12, -0.06, 0, "#78716c", "bau",
        { art: "box", masse: { x: 0.32, y: 0.04, z: 0.3 }, dreh: { z: RAD * 0.05 } },
        "Schützt vor Wetter — die Neigung leitet Regen und Schnee ab.",
        [{ label: "Schützt vor", wert: "Wetter" }, { label: "Dachziegel", wert: "aus gebranntem Ton" }], 1),
      // — Fabrik-Kette —
      T("erz", "⛏ Erz → Stahl", 0.62, 0.28, 0.24, "#a3e635", "fabrik",
        { art: "kugel", masse: { r: 0.06 } },
        "Erste Stufe der Kette: Aus Eisenerz wird im Hochofen Stahl.",
        [{ label: "Schritt", wert: "1 · Rohstoff" }, { label: "Prozess", wert: "Hochofen-Schmelze" }], 0.9),
      T("motor", "⚙️ Stahl → Motor", 0.68, 0.12, -0.12, "#84cc16", "fabrik",
        { art: "zylinder", masse: { r: 0.06, h: 0.08 }, dreh: { z: RAD } },
        "Zweite Stufe: Aus Stahl werden Teile und Motoren gefertigt.",
        [{ label: "Schritt", wert: "2 · Bauteil" }, { label: "Fertigung", wert: "Guss und Fraesen" }], 0.9),
      T("auto", "🚗 Motor → Auto", 0.58, -0.04, 0.1, "#65a30d", "fabrik",
        { art: "box", masse: { x: 0.14, y: 0.05, z: 0.08 } },
        "Endstufe: Aus vielen Teilen entsteht am Fliessband ein Auto. KI optimiert den Durchsatz.",
        [{ label: "Schritt", wert: "3 · Produkt" }, { label: "Teile", wert: "ueber 10000 Stueck" }], 0.9),
      // — Baumaschinen & Sicherheit (Hintergrund-Objekte) —
      T("mischer", "🚚 Betonmischer", 0.7, -0.02, 0.14, "#2563eb", "bau",
        { art: "zylinder", masse: { r: 0.06, h: 0.1 }, dreh: { z: RAD * 0.4 } },
        "Die Trommel dreht sich staendig, damit der Frischbeton nicht vorzeitig abbindet.",
        [{ label: "Aufgabe", wert: "Beton mischen" }, { label: "Antrieb", wert: "Diesel oder Strom" }], 0.85),
      T("bagger", "🚜 Bagger", -0.28, -0.02, 0.14, "#f59e0b", "bau",
        { art: "box", masse: { x: 0.12, y: 0.07, z: 0.09 } },
        "Hebt Aushub und Erde mit dem Loeffel — im Schwenkbereich darf niemand stehen.",
        [{ label: "Regel", wert: "Abstand halten" }, { label: "Antrieb", wert: "Hydraulik" }], 0.9),
      T("helm", "👷 Schutzhelm", -0.62, -0.04, 0.12, "#f97316", "bau",
        { art: "kugel", masse: { r: 0.055 } },
        "Persoenliche Schutzausruestung: Der Helm schuetzt vor herabfallenden Teilen und ist auf der Baustelle Pflicht.",
        [{ label: "Schuetzt", wert: "Kopf" }, { label: "Material", wert: "harter Kunststoff" }], 0.8),
    ].map((t) => ({ ...t, bild: BAU_POS[t.id] })),
    bildSvg: BAU_SVG,
    bildViewBox: "0 0 400 240",
    hinweis: "RED Builder ist ein schematischer Lern-Explorer.",
  };
}
