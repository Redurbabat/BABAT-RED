import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* 🧪 RED Lab — Experimente-Explorer als echtes 3D-Modell (Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

/* 🖼 Selbst gezeichnete Labor-Illustration (Labortisch, kein Foto). */
const LAB_SVG = `
<defs><linearGradient id="ltisch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#59667a"/><stop offset="1" stop-color="#3a4456"/></linearGradient></defs>
<ellipse cx="200" cy="238" rx="150" ry="12" fill="#000" opacity="0.22"/>
<rect x="20" y="196" width="360" height="22" rx="4" fill="url(#ltisch)"/>
<!-- Erlenmeyer (Vulkan) -->
<path d="M52,196 L64,150 L60,142 L84,142 L80,150 L92,196 Z" fill="#bfe6c8" opacity="0.85" stroke="#4ade80" stroke-width="2"/><path d="M56,182 L88,182 L92,196 L52,196 Z" fill="#4ade80" opacity="0.7"/><circle cx="68" cy="146" r="4" fill="#a3e635"/><circle cx="76" cy="140" r="3" fill="#a3e635"/>
<!-- Kristall -->
<g fill="#22c55e" stroke="#166534" stroke-width="1"><polygon points="120,196 112,168 128,168"/><polygon points="132,196 126,176 140,176"/></g>
<!-- pH-Reagenzglas -->
<rect x="158" y="150" width="14" height="46" rx="7" fill="#16a34a" opacity="0.85" stroke="#4ade80" stroke-width="1.5"/><rect x="158" y="150" width="14" height="16" rx="7" fill="#8b5cf6" opacity="0.6"/>
<!-- Pendel-Stativ -->
<rect x="196" y="120" width="6" height="76" fill="#64748b"/><rect x="196" y="120" width="40" height="6" fill="#64748b"/><line x1="232" y1="126" x2="232" y2="164" stroke="#94a3b8" stroke-width="2"/><circle cx="232" cy="172" r="9" fill="#60a5fa"/>
<!-- Prisma -->
<polygon points="262,190 282,154 302,190" fill="#3b82f6" opacity="0.6" stroke="#60a5fa" stroke-width="1.5"/><g stroke-width="2"><line x1="302" y1="176" x2="330" y2="170" stroke="#ef4444"/><line x1="302" y1="180" x2="330" y2="180" stroke="#facc15"/><line x1="302" y1="184" x2="330" y2="190" stroke="#22c55e"/></g>
<!-- Magnet -->
<path d="M330,150 h16 v30 a14,14 0 0 1 -28,0 v-30 h16" fill="none" stroke="#94a3b8" stroke-width="0"/><path d="M330,150 h-10 v34 a24,24 0 0 0 48,0 v-34 h-10 v34 a14,14 0 0 1 -28,0 z" fill="#ef4444"/><rect x="320" y="150" width="10" height="12" fill="#2563eb"/><rect x="358" y="150" width="10" height="12" fill="#2563eb"/>
<!-- Zelle (Mikroskop-Blick) -->
<circle cx="120" cy="176" r="0" /><circle cx="140" cy="150" r="0"/>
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
