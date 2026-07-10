import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* ⚙️ RED Engineer — Mechanik-Explorer als echtes 3D-Modell (Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

/* 🖼 Selbst gezeichnete Mechanik-Illustration (Zahnräder & Getriebe, kein Foto). */
const zahnrad = (cx: number, cy: number, r: number, farbe: string, zaehne = 12) => {
  const t = Array.from({ length: zaehne }, (_, i) => {
    const a = (2 * Math.PI * i) / zaehne;
    return `<rect x="${(cx + Math.cos(a) * r - 4).toFixed(1)}" y="${(cy + Math.sin(a) * r - 4).toFixed(1)}" width="8" height="8" fill="${farbe}" transform="rotate(${(a * 180 / Math.PI).toFixed(1)} ${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)})"/>`;
  }).join("");
  return `${t}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${farbe}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.35}" fill="#0b0f1a"/>`;
};
const ENG_SVG = `
<ellipse cx="200" cy="280" rx="150" ry="14" fill="#000" opacity="0.24"/>
${zahnrad(118, 118, 48, "#22d3ee", 14)}
${zahnrad(196, 104, 26, "#0891b2", 10)}
<rect x="250" y="112" width="110" height="9" rx="4" fill="#f59e0b" transform="rotate(-12 305 116)"/>
<polygon points="300,150 288,128 312,128" fill="#b45309"/>
<circle cx="330" cy="196" r="24" fill="none" stroke="#eab308" stroke-width="8"/><circle cx="330" cy="196" r="6" fill="#fbbf24"/>
<line x1="330" y1="172" x2="330" y2="150" stroke="#9aa4b1" stroke-width="3"/>
<rect x="70" y="212" width="70" height="20" rx="6" fill="#a78bfa"/><rect x="132" y="216" width="34" height="12" rx="4" fill="#7c3aed"/>
<rect x="196" y="214" width="60" height="20" rx="6" fill="#c4b5fd"/><rect x="250" y="218" width="30" height="12" rx="4" fill="#8b5cf6"/>
${zahnrad(320, 250, 30, "#8b5cf6", 10)}
`;
const ENG_POS: Record<string, { x: number; y: number }> = {
  zahnrad: { x: 30, y: 39 }, zahnrad2: { x: 49, y: 35 }, getriebe: { x: 40, y: 42 }, kette: { x: 22, y: 66 },
  hebel: { x: 76, y: 39 }, rolle: { x: 82, y: 65 }, lager: { x: 50, y: 55 },
  hydraulik: { x: 27, y: 74 }, pneumatik: { x: 57, y: 74 }, turbine: { x: 80, y: 83 },
};

export function baueMechanik(): SzeneModell {
  return {
    titel: "RED Engineer",
    akzent: "#22d3ee",
    schichten: [
      { id: "getriebe", label: "Zahnräder & Getriebe", farbe: "#22d3ee" },
      { id: "kraft", label: "Kraftübertragung", farbe: "#f59e0b" },
      { id: "fluid", label: "Hydraulik & Pneumatik", farbe: "#a78bfa" },
    ],
    teile: [
      T("zahnrad", "⚙️ Zahnrad", -0.55, -0.35, 0.25, "#22d3ee", "getriebe",
        { art: "zylinder", masse: { r: 0.16, h: 0.05 }, dreh: { x: RAD } },
        "Überträgt Drehbewegung formschlüssig — die Zähnezahl bestimmt die Übersetzung.",
        [{ label: "Übersetzung", wert: "Zähne-Verhältnis" }], 1.1),
      T("zahnrad2", "⚙️ Ritzel", -0.34, -0.35, 0.25, "#0891b2", "getriebe",
        { art: "zylinder", masse: { r: 0.09, h: 0.05 }, dreh: { x: RAD } },
        "Das kleinere Rad dreht schneller — Übersetzung ins Schnelle.",
        [{ label: "klein", wert: "schneller" }], 0.9),
      T("getriebe", "🔩 Getriebe", -0.28, -0.05, 0.05, "#06b6d4", "getriebe",
        { art: "box", masse: { x: 0.14, y: 0.12, z: 0.14 } },
        "Kombiniert Zahnräder, um Drehzahl und Drehmoment gezielt zu wandeln.",
        [{ label: "Wandelt", wert: "Drehzahl/Moment" }], 1),
      T("kette", "⛓ Kettentrieb", -0.6, 0.24, -0.15, "#0e7490", "getriebe",
        { art: "box", masse: { x: 0.28, y: 0.02, z: 0.02 } },
        "Verbindet zwei Zahnräder über Distanz — wie bei Fahrrad und Motorrad.",
        [{ label: "Beispiel", wert: "Fahrrad" }], 0.9),
      T("hebel", "🪝 Hebel", 0.3, -0.4, 0.2, "#f59e0b", "kraft",
        { art: "box", masse: { x: 0.26, y: 0.02, z: 0.03 }, dreh: { z: RAD * 0.2 } },
        "Verstärkt Kraft über den Abstand zum Drehpunkt — Grundprinzip vieler Werkzeuge.",
        [{ label: "Gesetz", wert: "Kraft × Weg" }], 1),
      T("rolle", "🎡 Rolle & Flaschenzug", 0.55, -0.1, -0.1, "#eab308", "kraft",
        { art: "zylinder", masse: { r: 0.1, h: 0.04 }, dreh: { x: RAD } },
        "Lenkt Seilkräfte um; mehrere Rollen teilen die Last und verringern die nötige Kraft.",
        [{ label: "Wirkung", wert: "Kraft ÷ n" }], 1),
      T("lager", "⭕ Kugellager", 0.2, 0.35, 0.15, "#fbbf24", "kraft",
        { art: "zylinder", masse: { r: 0.09, h: 0.04 }, dreh: { x: RAD } },
        "Führt drehende Teile mit wenig Reibung — Kugellager tragen Wellen.",
        [{ label: "Ziel", wert: "wenig Reibung" }], 0.9),
      T("hydraulik", "💧 Hydraulik", -0.12, 0.42, -0.2, "#a78bfa", "fluid",
        { art: "zylinder", masse: { r: 0.05, h: 0.24 } },
        "Überträgt Kraft über Flüssigkeit — kleine Kraft, grosse Wirkung (Bagger, Bremse).",
        [{ label: "Medium", wert: "Öl" }], 1),
      T("pneumatik", "🌬 Pneumatik", 0.4, 0.4, -0.25, "#c4b5fd", "fluid",
        { art: "zylinder", masse: { r: 0.045, h: 0.22 } },
        "Nutzt Druckluft für schnelle, saubere Bewegungen — z. B. in Fabriken.",
        [{ label: "Medium", wert: "Luft" }], 1),
      T("turbine", "🌀 Turbine", 0.65, 0.15, 0.2, "#8b5cf6", "fluid",
        { art: "zylinder", masse: { r: 0.13, h: 0.06 }, dreh: { z: RAD } },
        "Wandelt Strömung (Dampf, Wasser, Gas) in Drehbewegung — Basis vieler Kraftwerke.",
        [{ label: "Wandelt", wert: "Strömung→Dreh" }], 1),
    ].map((t) => ({ ...t, bild: ENG_POS[t.id] })),
    bildSvg: ENG_SVG,
    bildViewBox: "0 0 400 300",
    hinweis: "RED Engineer ist ein schematischer Lern-Explorer.",
  };
}
