import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* ⚡ RED Electric — Schaltungs-Explorer als echtes 3D-Modell (Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

/* 🖼 Selbst gezeichnete Schaltungs-Illustration (Platine + Bauteile, realistisch:
 * glänzende Bauteile, leuchtende LED, Lötpunkte, Schatten, kein Foto). */
const ELEC_SVG = `
<defs>
  <radialGradient id="ledg" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#fff"/><stop offset="0.4" stop-color="#fca5a5"/><stop offset="1" stop-color="#b91c1c"/></radialGradient>
  <radialGradient id="ledGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fca5a5" stop-opacity="0.8"/><stop offset="1" stop-color="#fca5a5" stop-opacity="0"/></radialGradient>
  <linearGradient id="pcb" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#1c7a42"/><stop offset="1" stop-color="#0f4d2b"/></linearGradient>
  <linearGradient id="ic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3948"/><stop offset="1" stop-color="#111a24"/></linearGradient>
  <linearGradient id="chip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b8fce"/><stop offset="1" stop-color="#0e5680"/></linearGradient>
  <radialGradient id="via" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#3a2a12"/><stop offset="0.6" stop-color="#caa84a"/><stop offset="1" stop-color="#8a6c22"/></radialGradient>
  <linearGradient id="pin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2e8f0"/><stop offset="0.5" stop-color="#94a3b8"/><stop offset="1" stop-color="#64748b"/></linearGradient>
  <linearGradient id="ledBeam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fecaca" stop-opacity="0.55"/><stop offset="1" stop-color="#fecaca" stop-opacity="0"/></linearGradient>
  <filter id="esh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1" dy="2.5" stdDeviation="2" flood-color="#000" flood-opacity="0.4"/></filter>
  <filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <linearGradient id="ecElko" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#334155"/><stop offset="1" stop-color="#0b1220"/></linearGradient>
  <radialGradient id="ecCan" cx="0.4" cy="0.3" r="0.85"><stop offset="0" stop-color="#e2e8f0"/><stop offset="0.5" stop-color="#94a3b8"/><stop offset="1" stop-color="#475569"/></radialGradient>
  <linearGradient id="ecDisp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b2545"/><stop offset="1" stop-color="#041225"/></linearGradient>
</defs>
<ellipse cx="200" cy="236" rx="152" ry="11" fill="#000" opacity="0.24" filter="url(#esh)"/>
<rect x="30" y="40" width="340" height="170" rx="10" fill="url(#pcb)" stroke="#0a3a20" stroke-width="2"/>
<rect x="34" y="44" width="332" height="8" rx="4" fill="#fff" opacity="0.06"/>
<rect x="38" y="48" width="324" height="154" rx="7" fill="none" stroke="#dfe9c4" stroke-width="0.7" opacity="0.28" stroke-dasharray="2 3"/>
<g stroke="#dfe9c4" stroke-width="0.7" opacity="0.22" stroke-linecap="round"><path d="M52,60 H90"/><path d="M300,190 H352"/><path d="M52,190 H92"/><path d="M310,60 H352"/></g>
<g stroke="#cdb24e" stroke-width="2.4" fill="none" opacity="0.85" stroke-linecap="round"><path d="M90,110 H160 V70 H250"/><path d="M110,150 H230 V120 H300"/><path d="M90,110 V170 H170"/></g>
<g stroke="#b89a3e" stroke-width="1.3" fill="none" opacity="0.7" stroke-linecap="round"><path d="M250,70 H300 V96 H322"/><path d="M300,120 V150 H340"/><path d="M160,70 V52"/><path d="M82,162 H118"/><path d="M96,162 H118 V126"/><path d="M255,84 V66"/><path d="M186,66 H255"/><path d="M300,150 V166"/></g>
<g fill="#e6cf72">${Array.from({ length: 6 }, (_, i) => `<circle cx="${70 + i * 50}" cy="196" r="3.4"/><circle cx="${69 + i * 50}" cy="195" r="1.2" fill="#fffbe6"/>`).join("")}</g>
<g fill="#e6cf72">${Array.from({ length: 5 }, (_, i) => `<circle cx="${118 + i * 46}" cy="70" r="2.6"/><circle cx="${117 + i * 46}" cy="69" r="0.9" fill="#fffbe6"/>`).join("")}</g>
<g>${Array.from({ length: 7 }, (_, i) => `<circle cx="${62 + i * 46}" cy="98" r="3.1" fill="url(#via)"/><circle cx="${62 + i * 46}" cy="98" r="1.1" fill="#12331e"/>`).join("")}</g>
<g fill="#0e3f23" opacity="0.5">${Array.from({ length: 10 }, (_, i) => `<circle cx="${48 + i * 33}" cy="180" r="1.1"/>`).join("")}</g>
<g filter="url(#esh)">
  <rect x="58" y="84" width="48" height="22" rx="11" fill="#facc15"/><rect x="60" y="87" width="40" height="5" rx="2" fill="#fff" opacity="0.4"/><rect x="56" y="90" width="6" height="12" rx="2" fill="#a16207"/><rect x="106" y="92" width="5" height="8" rx="1.5" fill="#a16207"/><path d="M62,95 h5 M64.5,92.5 v5" stroke="#7c1414" stroke-width="1.3" stroke-linecap="round"/><path d="M100,95 h5" stroke="#7c1414" stroke-width="1.3" stroke-linecap="round"/>
  <g><rect x="148" y="59" width="38" height="13" rx="6" fill="#d8c07a"/><rect x="155" y="59" width="4" height="13" fill="#a11d1d"/><rect x="163" y="59" width="4" height="13" fill="#7c1414"/><rect x="171" y="59" width="4" height="13" fill="#d97706"/></g>
  <rect x="118" y="126" width="22" height="36" rx="7" fill="url(#chip)"/><rect x="121" y="120" width="14" height="10" rx="2" fill="#93c5fd"/><rect x="120" y="129" width="4" height="30" fill="#fff" opacity="0.25"/>
  <rect x="68" y="148" width="28" height="28" rx="4" fill="#4ade80"/><circle cx="82" cy="162" r="6" fill="#0b3d16"/><rect x="70" y="150" width="24" height="4" fill="#bbf7d0" opacity="0.6"/>
  <rect x="248" y="118" width="74" height="48" rx="6" fill="url(#ic)"/><rect x="256" y="126" width="58" height="20" rx="2" fill="#0a1622"/><circle cx="255" cy="125" r="1.8" fill="#334155"/><text x="285" y="140" font-size="8" fill="#5b8db5" text-anchor="middle" font-family="monospace">MCU U1</text><g fill="url(#pin)">${Array.from({ length: 8 }, (_, i) => `<rect x="${254 + i * 8.2}" y="166" width="3" height="7" rx="1"/>`).join("")}</g><g fill="url(#pin)">${Array.from({ length: 8 }, (_, i) => `<rect x="${254 + i * 8.2}" y="111" width="3" height="7" rx="1"/>`).join("")}</g><g fill="url(#pin)">${Array.from({ length: 5 }, (_, i) => `<rect x="240" y="${122 + i * 8.5}" width="8" height="3" rx="1"/><rect x="322" y="${122 + i * 8.5}" width="8" height="3" rx="1"/>`).join("")}</g>
  <rect x="318" y="68" width="32" height="22" rx="4" fill="#86efac"/><circle cx="334" cy="79" r="5" fill="#166534"/><g fill="url(#pin)">${Array.from({ length: 3 }, (_, i) => `<rect x="${322 + i * 9}" y="88" width="3" height="6" rx="1"/>`).join("")}</g>
  <g>${Array.from({ length: 4 }, (_, i) => `<rect x="${196 + i * 15}" y="176" width="9" height="5" rx="1" fill="#1e293b"/><rect x="${196 + i * 15}" y="176" width="9" height="1.6" fill="#475569"/>`).join("")}</g>
  <rect x="150" y="92" width="11" height="6" rx="1" fill="#2a2f36"/><rect x="150" y="92" width="11" height="2" fill="#0b0e11"/><rect x="200" y="102" width="6" height="9" rx="1" fill="#8a6a2a"/><rect x="200" y="102" width="6" height="2.4" fill="#c79a3e"/><rect x="308" y="100" width="10" height="5" rx="1" fill="#7f1d1d"/>
</g>
<path d="M255,66 L330,40 L330,92 Z" fill="url(#ledBeam)" opacity="0.65"/>
<g class="red-blink"><circle cx="255" cy="66" r="24" fill="url(#ledGlow)" filter="url(#glow)"/><circle cx="255" cy="66" r="18" fill="url(#ledGlow)"/></g><circle cx="255" cy="66" r="12" fill="url(#ledg)"/><circle cx="251" cy="62" r="3" fill="#fff"/><circle cx="258" cy="70" r="1.4" fill="#fff" opacity="0.7"/>
<g stroke="#b89a3e" stroke-width="1.3" fill="none" opacity="0.7" stroke-linecap="round"><path d="M46,136 V158 H70"/><path d="M215,88 V80 H238"/><path d="M328,119 H322"/><path d="M108,132 V145"/><path d="M345,136 V148"/></g>
<g fill="#e6cf72">${Array.from({ length: 4 }, () => 0).map((_, i) => `<circle cx="${212 + i * 34}" cy="205" r="2.6"/><circle cx="${211 + i * 34}" cy="204" r="0.9" fill="#fffbe6"/>`).join("")}</g>
<g filter="url(#esh)">
  <rect x="198" y="52" width="40" height="20" rx="3" fill="url(#ic)"/><rect x="201" y="55" width="34" height="6" rx="1.5" fill="#0a1622"/><circle cx="203" cy="55" r="1.4" fill="#334155"/><text x="218" y="65" font-size="6" fill="#5b8db5" text-anchor="middle" font-family="monospace">U2</text><g fill="url(#pin)">${Array.from({ length: 4 }, () => 0).map((_, i) => `<rect x="${202 + i * 8.6}" y="72" width="3" height="6" rx="1"/><rect x="${202 + i * 8.6}" y="46" width="3" height="6" rx="1"/>`).join("")}</g>
  <rect x="200" y="88" width="30" height="15" rx="6" fill="url(#ecCan)"/><rect x="203" y="90" width="24" height="4" rx="2" fill="#f1f5f9" opacity="0.6"/><text x="215" y="99.5" font-size="5.5" fill="#1e293b" text-anchor="middle" font-family="monospace">16MHz</text><g fill="url(#pin)"><rect x="203" y="103" width="3" height="6" rx="1"/><rect x="224" y="103" width="3" height="6" rx="1"/></g>
  <circle cx="46" cy="128" r="8" fill="url(#ecElko)" stroke="#0b1220" stroke-width="1"/><path d="M46,120.5 A7.5,7.5 0 0 1 53.5,128" fill="none" stroke="#cbd5e1" stroke-width="2.6"/><path d="M42,128 h4 M44,126 v4" stroke="#94a3b8" stroke-width="1" stroke-linecap="round"/>
  <path d="M100,124 v-4 a8,8 0 0 1 16,0 v4 z" fill="#1e293b"/><path d="M100,120 a8,8 0 0 1 16,0" fill="none" stroke="#475569" stroke-width="1"/><g fill="url(#pin)"><rect x="102" y="123" width="2.4" height="6" rx="1"/><rect x="107" y="123" width="2.4" height="6" rx="1"/><rect x="112" y="123" width="2.4" height="6" rx="1"/></g>
  <rect x="330" y="150" width="30" height="12" rx="2" fill="#111827"/><g fill="#e6cf72">${Array.from({ length: 4 }, () => 0).map((_, i) => `<circle cx="${337 + i * 7}" cy="156" r="2"/>`).join("")}</g><rect x="335" y="151" width="9" height="10" rx="2" fill="#dc2626"/><rect x="337" y="153" width="5" height="3" rx="1" fill="#fca5a5" opacity="0.6"/>
  <rect x="328" y="102" width="38" height="34" rx="3" fill="#0f172a" stroke="#1e293b" stroke-width="1"/><rect x="332" y="106" width="30" height="22" rx="1.5" fill="url(#ecDisp)"/><g stroke="#38bdf8" stroke-width="1" opacity="0.5">${Array.from({ length: 3 }, () => 0).map((_, i) => `<path d="M335,${111 + i * 5} h24"/>`).join("")}</g><g fill="url(#pin)">${Array.from({ length: 4 }, () => 0).map((_, i) => `<rect x="${333 + i * 8}" y="131" width="3" height="5" rx="1"/>`).join("")}</g>
  <g>${Array.from({ length: 5 }, () => 0).map((_, i) => `<rect x="${124 + i * 13}" y="188" width="9" height="5" rx="1" fill="#1e293b"/><rect x="${124 + i * 13}" y="188" width="9" height="1.6" fill="#64748b"/>`).join("")}</g>
  <g>${Array.from({ length: 4 }, () => 0).map((_, i) => `<rect x="${132 + i * 15}" y="176" width="7" height="9" rx="1" fill="#c79a3e"/><rect x="${132 + i * 15}" y="176" width="7" height="2.4" fill="#e0be6a"/>`).join("")}</g>
</g>
<g fill="none" stroke-linecap="round" opacity="0.9"><path d="M337,150 C346,132 300,120 264,118" stroke="#ef4444" stroke-width="2"/><path d="M344,150 C362,142 352,110 348,102" stroke="#3b82f6" stroke-width="2"/><path d="M228,95 C240,102 246,110 250,120" stroke="#22c55e" stroke-width="1.8"/></g>
<g fill="#e8f0d8" opacity="0.85" font-size="7" font-family="monospace" text-anchor="middle"><text x="167" y="82">R1</text><text x="129" y="176">C1</text><text x="255" y="90">D1</text><text x="82" y="184">SW1</text><text x="82" y="118">BAT</text><text x="334" y="102">S1</text><text x="218" y="49">U2</text><text x="46" y="146">C2</text><text x="108" y="140">Q1</text><text x="345" y="171">J1</text></g>
`;
const ELEC_POS: Record<string, { x: number; y: number }> = {
  board: { x: 50, y: 30 }, batterie: { x: 20, y: 40 }, netzteil: { x: 20, y: 68 },
  widerstand: { x: 42, y: 26 }, led: { x: 64, y: 26 }, kondensator: { x: 33, y: 58 },
  schalter: { x: 21, y: 63 }, arduino: { x: 71, y: 55 }, sensor: { x: 84, y: 31 },
  quarz: { x: 54, y: 38 }, transistor: { x: 27, y: 47 }, display: { x: 87, y: 48 },
};

export function baueSchaltung(): SzeneModell {
  return {
    titel: "RED Electric",
    akzent: "#facc15",
    schichten: [
      { id: "platine", label: "Platine", farbe: "#166534" },
      { id: "quelle", label: "Stromquelle", farbe: "#facc15" },
      { id: "bauteile", label: "Bauteile", farbe: "#38bdf8" },
      { id: "steuerung", label: "Steuerung", farbe: "#4ade80" },
    ],
    teile: [
      // — Platine (Bühne) —
      T("board", "🟩 Platine", 0, 0.32, 0, "#15803d", "platine",
        { art: "box", masse: { x: 0.8, y: 0.02, z: 0.45 } },
        "Die Leiterplatte trägt und verbindet alle Bauteile — Kupferbahnen ersetzen Kabel.",
        [{ label: "Verbindet", wert: "Kupferbahnen" }, { label: "Material", wert: "FR4-Glasfaser" }], 1.2),
      // — Quelle —
      T("batterie", "🔋 Batterie", -0.6, 0.16, 0.2, "#facc15", "quelle",
        { art: "zylinder", masse: { r: 0.05, h: 0.2 }, dreh: { z: RAD } },
        "Liefert Gleichspannung — treibt Elektronen durch den Stromkreis. Ohne Quelle kein Strom.",
        [{ label: "Grösse", wert: "Spannung U (V)" }, { label: "Reihe", wert: "Spannung addiert" }], 1),
      T("netzteil", "🔌 Netzteil", -0.55, 0.14, -0.2, "#eab308", "quelle",
        { art: "box", masse: { x: 0.1, y: 0.06, z: 0.08 } },
        "Wandelt 230 V Wechselstrom in eine sichere Kleinspannung für die Elektronik.",
        [{ label: "Aufgabe", wert: "AC→DC" }, { label: "Beispiel", wert: "5 V oder 12 V" }], 1),
      // — Bauteile —
      T("widerstand", "🟫 Widerstand", -0.2, 0.2, 0.16, "#a16207", "bauteile",
        { art: "zylinder", masse: { r: 0.02, h: 0.12 }, dreh: { z: RAD } },
        "Begrenzt den Strom — Ohmsches Gesetz: U = R × I. Schützt empfindliche Bauteile.",
        [{ label: "Gesetz", wert: "U = R·I" }, { label: "Ablesen", wert: "Farbringe codiert" }], 0.9),
      T("led", "💡 LED", 0.05, 0.18, 0.24, "#f87171", "bauteile",
        { art: "kugel", masse: { r: 0.045 } },
        "Leuchtet, wenn Strom in Durchlassrichtung fliesst — braucht einen Vorwiderstand.",
        [{ label: "Braucht", wert: "Vorwiderstand" }, { label: "Polung", wert: "Anode / Kathode" }], 0.9),
      T("kondensator", "⚡ Kondensator", -0.05, 0.16, -0.14, "#0ea5e9", "bauteile",
        { art: "zylinder", masse: { r: 0.035, h: 0.1 } },
        "Speichert Ladung kurzzeitig — glättet Spannung und puffert Energie.",
        [{ label: "Speichert", wert: "Ladung Q" }, { label: "Einheit", wert: "Farad (F)" }], 0.9),
      // — Steuerung —
      T("schalter", "🔘 Schalter", -0.35, 0.2, -0.05, "#4ade80", "steuerung",
        { art: "box", masse: { x: 0.05, y: 0.04, z: 0.05 } },
        "Öffnet oder schliesst den Stromkreis — nur ein geschlossener Kreis leitet Strom.",
        [{ label: "Zustand", wert: "auf/zu" }, { label: "Typen", wert: "Taster / Kippschalter" }], 0.85),
      T("arduino", "🧠 Mikrocontroller", 0.4, 0.2, 0.12, "#22c55e", "steuerung",
        { art: "box", masse: { x: 0.16, y: 0.02, z: 0.1 } },
        "Kleiner Mikrocontroller — liest Sensoren und steuert Bauteile per Programm.",
        [{ label: "Rolle", wert: "Steuerung" }, { label: "Enthält", wert: "CPU, RAM, Flash" }], 1.1),
      T("sensor", "📡 Sensor", 0.6, 0.18, -0.16, "#86efac", "steuerung",
        { art: "box", masse: { x: 0.05, y: 0.03, z: 0.04 } },
        "Misst Umwelt (Licht, Temperatur, Abstand) und liefert Signale an die Steuerung.",
        [{ label: "Beispiel", wert: "Temperatur" }, { label: "Ausgang", wert: "analog / digital" }], 0.85),
      T("quarz", "🔶 Quarz-Oszillator", 0.15, 0.16, -0.1, "#94a3b8", "bauteile",
        { art: "zylinder", masse: { r: 0.03, h: 0.08 }, dreh: { z: RAD } },
        "Ein Schwingquarz gibt dem Mikrocontroller einen sehr genauen Takt — hier 16 MHz, also 16 Millionen Schwingungen pro Sekunde.",
        [{ label: "Takt", wert: "16 MHz" }, { label: "Prinzip", wert: "Piezo-Schwingung" }], 0.85),
      T("transistor", "🎚 Transistor", -0.15, 0.18, -0.05, "#334155", "bauteile",
        { art: "box", masse: { x: 0.05, y: 0.05, z: 0.04 } },
        "Schaltet oder verstärkt Strom — ein kleines Signal am Basis-Anschluss steuert einen viel grösseren Strom.",
        [{ label: "Aufgabe", wert: "Schalten / Verstärken" }, { label: "Anschlüsse", wert: "Basis, Kollektor, E" }], 0.85),
      T("display", "🖥 Display", 0.55, 0.2, 0.18, "#0ea5e9", "steuerung",
        { art: "box", masse: { x: 0.09, y: 0.02, z: 0.07 } },
        "Zeigt Messwerte und Texte an — der Mikrocontroller sendet die Daten über wenige Steuerleitungen an das Modul.",
        [{ label: "Ansteuerung", wert: "digitale Signale" }, { label: "Typen", wert: "LCD / OLED" }], 0.9),
    ].map((t) => ({ ...t, bild: ELEC_POS[t.id] })),
    bildSvg: ELEC_SVG,
    bildViewBox: "0 0 400 250",
    hinweis: "RED Electric ist ein schematischer Lern-Explorer — immer sicher arbeiten.",
  };
}
