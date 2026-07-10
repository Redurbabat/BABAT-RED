import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* 🏠 RED Home — Zuhause-Explorer als echtes 3D-Modell (Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

/* 🖼 Selbst gezeichnete Haus-Illustration (Querschnitt, kein Foto). */
const HOME_SVG = `
<defs>
  <linearGradient id="wand2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8e6da"/><stop offset="1" stop-color="#e8cdbb"/></linearGradient>
  <linearGradient id="dach2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c14a4a"/><stop offset="1" stop-color="#8f2f2f"/></linearGradient>
</defs>
<ellipse cx="200" cy="284" rx="140" ry="14" fill="#000" opacity="0.26"/>
<rect x="70" y="252" width="260" height="20" rx="3" fill="#6b7280"/>
<polygon points="200,60 340,140 60,140" fill="url(#dach2)" stroke="#7c2626" stroke-width="2"/>
<rect x="150" y="96" width="70" height="30" rx="2" fill="#1e293b" stroke="#facc15" stroke-width="2" transform="rotate(-28 185 111)"/>
<rect x="80" y="140" width="240" height="112" fill="url(#wand2)" stroke="#c9a58c" stroke-width="2"/>
<line x1="200" y1="140" x2="200" y2="252" stroke="#c9a58c" stroke-width="3"/>
<line x1="80" y1="196" x2="320" y2="196" stroke="#c9a58c" stroke-width="3"/>
<g font-size="24" text-anchor="middle">
  <text x="140" y="178">🛋</text><text x="260" y="178">🍳</text><text x="140" y="234">🛏</text><text x="260" y="234">🚿</text>
</g>
<circle cx="140" cy="152" r="5" fill="#38bdf8"/>
<rect x="196" y="205" width="10" height="14" rx="2" fill="#0ea5e9"/>
<circle cx="300" cy="150" r="5" fill="#7dd3fc"/>
<rect x="88" y="214" width="16" height="26" rx="3" fill="#84cc16"/>
`;

const HOME_POS: Record<string, { x: number; y: number }> = {
  boden: { x: 50, y: 87 }, dach: { x: 50, y: 33 },
  wohnzimmer: { x: 35, y: 57 }, kueche: { x: 65, y: 57 }, schlaf: { x: 35, y: 76 }, bad: { x: 65, y: 76 },
  licht: { x: 35, y: 51 }, thermostat: { x: 50, y: 71 }, sicherheit: { x: 75, y: 50 },
  solar: { x: 46, y: 37 }, speicher: { x: 24, y: 76 },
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
        [{ label: "Aufgabe", wert: "Tragen + Dämmen" }], 1.2),
      T("dach", "🔺 Dach", 0, -0.5, 0, "#b91c1c", "haus",
        { art: "box", masse: { x: 0.78, y: 0.06, z: 0.46 }, dreh: { z: RAD * 0.06 } },
        "Schützt vor Wetter — Dämmung und Ausrichtung sind wichtig für Energie und Solar.",
        [{ label: "Nutzen", wert: "Schutz + Solar" }], 1),
      // — Räume (als Kuben) —
      T("wohnzimmer", "🛋 Wohnzimmer", -0.5, 0.05, 0.22, "#f472b6", "raeume",
        { art: "box", masse: { x: 0.22, y: 0.28, z: 0.2 } },
        "Der Gemeinschaftsraum — Sofa, Licht und Medien. Gemütlichkeit durch warmes Licht.",
        [{ label: "Fokus", wert: "Aufenthalt" }], 1),
      T("kueche", "🍳 Küche", -0.5, 0.05, -0.22, "#ec4899", "raeume",
        { art: "box", masse: { x: 0.22, y: 0.28, z: 0.18 } },
        "Herzstück des Alltags — Herd, Kühlschrank und Vorrat. Hoher Stromverbrauch.",
        [{ label: "Geräte", wert: "Herd/Kühl" }], 1),
      T("schlaf", "🛏 Schlafzimmer", 0.15, 0.05, 0.22, "#f9a8d4", "raeume",
        { art: "box", masse: { x: 0.22, y: 0.28, z: 0.2 } },
        "Rückzugsort für Erholung — Dunkelheit und Ruhe fördern guten Schlaf.",
        [{ label: "Ziel", wert: "Erholung" }], 1),
      T("bad", "🚿 Bad", 0.15, 0.05, -0.22, "#fbcfe8", "raeume",
        { art: "box", masse: { x: 0.22, y: 0.28, z: 0.18 } },
        "Wasser und Wärme — Lüften beugt Feuchtigkeit und Schimmel vor.",
        [{ label: "Tipp", wert: "lüften" }], 0.9),
      // — Smart Home —
      T("licht", "💡 Smart-Licht", -0.5, -0.2, 0, "#38bdf8", "technik",
        { art: "kugel", masse: { r: 0.05 } },
        "Steuerbares Licht per App oder Sprache — Szenen und Zeitpläne sparen Energie.",
        [{ label: "Steuerung", wert: "App/Sprache" }], 0.9),
      T("thermostat", "🌡 Thermostat", 0.02, 0.1, 0.4, "#0ea5e9", "technik",
        { art: "box", masse: { x: 0.04, y: 0.05, z: 0.02 } },
        "Regelt die Heizung nach Zeit und Anwesenheit — spart spürbar Heizkosten.",
        [{ label: "Spart", wert: "Heizkosten" }], 0.9),
      T("sicherheit", "🔒 Sicherheit", 0.4, 0.1, 0.24, "#7dd3fc", "technik",
        { art: "kugel", masse: { r: 0.045 } },
        "Sensoren an Tür und Fenster, Rauchmelder und Kamera erhöhen die Sicherheit.",
        [{ label: "Pflicht", wert: "Rauchmelder" }], 0.9),
      // — Energie —
      T("solar", "☀️ Solaranlage", 0.2, -0.56, 0.12, "#1e293b", "energie",
        { art: "box", masse: { x: 0.3, y: 0.01, z: 0.24 }, dreh: { z: RAD * 0.06 } },
        "Erzeugt Strom aus Sonnenlicht — reduziert Kosten und CO₂.",
        [{ label: "Quelle", wert: "Sonne" }], 1),
      T("speicher", "🔋 Stromspeicher", -0.68, 0.28, 0.2, "#84cc16", "energie",
        { art: "box", masse: { x: 0.06, y: 0.1, z: 0.06 } },
        "Speichert Solarstrom für abends — macht unabhängiger vom Netz.",
        [{ label: "Nutzen", wert: "Eigenverbrauch" }], 0.9),
    ].map((t) => ({ ...t, bild: HOME_POS[t.id] })),
    bildSvg: HOME_SVG,
    bildViewBox: "0 0 400 300",
    hinweis: "RED Home ist ein schematischer Lern-Explorer.",
  };
}
