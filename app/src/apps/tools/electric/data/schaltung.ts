import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* ⚡ RED Electric — Schaltungs-Explorer als echtes 3D-Modell (Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

/* 🖼 Selbst gezeichnete Schaltungs-Illustration (Platine + Bauteile, kein Foto). */
const ELEC_SVG = `
<defs><radialGradient id="ledg" cx="0.5" cy="0.4" r="0.6"><stop offset="0" stop-color="#fff"/><stop offset="0.5" stop-color="#f87171"/><stop offset="1" stop-color="#b91c1c"/></radialGradient></defs>
<ellipse cx="200" cy="238" rx="150" ry="12" fill="#000" opacity="0.22"/>
<rect x="30" y="40" width="340" height="170" rx="10" fill="#166534" stroke="#0f5132" stroke-width="2"/>
<g stroke="#b9a04a" stroke-width="2" fill="none" opacity="0.8">
  <path d="M90,110 H160 V70 H250"/><path d="M110,150 H230 V120 H300"/><path d="M90,110 V170 H170"/>
</g>
<g fill="#caa63a">${Array.from({ length: 6 }, (_, i) => `<circle cx="${70 + i * 50}" cy="196" r="3"/>`).join("")}</g>
<rect x="60" y="86" width="44" height="20" rx="10" fill="#facc15"/><rect x="58" y="90" width="6" height="12" rx="2" fill="#a16207"/>
<g><rect x="150" y="60" width="34" height="12" rx="6" fill="#c8a24a"/><rect x="156" y="60" width="4" height="12" fill="#a11d1d"/><rect x="164" y="60" width="4" height="12" fill="#7c1414"/><rect x="172" y="60" width="4" height="12" fill="#d97706"/></g>
<circle cx="255" cy="66" r="12" fill="url(#ledg)"/>
<rect x="120" y="128" width="20" height="34" rx="6" fill="#0ea5e9"/><rect x="124" y="120" width="12" height="10" rx="2" fill="#7dd3fc"/>
<rect x="70" y="150" width="26" height="26" rx="4" fill="#4ade80"/><circle cx="83" cy="163" r="6" fill="#166534"/>
<rect x="250" y="120" width="70" height="46" rx="6" fill="#166ea0"/><rect x="258" y="128" width="54" height="18" rx="2" fill="#0b3552"/><g fill="#334155">${Array.from({ length: 8 }, (_, i) => `<rect x="${256 + i * 8}" y="158" width="3" height="7"/>`).join("")}</g>
<rect x="320" y="70" width="30" height="20" rx="4" fill="#86efac"/><circle cx="335" cy="80" r="5" fill="#166534"/>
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
