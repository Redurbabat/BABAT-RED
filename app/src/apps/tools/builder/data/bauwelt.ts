import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* 🏗 RED Builder — Bauen · Materialien · Fabrik als echtes 3D-Modell (Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

/* 🖼 Selbst gezeichnete Bau-Illustration (Materialstapel + Rohbau + Fabrik,
 * realistisch: Material-Verläufe, Kran, Schatten, kein Foto). */
const BAU_SVG = `
<defs>
  <linearGradient id="bhimmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#243449"/><stop offset="1" stop-color="#0d1524"/></linearGradient>
  <linearGradient id="beton" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3cad4"/><stop offset="1" stop-color="#868e9a"/></linearGradient>
  <linearGradient id="bholz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98a48"/><stop offset="1" stop-color="#7a4e20"/></linearGradient>
  <linearGradient id="bkran" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbbf24"/><stop offset="1" stop-color="#d97706"/></linearGradient>
  <filter id="bsh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="1" dy="3" stdDeviation="2.5" flood-color="#000" flood-opacity="0.4"/></filter>
</defs>
<rect x="16" y="20" width="368" height="200" rx="8" fill="url(#bhimmel)"/>
<rect x="16" y="196" width="368" height="24" fill="#3a4632"/><rect x="16" y="196" width="368" height="4" fill="#4d5b40" opacity="0.7"/>
<g filter="url(#bsh)">
  <!-- Materialstapel links -->
  <rect x="40" y="150" width="46" height="20" rx="2" fill="url(#beton)" stroke="#6b7280"/><rect x="46" y="130" width="46" height="20" rx="2" fill="url(#beton)" stroke="#6b7280"/><line x1="63" y1="130" x2="63" y2="170" stroke="#6b7280" stroke-width="0.8" opacity="0.5"/>
  <rect x="34" y="172" width="72" height="8" rx="2" fill="#cbd5e1"/><rect x="34" y="172" width="72" height="3" fill="#fff" opacity="0.4"/>
  <rect x="40" y="104" width="62" height="9" rx="2" fill="url(#bholz)"/><rect x="44" y="115" width="62" height="9" rx="2" fill="url(#bholz)"/>
  <rect x="112" y="150" width="26" height="46" fill="#eef2f6" opacity="0.65"/>
  <!-- Rohbau Mitte -->
  <rect x="168" y="182" width="94" height="14" fill="#5b6675"/>
  <rect x="176" y="128" width="78" height="54" fill="none" stroke="#aab2bd" stroke-width="6"/>
  <line x1="215" y1="128" x2="215" y2="182" stroke="#aab2bd" stroke-width="4"/>
  <polygon points="215,96 264,128 166,128" fill="#7c766e" stroke="#57534e" stroke-width="2"/><polygon points="215,96 222,100 176,128 166,128" fill="#fff" opacity="0.1"/>
</g>
<!-- Kran -->
<g filter="url(#bsh)"><line x1="290" y1="58" x2="290" y2="182" stroke="url(#bkran)" stroke-width="5"/><line x1="228" y1="58" x2="332" y2="58" stroke="url(#bkran)" stroke-width="5"/><line x1="248" y1="60" x2="248" y2="86" stroke="#94a3b8" stroke-width="1.5"/><rect x="242" y="86" width="12" height="10" fill="#a3e635"/><polygon points="290,58 300,80 280,80" fill="#d97706"/></g>
<!-- Fabrik-Kette rechts -->
<g filter="url(#bsh)"><rect x="310" y="150" width="64" height="9" rx="4" fill="#2b3644"/><circle cx="317" cy="154.5" r="7.5" fill="#556275"/><circle cx="367" cy="154.5" r="7.5" fill="#556275"/><circle cx="320" cy="139" r="8" fill="#a3e635"/><rect x="338" y="133" width="16" height="15" rx="3" fill="#84cc16"/><rect x="356" y="131" width="18" height="16" rx="3" fill="#65a30d"/><circle cx="360" cy="149" r="3" fill="#1f2937"/><circle cx="370" cy="149" r="3" fill="#1f2937"/></g>
`;
const BAU_POS: Record<string, { x: number; y: number }> = {
  beton: { x: 16, y: 62 }, stahl: { x: 18, y: 47 }, holz: { x: 18, y: 45 }, daemmung: { x: 31, y: 70 },
  fundament: { x: 54, y: 76 }, wand: { x: 54, y: 63 }, dach: { x: 54, y: 47 },
  erz: { x: 80, y: 58 }, motor: { x: 86, y: 57 }, auto: { x: 91, y: 58 },
};

export function baueBauwelt(): SzeneModell {
  return {
    titel: "RED Builder",
    akzent: "#f97316",
    schichten: [
      { id: "material", label: "Materialien", farbe: "#f97316" },
      { id: "bau", label: "Bauteile", farbe: "#94a3b8" },
      { id: "fabrik", label: "Produktionskette", farbe: "#a3e635" },
    ],
    teile: [
      // — Materialien (Stapel) —
      T("beton", "🧱 Beton", -0.62, 0.28, 0.2, "#94a3b8", "material",
        { art: "box", masse: { x: 0.1, y: 0.08, z: 0.1 } },
        "Zement, Sand, Kies und Wasser — druckfest, mit Stahl kombiniert auch zugfest.",
        [{ label: "Stärke", wert: "Druck" }], 1),
      T("stahl", "🔩 Stahlträger", -0.5, 0.24, -0.18, "#cbd5e1", "material",
        { art: "box", masse: { x: 0.28, y: 0.03, z: 0.03 } },
        "Fest und zugbelastbar — Bewehrung im Beton und Tragwerk grosser Bauten.",
        [{ label: "Stärke", wert: "Zug" }], 1),
      T("holz", "🪵 Holzbalken", -0.66, 0.1, 0.06, "#a16207", "material",
        { art: "zylinder", masse: { r: 0.03, h: 0.26 }, dreh: { z: RAD } },
        "Nachwachsend, leicht und tragfähig — bindet CO₂ und ist gut zu bearbeiten.",
        [{ label: "Vorteil", wert: "nachhaltig" }], 0.9),
      T("daemmung", "🧊 Dämmung", -0.34, 0.28, 0.24, "#e2e8f0", "material",
        { art: "box", masse: { x: 0.12, y: 0.05, z: 0.1 } },
        "Hält Wärme im Haus — spart Energie und Heizkosten.",
        [{ label: "Nutzen", wert: "Energie sparen" }], 0.85),
      // — Bauteil (kleines Haus) —
      T("fundament", "🏗 Fundament", 0.12, 0.32, 0, "#64748b", "bau",
        { art: "box", masse: { x: 0.3, y: 0.03, z: 0.28 } },
        "Trägt das ganze Gebäude und verteilt die Last in den Boden.",
        [{ label: "Aufgabe", wert: "Last verteilen" }], 1.2),
      T("wand", "🧱 Tragwand", 0.12, 0.12, 0, "#9ca3af", "bau",
        { art: "box", masse: { x: 0.28, y: 0.16, z: 0.26 } },
        "Trägt Decken und Dach — Öffnungen brauchen Stürze als Überbrückung.",
        [{ label: "Trägt", wert: "Decke/Dach" }], 1),
      T("dach", "🏠 Dach", 0.12, -0.06, 0, "#78716c", "bau",
        { art: "box", masse: { x: 0.32, y: 0.04, z: 0.3 }, dreh: { z: RAD * 0.05 } },
        "Schützt vor Wetter — die Neigung leitet Regen und Schnee ab.",
        [{ label: "Schützt vor", wert: "Wetter" }], 1),
      // — Fabrik-Kette —
      T("erz", "⛏ Erz → Stahl", 0.62, 0.28, 0.24, "#a3e635", "fabrik",
        { art: "kugel", masse: { r: 0.06 } },
        "Erste Stufe der Kette: Aus Eisenerz wird im Hochofen Stahl.",
        [{ label: "Schritt", wert: "1 · Rohstoff" }], 0.9),
      T("motor", "⚙️ Stahl → Motor", 0.68, 0.12, -0.12, "#84cc16", "fabrik",
        { art: "zylinder", masse: { r: 0.06, h: 0.08 }, dreh: { z: RAD } },
        "Zweite Stufe: Aus Stahl werden Teile und Motoren gefertigt.",
        [{ label: "Schritt", wert: "2 · Bauteil" }], 0.9),
      T("auto", "🚗 Motor → Auto", 0.58, -0.04, 0.1, "#65a30d", "fabrik",
        { art: "box", masse: { x: 0.14, y: 0.05, z: 0.08 } },
        "Endstufe: Aus vielen Teilen entsteht am Fliessband ein Auto. KI optimiert den Durchsatz.",
        [{ label: "Schritt", wert: "3 · Produkt" }], 0.9),
    ].map((t) => ({ ...t, bild: BAU_POS[t.id] })),
    bildSvg: BAU_SVG,
    bildViewBox: "0 0 400 240",
    hinweis: "RED Builder ist ein schematischer Lern-Explorer.",
  };
}
