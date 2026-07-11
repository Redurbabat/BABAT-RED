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
  <linearGradient id="glas" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dfffe8" stop-opacity="0.55"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.05"/><stop offset="1" stop-color="#fff" stop-opacity="0.18"/></linearGradient>
  <radialGradient id="bodenschatten" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#000" stop-opacity="0.4"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <linearGradient id="wwSteel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2e8f0"/><stop offset="0.5" stop-color="#94a3b8"/><stop offset="1" stop-color="#475569"/></linearGradient>
  <linearGradient id="wwYellow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde047"/><stop offset="1" stop-color="#ca8a04"/></linearGradient>
  <radialGradient id="wwCanRed" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stop-color="#f87171"/><stop offset="1" stop-color="#991b1b"/></radialGradient>
  <radialGradient id="wwCanBlue" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stop-color="#60a5fa"/><stop offset="1" stop-color="#1e3a8a"/></radialGradient>
</defs>
<rect x="16" y="14" width="368" height="168" rx="8" fill="url(#wand)"/>
<g fill="#141b26">${Array.from({ length: 9 }, (_, r) => Array.from({ length: 20 }, (_, c) => `<circle cx="${34 + c * 17}" cy="${30 + r * 17}" r="1.7"/>`).join("")).join("")}</g>
<g fill="#3a475a" opacity="0.6">${Array.from({ length: 9 }, (_, r) => Array.from({ length: 20 }, (_, c) => `<circle cx="${34 + c * 17}" cy="${28.5 + r * 17}" r="1.7"/>`).join("")).join("")}</g>
<rect x="8" y="188" width="384" height="26" rx="4" fill="url(#holz)" stroke="#5c3a17" stroke-width="1.5"/>
<rect x="8" y="188" width="384" height="5" rx="2" fill="#e2b072" opacity="0.7"/>
<g stroke="#7a501f" stroke-width="1" opacity="0.35">${Array.from({ length: 7 }, (_, i) => `<line x1="${30 + i * 52}" y1="193" x2="${44 + i * 52}" y2="212"/>`).join("")}</g>
<g stroke="#6b451c" stroke-width="0.6" opacity="0.28" fill="none">${Array.from({ length: 5 }, (_, i) => `<path d="M12,${197 + i * 3.4} q140,${i % 2 ? -2 : 2} 200,0 q120,2 176,0"/>`).join("")}</g>
<g fill="#5c3a17" opacity="0.4">${Array.from({ length: 6 }, (_, i) => `<circle cx="${24 + i * 68}" cy="191.5" r="1.4"/>`).join("")}</g>
<ellipse cx="79" cy="186" rx="24" ry="4" fill="url(#bodenschatten)"/><ellipse cx="165" cy="186" rx="20" ry="4" fill="url(#bodenschatten)"/><ellipse cx="264" cy="186" rx="18" ry="4" fill="url(#bodenschatten)"/>
<!-- ww Hintergrund-Objekte (hinter den Werkzeugen) -->
<g opacity="0.95">
  <!-- Werkstatt-Schild -->
  <g><rect x="22" y="18" width="72" height="20" rx="3" fill="#0f766e" stroke="#0b3d38" stroke-width="1"/><rect x="24" y="20" width="68" height="3.5" rx="1.5" fill="#2dd4bf" opacity="0.5"/><text x="58" y="32" font-size="8" fill="#ccfbf1" text-anchor="middle" font-family="monospace" font-weight="bold">WERKSTATT</text></g>
  <!-- Kalender -->
  <g><rect x="310" y="18" width="46" height="26" rx="2" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/><rect x="310" y="18" width="46" height="8" rx="2" fill="#dc2626"/><text x="333" y="24.5" font-size="5.5" fill="#fff" text-anchor="middle" font-family="monospace">2026</text><g fill="#cbd5e1">${Array.from({ length: 18 }, (_, i) => `<rect x="${314 + (i % 6) * 7}" y="${29 + Math.floor(i / 6) * 5}" width="4" height="3.2" rx="0.6"/>`).join("")}</g></g>
  <!-- Wasserwaage -->
  <g><rect x="120" y="120" width="122" height="11" rx="2.5" fill="url(#wwYellow)" stroke="#a16207" stroke-width="0.8"/><rect x="122" y="121.5" width="118" height="2.3" rx="1" fill="#fef9c3" opacity="0.6"/><rect x="172" y="122.5" width="18" height="6" rx="3" fill="#065f46" opacity="0.9"/><circle cx="181" cy="125.5" r="2" fill="#a7f3d0"/><circle cx="128" cy="117.5" r="1.4" fill="#334155"/><circle cx="234" cy="117.5" r="1.4" fill="#334155"/></g>
  <!-- Schutzbrille -->
  <g><path d="M182,92 q16,-6 32,0 v6 q-16,5 -32,0 Z" fill="#bae6fd" opacity="0.6" stroke="#0284c7" stroke-width="1"/><ellipse cx="191" cy="95" rx="6" ry="4" fill="url(#glas)" stroke="#0369a1" stroke-width="0.8"/><ellipse cx="205" cy="95" rx="6" ry="4" fill="url(#glas)" stroke="#0369a1" stroke-width="0.8"/><path d="M215,91 q6,4 4,12" fill="none" stroke="#334155" stroke-width="1.5"/><path d="M182,90 q16,-5 32,0" fill="none" stroke="#334155" stroke-width="2"/><circle cx="198" cy="87.5" r="1.3" fill="#334155"/></g>
  <!-- Gehörschutz -->
  <g><path d="M304,124 q16,-24 32,0" fill="none" stroke="#1f2937" stroke-width="4" stroke-linecap="round"/><rect x="300" y="122" width="12" height="16" rx="4" fill="#dc2626"/><rect x="301.5" y="124" width="4" height="12" rx="2" fill="#fecaca" opacity="0.5"/><rect x="328" y="122" width="12" height="16" rx="4" fill="#dc2626"/><rect x="329.5" y="124" width="4" height="12" rx="2" fill="#fecaca" opacity="0.5"/><circle cx="320" cy="103.5" r="1.4" fill="#334155"/></g>
  <!-- aufgehängte Kabelrolle -->
  <g><circle cx="364" cy="122" r="15" fill="#1e293b" stroke="#0f172a" stroke-width="1"/><circle cx="364" cy="122" r="15" fill="none" stroke="#f59e0b" stroke-width="4" stroke-dasharray="3 4" opacity="0.85"/><circle cx="364" cy="122" r="6" fill="#334155" stroke="#0f172a" stroke-width="1"/><path d="M364,107 q4,-6 -2,-9" fill="none" stroke="#334155" stroke-width="1.5"/><circle cx="360" cy="98" r="1.4" fill="#334155"/></g>
  <!-- Zollstock -->
  <g><polyline points="42,138 58,128 74,138 90,128 106,138 114,132" fill="none" stroke="#eab308" stroke-width="3" stroke-linejoin="round" opacity="0.95"/><g>${Array.from({ length: 5 }, (_, i) => `<circle cx="${58 + i * 16}" cy="${i % 2 ? 138 : 128}" r="1.2" fill="#78350f"/>`).join("")}</g></g>
  <!-- Schraubenglas-Sortiment -->
  <g><rect x="184" y="176" width="68" height="4" rx="1" fill="#5c3a17"/>${Array.from({ length: 3 }, (_, i) => `<rect x="${190 + i * 21}" y="160" width="14" height="16" rx="2" fill="url(#glas)" stroke="#94a3b8" stroke-width="0.6"/><rect x="${190 + i * 21}" y="158" width="14" height="4" rx="1.5" fill="#64748b"/>`).join("")}</g>
</g>
<g filter="url(#tsh)">
  <!-- Hammer -->
  <g><rect x="51" y="50" width="9" height="62" rx="4" fill="url(#holz)"/><rect x="52" y="50" width="3" height="62" fill="#e2b072" opacity="0.5"/><path d="M38,42 h30 a4,4 0 0 1 4,4 v10 a4,4 0 0 1 -4,4 h-30 Z" fill="#4a5361"/><rect x="66" y="42" width="12" height="18" rx="2" fill="#2b313c"/><rect x="40" y="44" width="26" height="4" rx="2" fill="#6b7481" opacity="0.7"/><circle cx="72" cy="51" r="1.8" fill="#9aa4b1"/><circle cx="71.4" cy="50.4" r="0.6" fill="#e8edf3"/><rect x="41" y="55" width="24" height="1.5" fill="#20252e" opacity="0.5"/><rect x="53.5" y="100" width="1.2" height="10" fill="#3a2510" opacity="0.4"/></g>
  <!-- Schraubendreher -->
  <g><rect x="103" y="40" width="14" height="32" rx="6" fill="url(#griffrot)"/><rect x="106" y="43" width="3" height="26" fill="#fff" opacity="0.4"/><rect x="104.5" y="46" width="11" height="1" fill="#7a1a1a" opacity="0.5"/><rect x="104.5" y="52" width="11" height="1" fill="#7a1a1a" opacity="0.5"/><rect x="104.5" y="58" width="11" height="1" fill="#7a1a1a" opacity="0.5"/><rect x="107" y="70" width="6" height="44" rx="2" fill="url(#chrom)"/><rect x="108" y="72" width="1.4" height="40" fill="#fff" opacity="0.55"/><rect x="108" y="112" width="4" height="8" fill="#556"/></g>
  <!-- Zange -->
  <g><path d="M150,46 L161,88 M172,46 L161,88" stroke="url(#chrom)" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M151.5,48 L160,80 M170.5,48 L162,80" stroke="#fff" stroke-width="1" opacity="0.5" fill="none"/><circle cx="161" cy="70" r="3.4" fill="#8a95a3" stroke="#5a626e" stroke-width="0.8"/><circle cx="161" cy="70" r="1.1" fill="#3a4048"/><rect x="152" y="88" width="6" height="20" rx="3" fill="#fff" opacity="0.22"/><rect x="164" y="88" width="6" height="20" rx="3" fill="#fff" opacity="0.22"/></g>
  <!-- Säge -->
  <g><rect x="205" y="50" width="72" height="12" rx="4" fill="url(#holz)"/><rect x="206" y="51" width="70" height="3" fill="#e2b072" opacity="0.5"/><circle cx="216" cy="56" r="2.1" fill="#5a626e"/><circle cx="215.4" cy="55.4" r="0.7" fill="#dfe4ea"/><circle cx="234" cy="56" r="2.1" fill="#5a626e"/><circle cx="233.4" cy="55.4" r="0.7" fill="#dfe4ea"/><path d="M206,64 L288,64 L288,73 L206,73 Z" fill="url(#metall)"/><rect x="208" y="65" width="78" height="1.3" fill="#fff" opacity="0.5"/><path d="M208,73 ${Array.from({ length: 20 }, () => `l4,5 l4,-5`).join(" ")}" fill="none" stroke="#7c8694" stroke-width="1.4"/></g>
  <!-- Bohrmaschine -->
  <g><path d="M300,66 q-14,20 -30,18 q-14,-2 -22,10" fill="none" stroke="#12181f" stroke-width="3.2" stroke-linecap="round"/><path d="M300,66 q-14,20 -30,18 q-14,-2 -22,10" fill="none" stroke="#3a4655" stroke-width="1" stroke-linecap="round" opacity="0.6"/><rect x="298" y="44" width="50" height="28" rx="9" fill="url(#griffblau)"/><rect x="302" y="47" width="40" height="4" rx="2" fill="#fff" opacity="0.35"/><circle cx="306" cy="66" r="1.6" fill="#0f4462"/><circle cx="340" cy="66" r="1.6" fill="#0f4462"/><rect x="320" y="70" width="16" height="28" rx="4" fill="#1a5f88"/><rect x="322" y="72" width="3" height="24" fill="#4a9fc9" opacity="0.5"/><rect x="326" y="86" width="4" height="1" fill="#0c3a52"/><rect x="326" y="90" width="4" height="1" fill="#0c3a52"/><rect x="346" y="52" width="22" height="11" rx="5" fill="url(#chrom)"/><rect x="347" y="54" width="20" height="1.4" fill="#fff" opacity="0.55"/><rect x="368" y="54" width="12" height="6" rx="3" fill="#8a95a3"/></g>
</g>
<!-- Werkbank-Ablage -->
<g filter="url(#tsh)">
  <g><rect x="58" y="148" width="42" height="32" rx="5" fill="#84c743"/><rect x="60" y="150" width="38" height="4" fill="#a8e06a" opacity="0.7"/><rect x="65" y="156" width="28" height="13" rx="2" fill="#08351a"/><text x="79" y="166" font-size="8" fill="#7dffa0" text-anchor="middle" font-family="monospace">V·A·Ω</text><path d="M66,157 l14,0 l-9,11 l-6,0 Z" fill="url(#glas)"/><circle cx="70" cy="175" r="2.4" fill="#0b3d16"/><circle cx="70" cy="175" r="1" fill="#2f7a3f"/><circle cx="88" cy="175" r="2.4" fill="#0b3d16"/><circle cx="88" cy="175" r="1" fill="#2f7a3f"/><g stroke="#4d7a24" stroke-width="0.7">${Array.from({ length: 7 }, (_, i) => `<line x1="79" y1="175" x2="${79 + 4.5 * Math.cos((i / 6) * Math.PI - Math.PI)}" y2="${175 + 4.5 * Math.sin((i / 6) * Math.PI - Math.PI)}"/>`).join("")}</g><circle cx="62" cy="152" r="1" fill="#557a2e"/><circle cx="96" cy="152" r="1" fill="#557a2e"/></g>
  <g><rect x="148" y="148" width="34" height="32" rx="7" fill="#a3d030"/><rect x="150" y="150" width="30" height="4" fill="#c7e85a" opacity="0.7"/><rect x="176" y="156" width="24" height="9" rx="1" fill="#f5d642"/><rect x="176" y="156" width="24" height="2" fill="#fff" opacity="0.4"/><g stroke="#7a5c08" stroke-width="0.6">${Array.from({ length: 11 }, (_, i) => `<line x1="${178 + i * 2}" y1="165" x2="${178 + i * 2}" y2="${i % 5 === 0 ? 159 : 162}"/>`).join("")}</g><circle cx="165" cy="166" r="7" fill="#eab308" opacity="0.5"/><circle cx="165" cy="166" r="3" fill="#a8760a" opacity="0.6"/><circle cx="165" cy="166" r="1" fill="#3a2a04"/><circle cx="153" cy="153" r="1.1" fill="#6f8f1f"/><circle cx="177" cy="153" r="1.1" fill="#6f8f1f"/></g>
  <g><rect x="248" y="144" width="28" height="36" rx="5" fill="url(#griffblau)"/><rect x="250" y="147" width="24" height="4" fill="#fff" opacity="0.3"/><rect x="251" y="151" width="2.5" height="26" fill="#fff" opacity="0.25"/><circle cx="252" cy="176" r="1.2" fill="#0f4462"/><circle cx="272" cy="176" r="1.2" fill="#0f4462"/><rect x="254" y="180" width="16" height="16" rx="2" fill="#0e7490"/><rect x="256" y="182" width="12" height="1.2" fill="#3aa9c9" opacity="0.6"/><rect x="257" y="192" width="10" height="2" rx="1" fill="#0a5266"/><rect x="270" y="148" width="16" height="9" rx="3" fill="url(#chrom)"/><rect x="271" y="149.5" width="14" height="1.3" fill="#fff" opacity="0.55"/></g>
</g>
<!-- ww Vordergrund-Kleinkram -->
<g filter="url(#tsh)">
  <!-- Farbdose -->
  <g><rect x="22" y="164" width="26" height="22" rx="2" fill="url(#wwCanRed)" stroke="#7f1d1d" stroke-width="0.8"/><rect x="20" y="161.5" width="30" height="4" rx="2" fill="#94a3b8"/><path d="M22,162 q13,-9 26,0" fill="none" stroke="#64748b" stroke-width="1.5"/><rect x="26" y="170" width="18" height="9" rx="1" fill="#fee2e2" opacity="0.85"/></g>
  <!-- Spraydosen -->
  <g><rect x="110" y="158" width="13" height="28" rx="3" fill="url(#wwCanBlue)" stroke="#1e3a8a" stroke-width="0.6"/><rect x="111.5" y="152" width="10" height="7" rx="2" fill="#334155"/><rect x="114.5" y="149" width="4" height="4" rx="1" fill="#64748b"/></g>
  <g><rect x="128" y="162" width="13" height="24" rx="3" fill="url(#wwCanRed)" stroke="#7f1d1d" stroke-width="0.6"/><rect x="129.5" y="156" width="10" height="7" rx="2" fill="#334155"/><rect x="132.5" y="153" width="4" height="4" rx="1" fill="#64748b"/></g>
  <!-- Schraubstock -->
  <g><rect x="316" y="182" width="10" height="12" rx="1" fill="#475569"/><path d="M308,168 h30 v6 q-15,5 -30,0 Z" fill="url(#wwSteel)" stroke="#334155" stroke-width="0.8"/><rect x="308" y="162" width="8" height="8" rx="1" fill="#64748b" stroke="#334155" stroke-width="0.6"/><rect x="330" y="162" width="8" height="8" rx="1" fill="#94a3b8" stroke="#334155" stroke-width="0.6"/><rect x="334" y="171" width="20" height="3.5" rx="1.5" fill="url(#chrom)"/><circle cx="356" cy="172.5" r="4" fill="#475569"/></g>
</g>
<g fill="#c98a48" opacity="0.5">${Array.from({ length: 16 }, (_, i) => `<ellipse cx="${20 + i * 23}" cy="${186 + (i % 3)}" rx="${1.5 + (i % 2)}" ry="0.8" transform="rotate(${i * 24} ${20 + i * 23} 186)"/>`).join("")}</g>
`;

const WERK_POS: Record<string, { x: number; y: number }> = {
  bank: { x: 50, y: 77 },
  "hammer-kopf": { x: 14, y: 19 }, "hammer-stiel": { x: 14, y: 33 },
  schraubendreher: { x: 27, y: 30 }, zange: { x: 40, y: 33 }, saege: { x: 61, y: 24 },
  bohrmaschine: { x: 83, y: 22 }, bohrer: { x: 93, y: 22 }, schleifer: { x: 90, y: 40 },
  akkuschrauber: { x: 66, y: 62 }, multimeter: { x: 20, y: 63 }, massband: { x: 42, y: 63 },
  schutzbrille: { x: 50, y: 42 }, wasserwaage: { x: 45, y: 57 }, schraubstock: { x: 83, y: 78 },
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
        [{ label: "Regel", wert: "Ordnung = Sicherheit" }, { label: "Zweck", wert: "Stabile Fläche" }], 1.2),
      // — Handwerkzeug —
      T("hammer-kopf", "🔨 Hammer", -0.72, 0.24, 0.12, "#57534e", "hand",
        { art: "box", masse: { x: 0.06, y: 0.05, z: 0.11 } },
        "Schlägt Nägel ein und formt Material — Kraft durch Hebel und Masse des Kopfes.",
        [{ label: "Prinzip", wert: "Impuls" }, { label: "Kopf", wert: "Stahl gehärtet" }], 1),
      T("hammer-stiel", "🪵 Hammerstiel", -0.72, 0.34, 0.12, "#b45309", "hand",
        { art: "zylinder", masse: { r: 0.02, h: 0.2 } },
        "Der Stiel verlängert den Hebel — Holz oder Fiberglas dämpft den Schlag.",
        [{ label: "Material", wert: "Holz/Fiberglas" }, { label: "Zweck", wert: "Hebel + Dämpfung" }], 0.7),
      T("schraubendreher", "🪛 Schraubendreher", -0.42, 0.28, -0.14, "#eab308", "hand",
        { art: "zylinder", masse: { r: 0.02, h: 0.3 }, dreh: { z: RAD * 0.5 } },
        "Überträgt Drehmoment auf Schrauben — Kreuz- (PH) oder Schlitzprofil.",
        [{ label: "Typen", wert: "PH/PZ/Torx" }, { label: "Überträgt", wert: "Drehmoment" }], 0.9),
      T("zange", "🗜 Zange", -0.16, 0.3, 0.16, "#fbbf24", "hand",
        { art: "box", masse: { x: 0.03, y: 0.02, z: 0.16 } },
        "Greift, hält und schneidet — verlängerter Hebel für mehr Kraft.",
        [{ label: "Hebel", wert: "Kraftverstärkung" }, { label: "Kann", wert: "Greifen/Schneiden" }], 0.9),
      T("saege", "🪚 Säge", 0.12, 0.3, -0.16, "#f97316", "hand",
        { art: "box", masse: { x: 0.28, y: 0.005, z: 0.05 } },
        "Trennt Material durch gezahnte Schneide — jeder Zahn trägt einen Span ab.",
        [{ label: "Schnitt", wert: "Zahnung" }, { label: "Zähne", wert: "Je Zahn ein Span" }], 1),
      // — Elektrowerkzeug —
      T("bohrmaschine", "🔩 Bohrmaschine", 0.42, 0.26, 0.18, "#38bdf8", "elektro",
        { art: "box", masse: { x: 0.12, y: 0.08, z: 0.07 } },
        "Dreht Bohrer mit hoher Drehzahl — Elektromotor treibt das Bohrfutter an.",
        [{ label: "Antrieb", wert: "E-Motor" }, { label: "Regelbar", wert: "Drehzahl" }], 1.1),
      T("bohrer", "🌀 Bohrer", 0.6, 0.28, 0.18, "#cbd5e1", "elektro",
        { art: "zylinder", masse: { r: 0.012, h: 0.18 }, dreh: { z: RAD } },
        "Das Bohrfutter spannt den Bohrer — Spiralnut führt die Späne aus dem Loch.",
        [{ label: "Wechsel", wert: "Bohrfutter" }, { label: "Spiralnut", wert: "Führt Späne ab" }], 0.7),
      T("schleifer", "🌀 Winkelschleifer", 0.66, 0.28, -0.16, "#0ea5e9", "elektro",
        { art: "zylinder", masse: { r: 0.1, h: 0.02 }, dreh: { x: RAD } },
        "Glättet und trennt mit rotierender Scheibe — Reibung trägt Material ab. Immer mit Schutzbrille!",
        [{ label: "Wirkung", wert: "Abrasion" }, { label: "Scheibe", wert: "Hohe Drehzahl" }], 1),
      T("akkuschrauber", "🔋 Akkuschrauber", 0.2, 0.28, 0.26, "#7dd3fc", "elektro",
        { art: "box", masse: { x: 0.05, y: 0.09, z: 0.05 } },
        "Schraubt kabellos mit einstellbarem Drehmoment — Akku als Energiequelle.",
        [{ label: "Energie", wert: "Akku" }, { label: "Drehmoment", wert: "Einstellbar" }], 1),
      // — Messgeräte —
      T("multimeter", "📟 Multimeter", -0.05, 0.26, 0.26, "#a3e635", "mess",
        { art: "box", masse: { x: 0.07, y: 0.02, z: 0.11 } },
        "Misst Spannung, Strom und Widerstand — das wichtigste Werkzeug der Elektrik.",
        [{ label: "Misst", wert: "V · A · Ω" }, { label: "Einsatz", wert: "Fehlersuche" }], 0.9),
      T("massband", "📏 Massband", -0.3, 0.28, 0.24, "#84cc16", "mess",
        { art: "box", masse: { x: 0.06, y: 0.04, z: 0.06 } },
        "Misst Längen präzise — Grundlage für sauberes Arbeiten (erst messen, dann schneiden).",
        [{ label: "Regel", wert: "2× messen" }, { label: "Aufrollbar", wert: "Federzug" }], 0.8),
      // — Ergänzte Hintergrund-Objekte —
      T("schutzbrille", "🥽 Schutzbrille", -0.5, 0.2, 0.3, "#38bdf8", "hand",
        { art: "box", masse: { x: 0.1, y: 0.03, z: 0.05 } },
        "Schützt die Augen vor Spänen, Staub und Funken — beim Bohren, Sägen und Schleifen unverzichtbar.",
        [{ label: "Regel", wert: "Immer tragen" }, { label: "Schützt", wert: "Augen" }], 0.6),
      T("wasserwaage", "📐 Wasserwaage", 0, 0.3, -0.3, "#a3e635", "mess",
        { art: "box", masse: { x: 0.32, y: 0.02, z: 0.03 } },
        "Prüft, ob eine Fläche waagerecht oder senkrecht ist — die Luftblase steht mittig, wenn es stimmt.",
        [{ label: "Anzeige", wert: "Luftblase" }, { label: "Prüft", wert: "Waage/Lot" }], 0.9),
      T("schraubstock", "🗜 Schraubstock", 0.35, 0.4, -0.25, "#92400e", "werkbank",
        { art: "box", masse: { x: 0.08, y: 0.06, z: 0.06 } },
        "Spannt Werkstücke fest ein — beide Hände bleiben frei zum sicheren Bearbeiten.",
        [{ label: "Nutzen", wert: "Feste Einspannung" }, { label: "Antrieb", wert: "Spindel" }], 0.9),
    ].map((t) => ({ ...t, bild: WERK_POS[t.id] })),
    bildSvg: WERK_SVG,
    bildViewBox: "0 0 400 220",
    hinweis: "RED Workshop ist ein schematischer Lern-Explorer.",
  };
}
