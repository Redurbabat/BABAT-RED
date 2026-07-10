import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* ⚙️ RED Engineer — Mechanik-Explorer als echtes 3D-Modell (Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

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
    ],
    hinweis: "RED Engineer ist ein schematischer Lern-Explorer.",
  };
}
