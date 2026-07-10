import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* 🏠 RED Home — Zuhause-Explorer als echtes 3D-Modell (Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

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
    ],
    hinweis: "RED Home ist ein schematischer Lern-Explorer.",
  };
}
