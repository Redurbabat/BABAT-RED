import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* 🏠 RED Home — Zuhause-Explorer als echtes 3D-Modell (Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

/* 🖼 Selbst gezeichnete Haus-Illustration (Querschnitt, realistisch: Dachziegel,
 * warmes Innenlicht, Glas-Solarpanel, Schatten, kein Foto). */
const HOME_SVG = `
<defs>
  <linearGradient id="wand2" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#fbeee3"/><stop offset="1" stop-color="#e4c6b0"/></linearGradient>
  <linearGradient id="dach2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d15959"/><stop offset="1" stop-color="#822929"/></linearGradient>
  <linearGradient id="raum" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4dc"/><stop offset="1" stop-color="#f3ddb8"/></linearGradient>
  <linearGradient id="solar2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b5b8c"/><stop offset="0.5" stop-color="#1e2f4a"/><stop offset="1" stop-color="#4b74a8"/></linearGradient>
  <linearGradient id="glas2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dbeafe"/><stop offset="0.5" stop-color="#93c5fd"/><stop offset="1" stop-color="#bfdbfe"/></linearGradient>
  <linearGradient id="tuer2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5a3b"/><stop offset="1" stop-color="#5e3a22"/></linearGradient>
  <linearGradient id="gras2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fae2a"/><stop offset="1" stop-color="#3f6b12"/></linearGradient>
  <filter id="hsh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#000" flood-opacity="0.3"/></filter>
  <linearGradient id="hhSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#aee1f9"/><stop offset="0.55" stop-color="#d5eef9"/><stop offset="1" stop-color="#eef7ec"/></linearGradient>
  <radialGradient id="hhSun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fffbe6"/><stop offset="0.6" stop-color="#fde047"/><stop offset="1" stop-color="#f59e0b"/></radialGradient>
  <linearGradient id="hhLeaf" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#86c34a"/><stop offset="1" stop-color="#3f6b1f"/></linearGradient>
  <linearGradient id="hhCar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef4444"/><stop offset="1" stop-color="#991b1b"/></linearGradient>
</defs>
<!-- 🌤 Aussenumgebung / Garten (Hintergrund, hinter dem Haus) -->
<rect x="0" y="0" width="400" height="300" fill="url(#hhSky)"/>
<ellipse cx="86" cy="274" rx="140" ry="40" fill="#a7d08c" opacity="0.45"/>
<ellipse cx="330" cy="276" rx="130" ry="34" fill="#8fbf6e" opacity="0.4"/>
<!-- Sonne mit Glow + Strahlen -->
<circle cx="52" cy="48" r="28" fill="#fde68a" opacity="0.25"/>
<circle cx="52" cy="48" r="19" fill="#fef08a" opacity="0.5"/>
<g stroke="#fcd34d" stroke-width="2" stroke-linecap="round" opacity="0.6">${Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return `<line x1="${(52 + Math.cos(a) * 21).toFixed(1)}" y1="${(48 + Math.sin(a) * 21).toFixed(1)}" x2="${(52 + Math.cos(a) * 28).toFixed(1)}" y2="${(48 + Math.sin(a) * 28).toFixed(1)}"/>`; }).join("")}</g>
<circle cx="52" cy="48" r="13" fill="url(#hhSun)"/>
<!-- Wolken -->
<g class="red-drift" fill="#ffffff" opacity="0.9"><ellipse cx="120" cy="50" rx="20" ry="11"/><ellipse cx="136" cy="46" rx="14" ry="11"/><ellipse cx="104" cy="54" rx="13" ry="9"/></g>
<g class="red-drift" fill="#ffffff" opacity="0.82"><ellipse cx="342" cy="42" rx="22" ry="11"/><ellipse cx="358" cy="38" rx="13" ry="10"/><ellipse cx="326" cy="46" rx="12" ry="8"/></g>
<g fill="#ffffff" opacity="0.68"><ellipse cx="372" cy="104" rx="15" ry="8"/><ellipse cx="383" cy="100" rx="10" ry="7"/></g>
<!-- Voegel -->
<g stroke="#475569" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.7"><path d="M150 74 q5 -5 10 0 q5 -5 10 0"/><path d="M178 90 q4 -4 8 0 q4 -4 8 0"/><path d="M120 96 q4 -4 8 0 q4 -4 8 0"/></g>
<!-- Baum links (hinter dem Haus) -->
<rect x="29" y="176" width="11" height="98" rx="3" fill="#6b4423"/>
<path d="M35 208 l-13 -11 M36 226 l14 -9" stroke="#6b4423" stroke-width="4" stroke-linecap="round" fill="none"/>
<circle cx="34" cy="158" r="30" fill="url(#hhLeaf)"/><circle cx="14" cy="172" r="19" fill="url(#hhLeaf)"/><circle cx="53" cy="172" r="19" fill="url(#hhLeaf)"/><circle cx="34" cy="184" r="21" fill="url(#hhLeaf)"/>
<g fill="#a7e05a" opacity="0.5">${Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return `<circle cx="${(34 + Math.cos(a) * 18).toFixed(1)}" cy="${(166 + Math.sin(a) * 16).toFixed(1)}" r="3"/>`; }).join("")}</g>
<!-- Buesche rechts -->
<g><circle cx="348" cy="260" r="17" fill="url(#hhLeaf)"/><circle cx="366" cy="264" r="13" fill="url(#hhLeaf)"/><circle cx="356" cy="251" r="12" fill="url(#hhLeaf)"/></g>
<!-- Gartenzaun links + rechts -->
<g fill="#efe0c4" stroke="#b99a6b" stroke-width="1">${Array.from({ length: 5 }, (_, i) => `<rect x="${4 + i * 12}" y="248" width="6" height="23" rx="1"/>`).join("")}<rect x="2" y="253" width="60" height="4"/><rect x="2" y="262" width="60" height="4"/></g>
<g fill="#efe0c4" stroke="#b99a6b" stroke-width="1">${Array.from({ length: 5 }, (_, i) => `<rect x="${338 + i * 12}" y="248" width="6" height="23" rx="1"/>`).join("")}<rect x="336" y="253" width="62" height="4"/><rect x="336" y="262" width="62" height="4"/></g>
<ellipse cx="200" cy="284" rx="145" ry="13" fill="#000" opacity="0.28" filter="url(#hsh)"/>
<!-- Gras-/Bodenlinie -->
<rect x="34" y="272" width="332" height="10" rx="3" fill="url(#gras2)" opacity="0.9"/>
<g stroke="#65a30d" stroke-width="2" stroke-linecap="round" opacity="0.85">${Array.from({ length: 17 }, (_, i) => `<line x1="${46 + i * 18}" y1="273" x2="${46 + i * 18}" y2="265"/>`).join("")}</g>
<!-- Fundament + Schraffur -->
<rect x="70" y="252" width="260" height="20" rx="3" fill="#5b616b"/><rect x="70" y="252" width="260" height="5" rx="2" fill="#7b828d"/>
<g stroke="#3f444c" stroke-width="1" opacity="0.4">${Array.from({ length: 13 }, (_, i) => `<line x1="${74 + i * 20}" y1="270" x2="${84 + i * 20}" y2="254"/>`).join("")}</g>
<g filter="url(#hsh)">
  <polygon points="200,58 342,142 58,142" fill="url(#dach2)" stroke="#6f2222" stroke-width="2"/>
  <!-- Dachziegel-Reihen -->
  <g stroke="#7c2626" stroke-width="1" fill="none" opacity="0.5">${[100, 112, 124, 138].map((y) => { const hw = ((y - 58) / 84) * 142; const x0 = 200 - hw; const seg = Math.max(2, Math.round((hw * 2) / 14)); const w = (hw * 2) / seg; const arcs = Array.from({ length: seg }, () => `q ${(w / 2).toFixed(1)} 5 ${w.toFixed(1)} 0`).join(" "); return `<path d="M ${x0.toFixed(1)} ${y} ${arcs}"/>`; }).join("")}</g>
  <polygon points="200,58 210,64 68,142 58,142" fill="#fff" opacity="0.12"/>
  <rect x="146" y="92" width="76" height="34" rx="2" fill="url(#solar2)" stroke="#93c5fd" stroke-width="1.5" transform="rotate(-30 184 109)"/>
  <g stroke="#93c5fd" stroke-width="0.7" opacity="0.55" transform="rotate(-30 184 109)">${Array.from({ length: 7 }, (_, i) => `<line x1="${(146 + (i + 1) * 9.5).toFixed(1)}" y1="92" x2="${(146 + (i + 1) * 9.5).toFixed(1)}" y2="126"/>`).join("")}${Array.from({ length: 2 }, (_, j) => `<line x1="146" y1="${(92 + (j + 1) * 11.3).toFixed(1)}" x2="222" y2="${(92 + (j + 1) * 11.3).toFixed(1)}"/>`).join("")}</g>
  <!-- Schornstein + Rauch -->
  <rect x="252" y="76" width="16" height="40" fill="#7a4a34" stroke="#3f2a1a" stroke-width="1.5"/>
  <rect x="248" y="72" width="24" height="8" rx="1" fill="#5e3a22"/>
  <g fill="#cbd5e1"><circle class="red-smoke" cx="260" cy="64" r="4"/><circle class="red-smoke2" cx="266" cy="55" r="5"/><circle class="red-smoke3" cx="273" cy="45" r="6"/></g>
  <rect x="80" y="142" width="240" height="110" fill="url(#wand2)" stroke="#c9a58c" stroke-width="2"/>
  <!-- Raum-Innenlicht -->
  <rect x="84" y="146" width="112" height="50" fill="url(#raum)" opacity="0.75"/><rect x="204" y="146" width="112" height="50" fill="url(#raum)" opacity="0.75"/>
  <rect x="84" y="200" width="112" height="48" fill="url(#raum)" opacity="0.55"/><rect x="204" y="200" width="112" height="48" fill="url(#raum)" opacity="0.55"/>
  <!-- Putz-/Backstein-Textur -->
  <g stroke="#c9a58c" stroke-width="0.5" opacity="0.16">${Array.from({ length: 8 }, (_, i) => `<line x1="82" y1="${149 + i * 13}" x2="318" y2="${149 + i * 13}"/>`).join("")}${Array.from({ length: 16 }, (_, i) => { const r = Math.floor(i / 8); const c = i % 8; const x = 92 + c * 28 + (r % 2) * 14; const y = 156 + r * 46; return `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 20}"/>`; }).join("")}</g>
  <line x1="200" y1="142" x2="200" y2="252" stroke="#c9a58c" stroke-width="3"/>
  <line x1="80" y1="198" x2="320" y2="198" stroke="#c9a58c" stroke-width="3"/>
  <!-- Fenster mit Rahmen + Glasreflex -->
  <g>
    <rect x="88" y="150" width="22" height="26" rx="1" fill="#f8fafc" stroke="#9c8065" stroke-width="2"/><rect x="91" y="153" width="16" height="20" fill="url(#glas2)"/><line x1="99" y1="153" x2="99" y2="173" stroke="#f8fafc" stroke-width="1.5"/><line x1="91" y1="163" x2="107" y2="163" stroke="#f8fafc" stroke-width="1.5"/><polygon points="93,171 100,153 104,153 97,171" fill="#fff" opacity="0.35"/>
    <rect x="290" y="150" width="22" height="26" rx="1" fill="#f8fafc" stroke="#9c8065" stroke-width="2"/><rect x="293" y="153" width="16" height="20" fill="url(#glas2)"/><line x1="301" y1="153" x2="301" y2="173" stroke="#f8fafc" stroke-width="1.5"/><line x1="293" y1="163" x2="309" y2="163" stroke="#f8fafc" stroke-width="1.5"/><polygon points="295,171 302,153 306,153 299,171" fill="#fff" opacity="0.35"/>
  </g>
  <!-- kleine Moebel-Andeutungen -->
  <g>
    <rect x="112" y="184" width="52" height="12" rx="3" fill="#d97ea6" opacity="0.8"/><rect x="112" y="176" width="11" height="12" rx="2" fill="#c76b95" opacity="0.8"/>
    <rect x="232" y="184" width="54" height="12" rx="2" fill="#c98a5a" opacity="0.8"/><rect x="270" y="176" width="16" height="8" rx="1" fill="#a86b3d" opacity="0.8"/>
    <rect x="150" y="240" width="48" height="10" rx="3" fill="#e0a3c0" opacity="0.8"/><rect x="150" y="234" width="14" height="8" rx="2" fill="#f3d0e2" opacity="0.85"/>
    <rect x="230" y="240" width="42" height="10" rx="5" fill="#bfe3f0" opacity="0.85"/>
  </g>
  <!-- Haustuer -->
  <rect x="296" y="208" width="24" height="44" rx="2" fill="#3f2a1a"/><rect x="299" y="211" width="18" height="41" fill="url(#tuer2)"/><rect x="302" y="215" width="12" height="13" rx="1" fill="#000" opacity="0.12"/><rect x="302" y="232" width="12" height="16" rx="1" fill="#000" opacity="0.12"/><circle cx="314" cy="232" r="1.6" fill="#fde68a"/>
  <g font-size="26" text-anchor="middle"><text x="140" y="180">🛋</text><text x="260" y="180">🍳</text><text x="140" y="236">🛏</text><text x="260" y="236">🚿</text></g>
</g>
<circle cx="140" cy="152" r="6" fill="#fde68a"/><circle cx="140" cy="152" r="11" fill="#fde68a" opacity="0.35"/>
<rect x="194" y="206" width="12" height="16" rx="2" fill="#e2e8f0" stroke="#0ea5e9" stroke-width="1.5"/><rect x="197" y="214" width="6" height="4" fill="#0ea5e9"/>
<circle cx="302" cy="150" r="5" fill="#7dd3fc"/>
<rect x="86" y="214" width="18" height="28" rx="3" fill="#84cc16" stroke="#4d7c0f" stroke-width="1"/><rect x="88" y="216" width="14" height="4" fill="#bef264"/>
<!-- 🚗 Auto in der Einfahrt (Vordergrund, links) -->
<path d="M0 273 l80 0 l-11 -16 l-58 0 z" fill="#9ca3af" opacity="0.45"/>
<g>
  <ellipse cx="40" cy="272" rx="36" ry="6" fill="#000" opacity="0.18"/>
  <path d="M8 259 q1 -13 13 -14 l30 0 q11 1 15 8 l6 6 0 0 z" fill="url(#hhCar)" stroke="#7f1d1d" stroke-width="1"/>
  <rect x="6" y="258" width="66" height="7" rx="3" fill="url(#hhCar)"/>
  <path d="M22 246 l25 0 q7 0 11 6 l-47 0 q3 -6 11 -6 z" fill="#cfe6fb" stroke="#7f1d1d" stroke-width="0.8"/>
  <line x1="37" y1="245" x2="37" y2="252" stroke="#7f1d1d" stroke-width="1.5"/>
  <circle cx="23" cy="266" r="7" fill="#1f2937"/><circle cx="23" cy="266" r="3" fill="#9ca3af"/>
  <circle cx="57" cy="266" r="7" fill="#1f2937"/><circle cx="57" cy="266" r="3" fill="#9ca3af"/>
  <circle cx="68" cy="257" r="2" fill="#fef3c7"/>
</g>
<!-- 🌷 Blumen + Grasbueschel (Vordergrund) -->
<g>${[112, 176, 250, 348].map((x, i) => { const c = ["#f472b6", "#f59e0b", "#e879f9", "#fb7185"][i]; return `<g><line x1="${x}" y1="279" x2="${x}" y2="271" stroke="#4d7c0f" stroke-width="1.5"/><circle cx="${x}" cy="269" r="3.6" fill="${c}"/><circle cx="${x}" cy="269" r="1.5" fill="#fffbe6"/></g>`; }).join("")}</g>
<g stroke="#4d7c0f" stroke-width="1.5" stroke-linecap="round" opacity="0.85" fill="none">${Array.from({ length: 9 }, (_, i) => { const x = 44 + i * 36; return `<path d="M${x} 280 q-3 -6 -1 -10 M${x} 280 q3 -6 1 -10 M${x} 280 l0 -8"/>`; }).join("")}</g>
`;

const HOME_POS: Record<string, { x: number; y: number }> = {
  boden: { x: 50, y: 87 }, dach: { x: 50, y: 33 },
  wohnzimmer: { x: 35, y: 57 }, kueche: { x: 65, y: 57 }, schlaf: { x: 35, y: 76 }, bad: { x: 65, y: 76 },
  licht: { x: 35, y: 51 }, thermostat: { x: 50, y: 71 }, sicherheit: { x: 75, y: 50 },
  solar: { x: 46, y: 37 }, speicher: { x: 24, y: 76 },
  baum: { x: 8.5, y: 53 }, auto: { x: 10, y: 86 }, sonne: { x: 13, y: 16 },
};

export function baueZuhause(): SzeneModell {
  return {
    titel: "RED Home",
    akzent: "#f472b6",
    schichten: [
      { id: "haus", label: "Gebäude", farbe: "#9ca3af" },
      { id: "raeume", label: "Räume", farbe: "#f472b6" },
      { id: "technik", label: "Smart Home", farbe: "#38bdf8" },
      { id: "energie", label: "Energie", farbe: "#a3e635" },
    ],
    teile: [
      // — Gebäudehülle —
      T("boden", "🧱 Bodenplatte", 0, 0.42, 0, "#6b7280", "haus",
        { art: "box", masse: { x: 0.85, y: 0.03, z: 0.5 } },
        "Das Fundament trägt das ganze Haus — frostsicher gegründet und gedämmt.",
        [{ label: "Aufgabe", wert: "Tragen + Dämmen" }, { label: "Material", wert: "Stahlbeton" }], 1.2),
      T("dach", "🔺 Dach", 0, -0.5, 0, "#b91c1c", "haus",
        { art: "box", masse: { x: 0.78, y: 0.06, z: 0.46 }, dreh: { z: RAD * 0.06 } },
        "Schützt vor Wetter — Dämmung und Ausrichtung sind wichtig für Energie und Solar.",
        [{ label: "Nutzen", wert: "Schutz + Solar" }, { label: "Ausrichtung", wert: "Süden optimal" }], 1),
      // — Räume (als Kuben) —
      T("wohnzimmer", "🛋 Wohnzimmer", -0.5, 0.05, 0.22, "#f472b6", "raeume",
        { art: "box", masse: { x: 0.22, y: 0.28, z: 0.2 } },
        "Der Gemeinschaftsraum — Sofa, Licht und Medien. Gemütlichkeit durch warmes Licht.",
        [{ label: "Fokus", wert: "Aufenthalt" }, { label: "Licht", wert: "warm 2700 K" }], 1),
      T("kueche", "🍳 Küche", -0.5, 0.05, -0.22, "#ec4899", "raeume",
        { art: "box", masse: { x: 0.22, y: 0.28, z: 0.18 } },
        "Herzstück des Alltags — Herd, Kühlschrank und Vorrat. Hoher Stromverbrauch.",
        [{ label: "Geräte", wert: "Herd/Kühl" }, { label: "Tipp", wert: "A-Geräte sparen" }], 1),
      T("schlaf", "🛏 Schlafzimmer", 0.15, 0.05, 0.22, "#f9a8d4", "raeume",
        { art: "box", masse: { x: 0.22, y: 0.28, z: 0.2 } },
        "Rückzugsort für Erholung — Dunkelheit und Ruhe fördern guten Schlaf.",
        [{ label: "Ziel", wert: "Erholung" }, { label: "Temperatur", wert: "kühl 18 Grad" }], 1),
      T("bad", "🚿 Bad", 0.15, 0.05, -0.22, "#fbcfe8", "raeume",
        { art: "box", masse: { x: 0.22, y: 0.28, z: 0.18 } },
        "Wasser und Wärme — Lüften beugt Feuchtigkeit und Schimmel vor.",
        [{ label: "Tipp", wert: "lüften" }, { label: "Feuchte", wert: "unter 60 Prozent" }], 0.9),
      // — Smart Home —
      T("licht", "💡 Smart-Licht", -0.5, -0.2, 0, "#38bdf8", "technik",
        { art: "kugel", masse: { r: 0.05 } },
        "Steuerbares Licht per App oder Sprache — Szenen und Zeitpläne sparen Energie.",
        [{ label: "Steuerung", wert: "App/Sprache" }, { label: "Sparen", wert: "LED statt Halogen" }], 0.9),
      T("thermostat", "🌡 Thermostat", 0.02, 0.1, 0.4, "#0ea5e9", "technik",
        { art: "box", masse: { x: 0.04, y: 0.05, z: 0.02 } },
        "Regelt die Heizung nach Zeit und Anwesenheit — spart spürbar Heizkosten.",
        [{ label: "Spart", wert: "Heizkosten" }, { label: "Faustregel", wert: "1 Grad = 6% weniger" }], 0.9),
      T("sicherheit", "🔒 Sicherheit", 0.4, 0.1, 0.24, "#7dd3fc", "technik",
        { art: "kugel", masse: { r: 0.045 } },
        "Sensoren an Tür und Fenster, Rauchmelder und Kamera erhöhen die Sicherheit.",
        [{ label: "Pflicht", wert: "Rauchmelder" }, { label: "Melder", wert: "alle 10 Jahre neu" }], 0.9),
      // — Energie —
      T("solar", "☀️ Solaranlage", 0.2, -0.56, 0.12, "#1e293b", "energie",
        { art: "box", masse: { x: 0.3, y: 0.01, z: 0.24 }, dreh: { z: RAD * 0.06 } },
        "Erzeugt Strom aus Sonnenlicht — reduziert Kosten und CO₂.",
        [{ label: "Quelle", wert: "Sonne" }, { label: "Modul", wert: "rund 400 Watt" }], 1),
      T("speicher", "🔋 Stromspeicher", -0.68, 0.28, 0.2, "#84cc16", "energie",
        { art: "box", masse: { x: 0.06, y: 0.1, z: 0.06 } },
        "Speichert Solarstrom für abends — macht unabhängiger vom Netz.",
        [{ label: "Nutzen", wert: "Eigenverbrauch" }, { label: "Technik", wert: "Lithium-Akku" }], 0.9),
      // — Garten / Umwelt (Hintergrund-Objekte) —
      T("baum", "🌳 Baum", -0.78, 0.02, -0.3, "#3f6b1f", "energie",
        { art: "zylinder", masse: { r: 0.06, h: 0.12 } },
        "Ein Baum spendet Schatten, kühlt im Sommer die Luft und filtert Staub.",
        [{ label: "Nutzen", wert: "Schatten + O2" }, { label: "Kühlung", wert: "verdunstet Wasser" }], 1),
      T("auto", "🚗 Auto", -0.72, 0.34, 0.34, "#9ca3af", "haus",
        { art: "box", masse: { x: 0.12, y: 0.06, z: 0.07 } },
        "In der Einfahrt parkt das Auto — ein E-Auto kann direkt am Hausstrom laden.",
        [{ label: "Laden", wert: "am Hausstrom" }, { label: "Wallbox", wert: "lädt bis 11 kW" }], 0.9),
      T("sonne", "☀️ Sonne", -0.62, -0.6, -0.4, "#f59e0b", "energie",
        { art: "kugel", masse: { r: 0.1 } },
        "Die Sonne liefert Licht und Wärme — die Grundlage für Solarstrom und Tageslicht.",
        [{ label: "Liefert", wert: "Licht + Wärme" }, { label: "Vorteil", wert: "gratis + sauber" }], 1),
    ].map((t) => ({ ...t, bild: HOME_POS[t.id] })),
    bildSvg: HOME_SVG,
    bildViewBox: "0 0 400 300",
    hinweis: "RED Home ist ein schematischer Lern-Explorer.",
  };
}
