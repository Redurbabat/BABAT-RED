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
  <filter id="hsh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#000" flood-opacity="0.3"/></filter>
</defs>
<ellipse cx="200" cy="284" rx="145" ry="13" fill="#000" opacity="0.28" filter="url(#hsh)"/>
<rect x="70" y="252" width="260" height="20" rx="3" fill="#5b616b"/><rect x="70" y="252" width="260" height="5" rx="2" fill="#7b828d"/>
<g filter="url(#hsh)">
  <polygon points="200,58 342,142 58,142" fill="url(#dach2)" stroke="#6f2222" stroke-width="2"/>
  <g stroke="#7c2626" stroke-width="1" opacity="0.5">${Array.from({ length: 5 }, (_, i) => `<line x1="${200 - (i + 1) * 26}" y1="${142 - (i + 1) * 0}" x2="200" y2="58" opacity="0"/>`).join("")}<line x1="129" y1="100" x2="271" y2="100"/><line x1="94" y1="121" x2="306" y2="121"/></g>
  <polygon points="200,58 210,64 68,142 58,142" fill="#fff" opacity="0.12"/>
  <rect x="146" y="92" width="76" height="34" rx="2" fill="url(#solar2)" stroke="#93c5fd" stroke-width="1.5" transform="rotate(-30 184 109)"/>
  <g stroke="#93c5fd" stroke-width="0.8" opacity="0.5" transform="rotate(-30 184 109)"><line x1="165" y1="92" x2="165" y2="126"/><line x1="184" y1="92" x2="184" y2="126"/><line x1="203" y1="92" x2="203" y2="126"/></g>
  <rect x="80" y="142" width="240" height="110" fill="url(#wand2)" stroke="#c9a58c" stroke-width="2"/>
  <!-- Raum-Innenlicht -->
  <rect x="84" y="146" width="112" height="50" fill="url(#raum)" opacity="0.75"/><rect x="204" y="146" width="112" height="50" fill="url(#raum)" opacity="0.75"/>
  <rect x="84" y="200" width="112" height="48" fill="url(#raum)" opacity="0.55"/><rect x="204" y="200" width="112" height="48" fill="url(#raum)" opacity="0.55"/>
  <line x1="200" y1="142" x2="200" y2="252" stroke="#c9a58c" stroke-width="3"/>
  <line x1="80" y1="198" x2="320" y2="198" stroke="#c9a58c" stroke-width="3"/>
  <g font-size="26" text-anchor="middle"><text x="140" y="180">🛋</text><text x="260" y="180">🍳</text><text x="140" y="236">🛏</text><text x="260" y="236">🚿</text></g>
</g>
<circle cx="140" cy="152" r="6" fill="#fde68a"/><circle cx="140" cy="152" r="11" fill="#fde68a" opacity="0.35"/>
<rect x="194" y="206" width="12" height="16" rx="2" fill="#e2e8f0" stroke="#0ea5e9" stroke-width="1.5"/><rect x="197" y="214" width="6" height="4" fill="#0ea5e9"/>
<circle cx="302" cy="150" r="5" fill="#7dd3fc"/>
<rect x="86" y="214" width="18" height="28" rx="3" fill="#84cc16" stroke="#4d7c0f" stroke-width="1"/><rect x="88" y="216" width="14" height="4" fill="#bef264"/>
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
