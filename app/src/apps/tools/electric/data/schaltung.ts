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
  <filter id="esh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1" dy="2.5" stdDeviation="2" flood-color="#000" flood-opacity="0.4"/></filter>
</defs>
<ellipse cx="200" cy="236" rx="152" ry="11" fill="#000" opacity="0.24" filter="url(#esh)"/>
<rect x="30" y="40" width="340" height="170" rx="10" fill="url(#pcb)" stroke="#0a3a20" stroke-width="2"/>
<rect x="34" y="44" width="332" height="8" rx="4" fill="#fff" opacity="0.06"/>
<g stroke="#cdb24e" stroke-width="2.4" fill="none" opacity="0.85" stroke-linecap="round"><path d="M90,110 H160 V70 H250"/><path d="M110,150 H230 V120 H300"/><path d="M90,110 V170 H170"/></g>
<g fill="#e6cf72">${Array.from({ length: 6 }, (_, i) => `<circle cx="${70 + i * 50}" cy="196" r="3.4"/><circle cx="${69 + i * 50}" cy="195" r="1.2" fill="#fffbe6"/>`).join("")}</g>
<g filter="url(#esh)">
  <rect x="58" y="84" width="48" height="22" rx="11" fill="#facc15"/><rect x="60" y="87" width="40" height="5" rx="2" fill="#fff" opacity="0.4"/><rect x="56" y="90" width="6" height="12" rx="2" fill="#a16207"/>
  <g><rect x="148" y="59" width="38" height="13" rx="6" fill="#d8c07a"/><rect x="155" y="59" width="4" height="13" fill="#a11d1d"/><rect x="163" y="59" width="4" height="13" fill="#7c1414"/><rect x="171" y="59" width="4" height="13" fill="#d97706"/></g>
  <rect x="118" y="126" width="22" height="36" rx="7" fill="url(#chip)"/><rect x="121" y="120" width="14" height="10" rx="2" fill="#93c5fd"/><rect x="120" y="129" width="4" height="30" fill="#fff" opacity="0.25"/>
  <rect x="68" y="148" width="28" height="28" rx="4" fill="#4ade80"/><circle cx="82" cy="162" r="6" fill="#0b3d16"/><rect x="70" y="150" width="24" height="4" fill="#bbf7d0" opacity="0.6"/>
  <rect x="248" y="118" width="74" height="48" rx="6" fill="url(#ic)"/><rect x="256" y="126" width="58" height="20" rx="2" fill="#0a1622"/><text x="285" y="140" font-size="8" fill="#5b8db5" text-anchor="middle" font-family="monospace">MCU</text><g fill="#94a3b8">${Array.from({ length: 8 }, (_, i) => `<rect x="${254 + i * 8.2}" y="158" width="3" height="7" rx="1"/>`).join("")}</g>
  <rect x="318" y="68" width="32" height="22" rx="4" fill="#86efac"/><circle cx="334" cy="79" r="5" fill="#166534"/>
</g>
<circle cx="255" cy="66" r="18" fill="url(#ledGlow)"/><circle cx="255" cy="66" r="12" fill="url(#ledg)"/><circle cx="251" cy="62" r="3" fill="#fff"/>
`;
const ELEC_POS: Record<string, { x: number; y: number }> = {
  board: { x: 50, y: 30 }, batterie: { x: 20, y: 40 }, netzteil: { x: 20, y: 68 },
  widerstand: { x: 42, y: 26 }, led: { x: 64, y: 26 }, kondensator: { x: 33, y: 58 },
  schalter: { x: 21, y: 63 }, arduino: { x: 71, y: 55 }, sensor: { x: 84, y: 31 },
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
        [{ label: "Verbindet", wert: "Kupferbahnen" }], 1.2),
      // — Quelle —
      T("batterie", "🔋 Batterie", -0.6, 0.16, 0.2, "#facc15", "quelle",
        { art: "zylinder", masse: { r: 0.05, h: 0.2 }, dreh: { z: RAD } },
        "Liefert Gleichspannung — treibt Elektronen durch den Stromkreis. Ohne Quelle kein Strom.",
        [{ label: "Grösse", wert: "Spannung U (V)" }], 1),
      T("netzteil", "🔌 Netzteil", -0.55, 0.14, -0.2, "#eab308", "quelle",
        { art: "box", masse: { x: 0.1, y: 0.06, z: 0.08 } },
        "Wandelt 230 V Wechselstrom in eine sichere Kleinspannung für die Elektronik.",
        [{ label: "Aufgabe", wert: "AC→DC" }], 1),
      // — Bauteile —
      T("widerstand", "🟫 Widerstand", -0.2, 0.2, 0.16, "#a16207", "bauteile",
        { art: "zylinder", masse: { r: 0.02, h: 0.12 }, dreh: { z: RAD } },
        "Begrenzt den Strom — Ohmsches Gesetz: U = R × I. Schützt empfindliche Bauteile.",
        [{ label: "Gesetz", wert: "U = R·I" }], 0.9),
      T("led", "💡 LED", 0.05, 0.18, 0.24, "#f87171", "bauteile",
        { art: "kugel", masse: { r: 0.045 } },
        "Leuchtet, wenn Strom in Durchlassrichtung fliesst — braucht einen Vorwiderstand.",
        [{ label: "Braucht", wert: "Vorwiderstand" }], 0.9),
      T("kondensator", "⚡ Kondensator", -0.05, 0.16, -0.14, "#0ea5e9", "bauteile",
        { art: "zylinder", masse: { r: 0.035, h: 0.1 } },
        "Speichert Ladung kurzzeitig — glättet Spannung und puffert Energie.",
        [{ label: "Speichert", wert: "Ladung Q" }], 0.9),
      // — Steuerung —
      T("schalter", "🔘 Schalter", -0.35, 0.2, -0.05, "#4ade80", "steuerung",
        { art: "box", masse: { x: 0.05, y: 0.04, z: 0.05 } },
        "Öffnet oder schliesst den Stromkreis — nur ein geschlossener Kreis leitet Strom.",
        [{ label: "Zustand", wert: "auf/zu" }], 0.85),
      T("arduino", "🧠 Mikrocontroller", 0.4, 0.2, 0.12, "#22c55e", "steuerung",
        { art: "box", masse: { x: 0.16, y: 0.02, z: 0.1 } },
        "Kleiner Mikrocontroller — liest Sensoren und steuert Bauteile per Programm.",
        [{ label: "Rolle", wert: "Steuerung" }], 1.1),
      T("sensor", "📡 Sensor", 0.6, 0.18, -0.16, "#86efac", "steuerung",
        { art: "box", masse: { x: 0.05, y: 0.03, z: 0.04 } },
        "Misst Umwelt (Licht, Temperatur, Abstand) und liefert Signale an die Steuerung.",
        [{ label: "Beispiel", wert: "Temperatur" }], 0.85),
    ].map((t) => ({ ...t, bild: ELEC_POS[t.id] })),
    bildSvg: ELEC_SVG,
    bildViewBox: "0 0 400 250",
    hinweis: "RED Electric ist ein schematischer Lern-Explorer — immer sicher arbeiten.",
  };
}
