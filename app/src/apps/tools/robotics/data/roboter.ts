import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* 🤖 RED Robotics — Roboter-Explorer als echtes 3D-Modell (Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

/* 🖼 Selbst gezeichnete Roboter-Illustration (Frontansicht, kein Foto). */
const ROBO_SVG = `
<defs>
  <linearGradient id="rmet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2e8f0"/><stop offset="1" stop-color="#94a3b8"/></linearGradient>
  <linearGradient id="rtor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8c2ce"/><stop offset="1" stop-color="#7d8896"/></linearGradient>
  <radialGradient id="auge" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#7ff0ff"/><stop offset="1" stop-color="#0891b2"/></radialGradient>
</defs>
<ellipse cx="200" cy="278" rx="110" ry="16" fill="#000" opacity="0.28"/>
<line x1="200" y1="44" x2="200" y2="26" stroke="#64748b" stroke-width="4"/><circle cx="200" cy="22" r="7" fill="#38bdf8"/>
<rect x="150" y="46" width="100" height="78" rx="18" fill="url(#rmet)" stroke="#64748b" stroke-width="2"/>
<rect x="166" y="70" width="68" height="30" rx="12" fill="#1f2937"/>
<circle cx="186" cy="85" r="10" fill="url(#auge)"/><circle cx="214" cy="85" r="10" fill="url(#auge)"/>
<circle cx="152" cy="110" r="4" fill="#0ea5e9"/><circle cx="248" cy="110" r="4" fill="#7dd3fc"/>
<rect x="140" y="128" width="120" height="104" rx="16" fill="url(#rtor)" stroke="#64748b" stroke-width="2"/>
<rect x="164" y="146" width="72" height="30" rx="5" fill="#a78bfa"/>
<rect x="164" y="184" width="72" height="30" rx="5" fill="#8b5cf6"/>
<circle cx="182" cy="199" r="7" fill="#c4b5fd"/><rect x="200" y="192" width="30" height="14" rx="3" fill="#6d28d9"/>
<rect x="104" y="132" width="26" height="92" rx="12" fill="url(#rmet)" stroke="#64748b" stroke-width="2"/>
<rect x="270" y="132" width="26" height="92" rx="12" fill="url(#rmet)" stroke="#64748b" stroke-width="2"/>
<circle cx="117" cy="232" r="14" fill="#f59e0b"/><circle cx="283" cy="232" r="14" fill="#f59e0b"/>
<g><circle cx="164" cy="248" r="26" fill="#1f2937" stroke="#f97316" stroke-width="4"/><circle cx="164" cy="248" r="10" fill="#f97316"/></g>
<g><circle cx="236" cy="248" r="26" fill="#1f2937" stroke="#f97316" stroke-width="4"/><circle cx="236" cy="248" r="10" fill="#f97316"/></g>
`;

const ROBO_POS: Record<string, { x: number; y: number }> = {
  kopf: { x: 50, y: 22 }, rumpf: { x: 50, y: 60 }, kamera: { x: 50, y: 28 },
  abstand: { x: 38, y: 37 }, mikro: { x: 62, y: 37 }, cpu: { x: 50, y: 53 }, akku: { x: 50, y: 66 },
  "arm-l": { x: 29, y: 59 }, "arm-r": { x: 71, y: 59 }, motor: { x: 29, y: 77 },
  "rad-l": { x: 41, y: 83 }, "rad-r": { x: 59, y: 83 },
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
        [{ label: "Trägt", wert: "Sensoren" }], 1),
      T("rumpf", "🧍 Rumpf", 0, -0.16, 0, "#94a3b8", "koerper",
        { art: "box", masse: { x: 0.18, y: 0.2, z: 0.15 } },
        "Der Rumpf beherbergt Steuerung und Akku — das Zentrum des Roboters.",
        [{ label: "Enthält", wert: "CPU + Akku" }], 1.1),
      // — Wahrnehmung —
      T("kamera", "📷 Kamera", 0, -0.55, 0.14, "#38bdf8", "wahrnehmung",
        { art: "kugel", masse: { r: 0.04 } },
        "Das Auge des Roboters — liefert Bilder, aus denen die KI Objekte erkennt.",
        [{ label: "Sinn", wert: "Sehen" }], 1),
      T("abstand", "📡 Abstandssensor", 0.12, -0.18, 0.16, "#0ea5e9", "wahrnehmung",
        { art: "zylinder", masse: { r: 0.03, h: 0.03 }, dreh: { x: RAD } },
        "Misst per Ultraschall oder Laser die Entfernung zu Hindernissen.",
        [{ label: "Technik", wert: "Ultraschall/LiDAR" }], 0.9),
      T("mikro", "🎤 Mikrofon", -0.12, -0.5, 0.1, "#7dd3fc", "wahrnehmung",
        { art: "zylinder", masse: { r: 0.018, h: 0.04 } },
        "Nimmt Sprache und Geräusche auf — für Sprachsteuerung und Orientierung.",
        [{ label: "Sinn", wert: "Hören" }], 0.8),
      // — Steuerung & KI —
      T("cpu", "🧠 Steuerung (CPU)", 0, -0.16, 0.02, "#a78bfa", "denken",
        { art: "box", masse: { x: 0.08, y: 0.02, z: 0.08 } },
        "Das Gehirn — verarbeitet Sensordaten und entscheidet über Aktionen.",
        [{ label: "Rolle", wert: "Entscheidung" }], 1),
      T("akku", "🔋 Akku", 0, -0.08, -0.08, "#8b5cf6", "denken",
        { art: "box", masse: { x: 0.1, y: 0.06, z: 0.04 } },
        "Versorgt alle Komponenten mit Energie — bestimmt die Laufzeit.",
        [{ label: "Grenze", wert: "Laufzeit" }], 0.9),
      // — Bewegung —
      T("arm-l", "🦾 Arm links", -0.24, -0.14, 0, "#f59e0b", "aktion",
        { art: "zylinder", masse: { r: 0.03, h: 0.28 } },
        "Greift und bewegt Objekte — Gelenke (Achsen) geben Beweglichkeit.",
        [{ label: "Freiheitsgrade", wert: "mehrere Achsen" }], 1),
      T("arm-r", "🦾 Arm rechts", 0.24, -0.14, 0, "#f59e0b", "aktion",
        { art: "zylinder", masse: { r: 0.03, h: 0.28 } },
        "Der zweite Arm — koordinierte Bewegung erlaubt komplexe Aufgaben.",
        [{ label: "Antrieb", wert: "Servomotoren" }], 1),
      T("motor", "⚙️ Motoren", 0, 0.02, 0.08, "#fbbf24", "aktion",
        { art: "zylinder", masse: { r: 0.04, h: 0.06 }, dreh: { x: RAD } },
        "Wandeln Strom in Bewegung — Servos steuern Winkel sehr genau.",
        [{ label: "Typ", wert: "Servo/Getriebe" }], 0.9),
      T("rad-l", "🛞 Rad links", -0.14, 0.28, 0, "#f97316", "aktion",
        { art: "zylinder", masse: { r: 0.12, h: 0.06 }, dreh: { x: RAD } },
        "Machen den Roboter mobil — Räder für Tempo, Beine für schwieriges Gelände.",
        [{ label: "Fortbewegung", wert: "Räder/Beine" }], 0.9),
      T("rad-r", "🛞 Rad rechts", 0.14, 0.28, 0, "#f97316", "aktion",
        { art: "zylinder", masse: { r: 0.12, h: 0.06 }, dreh: { x: RAD } },
        "Zwei angetriebene Räder erlauben Vorwärtsfahrt und Drehen auf der Stelle.",
        [{ label: "Lenkung", wert: "Differenzial" }], 0.9),
    ].map((t) => ({ ...t, bild: ROBO_POS[t.id] })),
    bildSvg: ROBO_SVG,
    bildViewBox: "0 0 400 300",
    hinweis: "RED Robotics ist ein schematischer Lern-Explorer.",
  };
}
