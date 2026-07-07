import type { SzeneModell, SzeneTeil } from "../../explorer3d/typen";

/* 🌌 RED Verbunden — kuratierte Wissenskette „alles ist verbunden".
 * Von einer Schraube bis zur Geschichte — jede Station verweist auf die nächste.
 * Positionen als Spirale, damit die Kette sichtbar durch den Raum läuft. */

const KETTE: { id: string; label: string; text: string; fakt: string }[] = [
  { id: "schraube", label: "🔩 Schraube", text: "Ein einfaches Maschinenelement — schiefe Ebene, um einen Zylinder gewickelt. Hält die Welt zusammen.", fakt: "Prinzip: schiefe Ebene" },
  { id: "maschine", label: "⚙️ Maschine", text: "Viele Elemente (Schrauben, Zahnräder, Lager) ergeben eine Maschine, die Arbeit verrichtet.", fakt: "aus vielen Teilen" },
  { id: "motor", label: "🔧 Motor", text: "Ein Motor wandelt Energie in Bewegung — das Herz vieler Maschinen und Fahrzeuge.", fakt: "Energie → Bewegung" },
  { id: "auto", label: "🚗 Auto", text: "Der Motor treibt das Auto an — Mobilität, die Gesellschaft und Städte geprägt hat.", fakt: "Mobilität" },
  { id: "physik", label: "🧲 Physik", text: "Hinter Motor und Auto stehen physikalische Gesetze: Kraft, Energie, Thermodynamik.", fakt: "Naturgesetze" },
  { id: "mathe", label: "➗ Mathematik", text: "Physik spricht die Sprache der Mathematik — Formeln beschreiben und sagen voraus.", fakt: "die Sprache der Physik" },
  { id: "geschichte", label: "📜 Geschichte", text: "Erfindungen verändern die Geschichte — die industrielle Revolution formte die moderne Welt.", fakt: "Wandel der Welt" },
  { id: "erfinder", label: "💡 Erfinder", text: "Hinter jeder Erfindung stehen Menschen mit Neugier und Ausdauer — Wissen baut auf Wissen auf.", fakt: "Neugier + Ausdauer" },
  { id: "patente", label: "📄 Patente & Ideen", text: "Ideen werden festgehalten und geteilt — so wächst das Wissen der Menschheit weiter.", fakt: "Wissen wächst" },
];

const T = (id: string, label: string, x: number, y: number, z: number, text: string, fakt: string): SzeneTeil =>
  ({ id, label, pos: { x, y, z }, farbe: "#a78bfa", schichtId: "kette", groesse: 1, inhalt: { text, fakten: [{ label: "Kern", wert: fakt }] } });

export function baueVerbunden(): SzeneModell {
  const n = KETTE.length;
  return {
    titel: "RED Verbunden",
    akzent: "#a78bfa",
    schichten: [{ id: "kette", label: "Wissenskette", farbe: "#a78bfa" }],
    teile: KETTE.map((k, i) => {
      const a = (i / (n - 1)) * Math.PI * 2.2; // Spirale
      const r = 0.85;
      return T(k.id, k.label, Math.cos(a) * r, (i / (n - 1) - 0.5) * 1.3, Math.sin(a) * r, k.text, k.fakt);
    }),
    hinweis: "RED Verbunden zeigt exemplarisch, wie alles zusammenhängt — von der Schraube bis zur Geschichte.",
  };
}
