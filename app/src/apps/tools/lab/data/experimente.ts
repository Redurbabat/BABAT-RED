import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* 🧪 RED Lab — Experimente-Explorer als echtes 3D-Modell (Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

/* 🖼 Selbst gezeichnete Labor-Illustration (Labortisch, realistisch: Glasgefässe
 * mit Reflexen, Flüssigkeits-Glanz, Schatten, kein Foto). */
const LAB_SVG = `
<defs>
  <linearGradient id="ltisch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#67748a"/><stop offset="1" stop-color="#333c4b"/></linearGradient>
  <linearGradient id="fluessig" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86efac"/><stop offset="1" stop-color="#16a34a"/></linearGradient>
  <linearGradient id="ph" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4b5fd"/><stop offset="0.5" stop-color="#22c55e"/><stop offset="1" stop-color="#15803d"/></linearGradient>
  <filter id="lsh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1" dy="3" stdDeviation="2.5" flood-color="#000" flood-opacity="0.35"/></filter>
</defs>
<ellipse cx="200" cy="238" rx="152" ry="11" fill="#000" opacity="0.24" filter="url(#lsh)"/>
<rect x="20" y="196" width="360" height="22" rx="4" fill="url(#ltisch)"/><rect x="20" y="196" width="360" height="5" rx="2" fill="#8b98ad" opacity="0.6"/>
<g filter="url(#lsh)">
  <!-- Erlenmeyer (Vulkan) -->
  <path d="M52,196 L64,150 L60,142 L84,142 L80,150 L92,196 Z" fill="#dff3e4" opacity="0.55" stroke="#9fdfb2" stroke-width="1.5"/><path d="M55,180 L89,180 L92,196 L52,196 Z" fill="url(#fluessig)"/><path d="M62,178 q10,-4 20,0" fill="none" stroke="#fff" stroke-width="1" opacity="0.5"/><circle cx="68" cy="146" r="4" fill="#a3e635"/><circle cx="77" cy="139" r="3" fill="#bef264"/><path d="M66,150 l2,-8 l3,6 l3,-9" fill="none" stroke="#a3e635" stroke-width="1.4"/>
  <!-- Kristall -->
  <g fill="#34d399" stroke="#166534" stroke-width="1"><polygon points="120,196 111,166 129,166"/><polygon points="133,196 127,174 141,174"/></g><polygon points="120,196 115,172 120,166" fill="#a7f3d0" opacity="0.6"/>
  <!-- pH-Reagenzglas -->
  <rect x="157" y="150" width="15" height="46" rx="7.5" fill="url(#ph)" stroke="#9fdfb2" stroke-width="1.2"/><rect x="160" y="154" width="3" height="38" rx="1.5" fill="#fff" opacity="0.4"/>
  <!-- Pendel-Stativ -->
  <rect x="196" y="120" width="6" height="76" fill="#5b6675"/><rect x="196" y="120" width="42" height="6" rx="2" fill="#5b6675"/><line x1="233" y1="126" x2="233" y2="163" stroke="#94a3b8" stroke-width="2"/><circle cx="233" cy="172" r="10" fill="#3b82f6"/><circle cx="229" cy="168" r="3" fill="#bfdbfe"/>
  <!-- Prisma -->
  <polygon points="262,190 282,152 302,190" fill="#60a5fa" opacity="0.5" stroke="#93c5fd" stroke-width="1.5"/><polygon points="282,152 288,166 276,166" fill="#fff" opacity="0.3"/><g stroke-width="2.2"><line x1="302" y1="174" x2="332" y2="167" stroke="#ef4444"/><line x1="302" y1="179" x2="332" y2="179" stroke="#facc15"/><line x1="302" y1="184" x2="332" y2="191" stroke="#22c55e"/></g>
  <!-- Magnet -->
  <path d="M330,150 h-10 v34 a24,24 0 0 0 48,0 v-34 h-10 v34 a14,14 0 0 1 -28,0 z" fill="#dc2626"/><rect x="320" y="150" width="10" height="13" fill="#2563eb"/><rect x="358" y="150" width="10" height="13" fill="#2563eb"/><path d="M322,152 v30 a20,20 0 0 0 4,12" fill="none" stroke="#fff" stroke-width="1.2" opacity="0.35"/>
</g>
`;
const LAB_POS: Record<string, { x: number; y: number }> = {
  tisch: { x: 50, y: 79 }, vulkan: { x: 18, y: 66 }, kristall: { x: 31, y: 70 }, indikator: { x: 41, y: 68 },
  pendel: { x: 58, y: 68 }, prisma: { x: 70, y: 70 }, magnet: { x: 86, y: 66 }, dichte: { x: 46, y: 60 },
  zelle: { x: 24, y: 58 }, keimung: { x: 34, y: 58 },
};

export function baueExperimente(): SzeneModell {
  return {
    titel: "RED Labor",
    akzent: "#4ade80",
    schichten: [
      { id: "tisch", label: "Labortisch", farbe: "#334155" },
      { id: "chemie", label: "Chemie", farbe: "#4ade80" },
      { id: "physik", label: "Physik", farbe: "#60a5fa" },
      { id: "biologie", label: "Biologie", farbe: "#f472b6" },
    ],
    teile: [
      T("tisch", "🧫 Labortisch", 0, 0.38, 0, "#475569", "tisch",
        { art: "box", masse: { x: 0.9, y: 0.02, z: 0.46 } },
        "Die Arbeitsfläche — Ordnung, Schutzbrille und Handschuhe gehören zu jedem Versuch.",
        [{ label: "Immer", wert: "Schutzbrille" }], 1.2),
      // — Chemie —
      T("vulkan", "🌋 Vulkan-Reaktion", -0.6, 0.22, 0.2, "#4ade80", "chemie",
        { art: "zylinder", masse: { r: 0.06, h: 0.16 } },
        "Natron und Essig reagieren zu CO₂ — das Gas schäumt sichtbar auf. Säure trifft Base.",
        [{ label: "Reaktion", wert: "Säure + Base" }], 1),
      T("kristall", "💎 Kristalle züchten", -0.38, 0.24, -0.16, "#22c55e", "chemie",
        { art: "kugel", masse: { r: 0.06 } },
        "Gelöstes Salz bildet beim Verdunsten geordnete Kristalle — Geduld macht sie gross.",
        [{ label: "Prozess", wert: "Kristallisation" }], 0.9),
      T("indikator", "🎨 Rotkohl-Indikator", -0.15, 0.24, 0.22, "#16a34a", "chemie",
        { art: "zylinder", masse: { r: 0.045, h: 0.16 } },
        "Rotkohlsaft färbt sich je nach pH-Wert — von Rot (sauer) bis Grün (basisch).",
        [{ label: "Zeigt", wert: "pH-Wert" }], 0.85),
      // — Physik —
      T("pendel", "⏱ Pendel", 0.05, 0.12, -0.16, "#60a5fa", "physik",
        { art: "kugel", masse: { r: 0.05 } },
        "Ein Pendel schwingt gleichmässig — die Dauer hängt nur von der Länge ab, nicht vom Gewicht.",
        [{ label: "Abhängig von", wert: "Länge" }], 1),
      T("prisma", "🌈 Prisma", 0.3, 0.24, 0.18, "#3b82f6", "physik",
        { art: "box", masse: { x: 0.06, y: 0.1, z: 0.06 }, dreh: { z: RAD * 0.5 } },
        "Ein Prisma zerlegt weisses Licht in die Regenbogenfarben — Brechung nach Wellenlänge.",
        [{ label: "Effekt", wert: "Lichtbrechung" }], 0.95),
      T("magnet", "🧲 Magnetismus", 0.5, 0.24, -0.14, "#2563eb", "physik",
        { art: "box", masse: { x: 0.05, y: 0.1, z: 0.04 } },
        "Magnete ziehen Eisen an und richten Kompassnadeln aus — Feldlinien machen es sichtbar.",
        [{ label: "Pole", wert: "Nord/Süd" }], 0.9),
      T("dichte", "🧊 Dichte-Turm", 0.66, 0.2, 0.16, "#818cf8", "physik",
        { art: "zylinder", masse: { r: 0.04, h: 0.2 } },
        "Honig, Wasser und Öl schichten sich nach Dichte — schwerer sinkt, leichter schwimmt oben.",
        [{ label: "Ordnet", wert: "nach Dichte" }], 0.9),
      // — Biologie —
      T("zelle", "🔬 Zelle", -0.6, 0.24, -0.02, "#f472b6", "biologie",
        { art: "kugel", masse: { r: 0.07 } },
        "Zellen sind die Bausteine des Lebens — im Mikroskop werden Zellkern und Wände sichtbar.",
        [{ label: "Einheit", wert: "Grundbaustein" }], 1),
      T("keimung", "🌱 Keimung", -0.32, 0.22, 0.24, "#ec4899", "biologie",
        { art: "zylinder", masse: { r: 0.05, h: 0.12 } },
        "Eine Bohne keimt mit Wasser, Wärme und Licht — Beobachtung über Tage zeigt Wachstum.",
        [{ label: "Braucht", wert: "Wasser+Licht" }], 0.9),
    ].map((t) => ({ ...t, bild: LAB_POS[t.id] })),
    bildSvg: LAB_SVG,
    bildViewBox: "0 0 400 250",
    hinweis: "RED Lab ist ein schematischer Lern-Explorer — echte Experimente nur mit Aufsicht.",
  };
}
