import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* ⚙️ RED Engineer — Mechanik-Explorer als echtes 3D-Modell (Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

/* 🖼 Selbst gezeichnete Mechanik-Illustration (Zahnräder & Getriebe, realistisch:
 * metallische Verläufe, Zahnschatten, Glanzlichter, kein Foto). */
const zahnrad = (cx: number, cy: number, r: number, grad: string, zaehne = 12, spin = "") => {
  const t = Array.from({ length: zaehne }, (_, i) => {
    const a = (2 * Math.PI * i) / zaehne;
    const tx = (cx + Math.cos(a) * r).toFixed(1);
    const ty = (cy + Math.sin(a) * r).toFixed(1);
    const deg = (a * 180 / Math.PI).toFixed(1);
    return `<rect x="${(cx + Math.cos(a) * r - 4.5).toFixed(1)}" y="${(cy + Math.sin(a) * r - 4.5).toFixed(1)}" width="9" height="9" rx="1.5" fill="url(#${grad})" stroke="#0b1a22" stroke-width="0.5" transform="rotate(${deg} ${tx} ${ty})"/><rect x="${(cx + Math.cos(a) * r - 4.5).toFixed(1)}" y="${(cy + Math.sin(a) * r - 4.5).toFixed(1)}" width="9" height="2.4" rx="1.2" fill="#fff" opacity="0.32" transform="rotate(${deg} ${tx} ${ty})"/>`;
  }).join("");
  // Speichen-Aussparungen (Lightening-Holes) + Nabenschrauben
  const rHole = (r * 0.44).toFixed(1);
  const nHoles = zaehne >= 12 ? 6 : 5;
  const speichen = Array.from({ length: nHoles }, (_, i) => {
    const a = (2 * Math.PI * i) / nHoles + 0.3;
    const hx = (cx + Math.cos(a) * r * 0.44).toFixed(1);
    const hy = (cy + Math.sin(a) * r * 0.44).toFixed(1);
    return `<circle cx="${hx}" cy="${hy}" r="${(r * 0.13).toFixed(1)}" fill="#0b0f1a" opacity="0.72"/><circle cx="${hx}" cy="${hy}" r="${(r * 0.13).toFixed(1)}" fill="none" stroke="#5a6b78" stroke-width="0.7"/>`;
  }).join("");
  const bolts = Array.from({ length: 6 }, (_, i) => {
    const a = (2 * Math.PI * i) / 6;
    return `<circle cx="${(cx + Math.cos(a) * r * 0.2).toFixed(1)}" cy="${(cy + Math.sin(a) * r * 0.2).toFixed(1)}" r="1.5" fill="#c8d2dc" stroke="#0b1a22" stroke-width="0.5"/>`;
  }).join("");
  return `<g filter="url(#gsh)"><g class="${spin}" style="transform-box:view-box;transform-origin:${cx}px ${cy}px">${t}<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${grad})" stroke="#0b1a22" stroke-width="1.2"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#gring)" opacity="0.5"/><circle cx="${cx}" cy="${cy}" r="${(r * 0.6).toFixed(1)}" fill="none" stroke="#0b1a22" stroke-width="1" opacity="0.4"/><circle cx="${cx}" cy="${cy}" r="${rHole}" fill="none" stroke="#0b1a22" stroke-width="0.6" opacity="0.3"/>${speichen}<circle cx="${(cx - r * 0.3).toFixed(1)}" cy="${(cy - r * 0.3).toFixed(1)}" r="${(r * 0.22).toFixed(1)}" fill="#fff" opacity="0.28"/><circle cx="${cx}" cy="${cy}" r="${(r * 0.32).toFixed(1)}" fill="#0b0f1a"/><circle cx="${cx}" cy="${cy}" r="${(r * 0.32).toFixed(1)}" fill="none" stroke="#5a6b78" stroke-width="1.5"/>${bolts}<circle cx="${cx}" cy="${cy}" r="${(r * 0.12).toFixed(1)}" fill="#5a6b78"/><circle cx="${(cx - r * 0.05).toFixed(1)}" cy="${(cy - r * 0.05).toFixed(1)}" r="${(r * 0.05).toFixed(1)}" fill="#e7ecf2" opacity="0.6"/></g></g>`;
};
const ENG_SVG = `
<defs>
  <radialGradient id="gcyan" cx="0.38" cy="0.34" r="0.72"><stop offset="0" stop-color="#a5f3fc"/><stop offset="0.55" stop-color="#22d3ee"/><stop offset="1" stop-color="#0b6b7d"/></radialGradient>
  <radialGradient id="gteal" cx="0.38" cy="0.34" r="0.72"><stop offset="0" stop-color="#5eead4"/><stop offset="0.55" stop-color="#0891b2"/><stop offset="1" stop-color="#064e5c"/></radialGradient>
  <radialGradient id="gviol" cx="0.38" cy="0.34" r="0.72"><stop offset="0" stop-color="#c4b5fd"/><stop offset="0.55" stop-color="#8b5cf6"/><stop offset="1" stop-color="#4c2a95"/></radialGradient>
  <linearGradient id="gmet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e7ecf2"/><stop offset="0.5" stop-color="#aeb8c4"/><stop offset="1" stop-color="#7c8794"/></linearGradient>
  <linearGradient id="grod" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f7fb"/><stop offset="0.3" stop-color="#c0cad6"/><stop offset="0.5" stop-color="#eef2f7"/><stop offset="0.7" stop-color="#95a1af"/><stop offset="1" stop-color="#6b7684"/></linearGradient>
  <linearGradient id="gwood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a86a34"/><stop offset="0.5" stop-color="#8a5a2b"/><stop offset="1" stop-color="#5f3d1c"/></linearGradient>
  <radialGradient id="gring" cx="0.5" cy="0.5" r="0.5"><stop offset="0.55" stop-color="#fff" stop-opacity="0"/><stop offset="0.82" stop-color="#fff" stop-opacity="0.22"/><stop offset="1" stop-color="#000" stop-opacity="0.25"/></radialGradient>
  <radialGradient id="gglass" cx="0.4" cy="0.32" r="0.75"><stop offset="0" stop-color="#f8fafc"/><stop offset="0.6" stop-color="#dbe3ec"/><stop offset="1" stop-color="#9aa4b1"/></radialGradient>
  <linearGradient id="goil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.55"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <filter id="gsh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1" dy="3" stdDeviation="2.5" flood-color="#000" flood-opacity="0.4"/></filter>
  <linearGradient id="egWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2530"/><stop offset="1" stop-color="#0b131b"/></linearGradient>
  <linearGradient id="egBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e4d7a"/><stop offset="1" stop-color="#123a5e"/></linearGradient>
  <linearGradient id="egBench" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6531"/><stop offset="1" stop-color="#734d24"/></linearGradient>
  <linearGradient id="egBenchF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f3d1c"/><stop offset="1" stop-color="#3d2712"/></linearGradient>
</defs>
<!-- eg: Maschinenraum-/Werkstatt-Umfeld (dezent, hinter den Bauteilen) -->
<rect x="0" y="0" width="400" height="252" fill="url(#egWall)" opacity="0.15"/>
<g opacity="0.5">
  <path d="M12 14 L300 14" fill="none" stroke="url(#gmet)" stroke-width="6"/>
  <rect x="60" y="9" width="8" height="10" rx="1.5" fill="#8794a2"/>
  <rect x="150" y="9" width="8" height="10" rx="1.5" fill="#8794a2"/>
  <path d="M384 30 L384 240" fill="none" stroke="url(#gmet)" stroke-width="7"/>
  <path d="M384 240 Q384 252 372 252 L360 252" fill="none" stroke="url(#gmet)" stroke-width="7"/>
  <circle cx="384" cy="78" r="5" fill="#6b7684"/>
  <circle cx="384" cy="160" r="5" fill="#6b7684"/>
  <rect x="378" y="115" width="12" height="8" rx="1.5" fill="#8794a2"/>
</g>
<g opacity="0.42" transform="rotate(-3 54 42)">
  <rect x="8" y="10" width="90" height="64" rx="3" fill="url(#egBlue)" stroke="#0e2a45" stroke-width="1.5"/>
  ${Array.from({ length: 4 }, (_, i) => {
    const gx = (22 + i * 18).toFixed(0);
    return `<line x1="${gx}" y1="12" x2="${gx}" y2="72" stroke="#5b86a8" stroke-width="0.4" opacity="0.5"/>`;
  }).join("")}
  ${Array.from({ length: 3 }, (_, i) => {
    const gy = (26 + i * 16).toFixed(0);
    return `<line x1="10" y1="${gy}" x2="96" y2="${gy}" stroke="#5b86a8" stroke-width="0.4" opacity="0.5"/>`;
  }).join("")}
  <circle cx="38" cy="42" r="13" fill="none" stroke="#cfe6f5" stroke-width="1"/>
  <circle cx="38" cy="42" r="7" fill="none" stroke="#cfe6f5" stroke-width="0.8"/>
  <line x1="38" y1="26" x2="38" y2="58" stroke="#cfe6f5" stroke-width="0.5"/>
  <line x1="22" y1="42" x2="54" y2="42" stroke="#cfe6f5" stroke-width="0.5"/>
  <rect x="64" y="32" width="26" height="18" fill="none" stroke="#cfe6f5" stroke-width="0.9"/>
  <line x1="64" y1="56" x2="90" y2="56" stroke="#cfe6f5" stroke-width="0.5"/>
  <line x1="64" y1="64" x2="84" y2="64" stroke="#cfe6f5" stroke-width="0.5"/>
</g>
<g opacity="0.55">
  <line x1="6" y1="158" x2="6" y2="204" stroke="#3a4653" stroke-width="3"/>
  <line x1="26" y1="158" x2="26" y2="204" stroke="#3a4653" stroke-width="3"/>
  <circle cx="16" cy="158" r="11" fill="url(#gmet)" stroke="#0b1a22" stroke-width="0.8"/>
  <circle cx="16" cy="158" r="4" fill="#5a6b78"/>
  <circle cx="16" cy="204" r="11" fill="url(#gmet)" stroke="#0b1a22" stroke-width="0.8"/>
  <circle cx="16" cy="204" r="4" fill="#5a6b78"/>
</g>
<g opacity="0.92">
  <polygon points="18,262 382,262 396,286 4,286" fill="url(#egBenchF)"/>
  <polygon points="30,254 372,254 382,262 18,262" fill="url(#egBench)"/>
  <line x1="18" y1="262" x2="382" y2="262" stroke="#3a2c18" stroke-width="1" opacity="0.6"/>
  <rect x="40" y="264" width="6" height="20" fill="#5f3d1c"/>
  <rect x="352" y="264" width="6" height="20" fill="#5f3d1c"/>
  ${Array.from({ length: 3 }, (_, i) => {
    const py = (256 + i * 2).toFixed(1);
    return `<line x1="34" y1="${py}" x2="370" y2="${py}" stroke="#000" stroke-width="0.4" opacity="0.12"/>`;
  }).join("")}
</g>
<g opacity="0.6">
  <rect x="6" y="244" width="86" height="9" rx="4.5" fill="url(#gmet)"/>
  <line x1="6" y1="248.5" x2="92" y2="248.5" stroke="#0b1a22" stroke-width="0.5" opacity="0.4"/>
  ${Array.from({ length: 4 }, (_, i) => {
    const rx = (16 + i * 20).toFixed(0);
    return `<circle cx="${rx}" cy="257" r="4.5" fill="#6b7684" stroke="#0b1a22" stroke-width="0.6"/>`;
  }).join("")}
</g>
<ellipse cx="200" cy="282" rx="150" ry="13" fill="#000" opacity="0.24" filter="url(#gsh)"/>
${zahnrad(118, 118, 48, "gcyan", 14, "red-spin")}
${zahnrad(196, 104, 26, "gteal", 10, "red-spin-r")}
<g filter="url(#gsh)">
  <line x1="300" y1="139" x2="358" y2="127" stroke="#5a3a1a" stroke-width="2" opacity="0.5"/>
  <rect x="250" y="111" width="110" height="10" rx="5" fill="url(#gwood)" transform="rotate(-12 305 116)"/>
  <rect x="253" y="112" width="104" height="2.6" rx="1.3" fill="#fff" opacity="0.28" transform="rotate(-12 305 116)"/>
  <circle cx="352" cy="106" r="2" fill="#3a2510"/>
  <polygon points="300,150 287,127 313,127" fill="url(#gmet)"/>
  <circle cx="300" cy="134" r="3.5" fill="#5a6b78" stroke="#0b1a22" stroke-width="0.8"/>
  <circle cx="300" cy="134" r="1.3" fill="#c8d2dc"/>
</g>
<g filter="url(#gsh)">
  <circle cx="330" cy="196" r="24" fill="none" stroke="url(#gmet)" stroke-width="9"/>
  <circle cx="330" cy="196" r="19" fill="none" stroke="#0b1a22" stroke-width="0.8" opacity="0.4"/>
  <path d="M330 172 A24 24 0 0 1 350 208" fill="none" stroke="#fff" stroke-width="2.5" opacity="0.4"/>
  <line x1="330" y1="172" x2="330" y2="150" stroke="url(#grod)" stroke-width="4"/>
  <path d="M322 150 Q330 128 338 150" fill="none" stroke="#c8a15a" stroke-width="2.5"/>
  <circle cx="330" cy="196" r="6" fill="#fbbf24" stroke="#0b1a22" stroke-width="0.8"/>
  <circle cx="328" cy="194" r="1.8" fill="#fff" opacity="0.6"/>
</g>
<g filter="url(#gsh)">
  <rect x="70" y="211" width="72" height="22" rx="7" fill="url(#gviol)"/>
  <rect x="74" y="214" width="60" height="5" rx="2" fill="#fff" opacity="0.3"/>
  <rect x="70" y="211" width="72" height="22" rx="7" fill="url(#goil)" opacity="0.5"/>
  <line x1="88" y1="211" x2="88" y2="233" stroke="#3d1f7a" stroke-width="1" opacity="0.5"/>
  <circle cx="78" cy="216" r="1.4" fill="#3d1f7a"/>
  <circle cx="78" cy="228" r="1.4" fill="#3d1f7a"/>
  <rect x="134" y="215" width="34" height="14" rx="4" fill="url(#grod)"/>
  <rect x="134" y="217" width="34" height="2" rx="1" fill="#fff" opacity="0.6"/>
  <rect x="166" y="216" width="5" height="12" rx="1.5" fill="#6d28d9"/>
</g>
<g filter="url(#gsh)">
  <rect x="196" y="213" width="60" height="22" rx="7" fill="#c4b5fd"/>
  <rect x="196" y="213" width="60" height="22" rx="7" fill="url(#goil)" opacity="0.45"/>
  <circle cx="204" cy="218" r="1.4" fill="#7c5bd0"/>
  <circle cx="204" cy="230" r="1.4" fill="#7c5bd0"/>
  <rect x="250" y="217" width="32" height="14" rx="4" fill="url(#grod)"/>
  <rect x="250" y="219" width="32" height="2" rx="1" fill="#fff" opacity="0.6"/>
  <rect x="280" y="218" width="5" height="12" rx="1.5" fill="#8b5cf6"/>
</g>
<g filter="url(#gsh)">
  <circle cx="238" cy="180" r="17" fill="url(#gglass)" stroke="#5a6b78" stroke-width="2.5"/>
  <circle cx="238" cy="180" r="17" fill="url(#gring)" opacity="0.7"/>
  ${Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI * 0.75 + (Math.PI * 1.5 * i) / 8;
    const x1 = (238 + Math.cos(a) * 13).toFixed(1), y1 = (180 + Math.sin(a) * 13).toFixed(1);
    const x2 = (238 + Math.cos(a) * 15.5).toFixed(1), y2 = (180 + Math.sin(a) * 15.5).toFixed(1);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#3a4653" stroke-width="1"/>`;
  }).join("")}
  <path d="M226 168 A17 17 0 0 1 236 165" fill="none" stroke="#fff" stroke-width="2" opacity="0.7"/>
  <line x1="238" y1="180" x2="247" y2="172" stroke="#dc2626" stroke-width="1.8"/>
  <circle cx="238" cy="180" r="2.4" fill="#0b1a22"/>
</g>
${zahnrad(320, 250, 30, "gviol", 10, "red-spin")}
<g filter="url(#gsh)">
  <path d="M320 220 Q346 208 360 196" fill="none" stroke="#6b5a3a" stroke-width="3.5"/>
  <path d="M320 220 Q346 208 360 196" fill="none" stroke="#c8a15a" stroke-width="1.4" opacity="0.6" stroke-dasharray="3 3"/>
</g>
${[[110, 270], [172, 277], [286, 275]].map(([nx, ny]) => {
  const pts = [[5, 0], [2.5, 4.3], [-2.5, 4.3], [-5, 0], [-2.5, -4.3], [2.5, -4.3]].map(([dx, dy]) => `${(nx + dx).toFixed(1)},${(ny + dy).toFixed(1)}`).join(" ");
  return `<polygon points="${pts}" fill="url(#gmet)" stroke="#0b1a22" stroke-width="0.6" filter="url(#gsh)"/><circle cx="${nx}" cy="${ny}" r="1.8" fill="#0b0f1a"/>`;
}).join("")}
<g filter="url(#gsh)"><circle cx="248" cy="272" r="4" fill="url(#gmet)" stroke="#0b1a22" stroke-width="0.6"/><line x1="244.7" y1="272" x2="251.3" y2="272" stroke="#0b1a22" stroke-width="1"/></g>
<g filter="url(#gsh)"><circle cx="146" cy="270" r="4" fill="url(#gmet)" stroke="#0b1a22" stroke-width="0.6"/><line x1="146" y1="266.7" x2="146" y2="273.3" stroke="#0b1a22" stroke-width="1"/></g>
<g filter="url(#gsh)">
  <path d="M60 254 L84 243" stroke="#7c8794" stroke-width="2.5" fill="none"/>
  <circle cx="84" cy="243" r="1.7" fill="#5a6b78"/>
  <rect x="38" y="252" width="30" height="22" rx="4" fill="#b45309" stroke="#5f2f08" stroke-width="0.8"/>
  <rect x="41" y="255" width="24" height="5" rx="2" fill="#fff" opacity="0.25"/>
  <rect x="45" y="245" width="16" height="9" rx="2" fill="#92400e"/>
  <path d="M44 250 Q53 239 62 250" fill="none" stroke="#5a6b78" stroke-width="2"/>
</g>
`;
const ENG_POS: Record<string, { x: number; y: number }> = {
  zahnrad: { x: 30, y: 39 }, zahnrad2: { x: 49, y: 35 }, getriebe: { x: 40, y: 42 }, kette: { x: 22, y: 66 },
  hebel: { x: 76, y: 39 }, rolle: { x: 82, y: 65 }, lager: { x: 50, y: 55 },
  hydraulik: { x: 27, y: 74 }, pneumatik: { x: 57, y: 74 }, turbine: { x: 80, y: 83 },
  blaupause: { x: 13.5, y: 14 }, oelkanne: { x: 13.3, y: 88 }, ventil: { x: 96, y: 26 },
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
        [{ label: "Übersetzung", wert: "Zähne-Verhältnis" }, { label: "Zahnform", wert: "Evolvente" }], 1.1),
      T("zahnrad2", "⚙️ Ritzel", -0.34, -0.35, 0.25, "#0891b2", "getriebe",
        { art: "zylinder", masse: { r: 0.09, h: 0.05 }, dreh: { x: RAD } },
        "Das kleinere Rad dreht schneller — Übersetzung ins Schnelle.",
        [{ label: "klein", wert: "schneller" }, { label: "Rolle", wert: "treibt oft an" }], 0.9),
      T("getriebe", "🔩 Getriebe", -0.28, -0.05, 0.05, "#06b6d4", "getriebe",
        { art: "box", masse: { x: 0.14, y: 0.12, z: 0.14 } },
        "Kombiniert Zahnräder, um Drehzahl und Drehmoment gezielt zu wandeln.",
        [{ label: "Wandelt", wert: "Drehzahl/Moment" }, { label: "Konstant", wert: "Leistung ideal" }], 1),
      T("kette", "⛓ Kettentrieb", -0.6, 0.24, -0.15, "#0e7490", "getriebe",
        { art: "box", masse: { x: 0.28, y: 0.02, z: 0.02 } },
        "Verbindet zwei Zahnräder über Distanz — wie bei Fahrrad und Motorrad.",
        [{ label: "Beispiel", wert: "Fahrrad" }, { label: "Vorteil", wert: "schlupffrei" }], 0.9),
      T("hebel", "🪝 Hebel", 0.3, -0.4, 0.2, "#f59e0b", "kraft",
        { art: "box", masse: { x: 0.26, y: 0.02, z: 0.03 }, dreh: { z: RAD * 0.2 } },
        "Verstärkt Kraft über den Abstand zum Drehpunkt — Grundprinzip vieler Werkzeuge.",
        [{ label: "Gesetz", wert: "Kraft × Weg" }, { label: "Klassen", wert: "drei Hebelarten" }], 1),
      T("rolle", "🎡 Rolle & Flaschenzug", 0.55, -0.1, -0.1, "#eab308", "kraft",
        { art: "zylinder", masse: { r: 0.1, h: 0.04 }, dreh: { x: RAD } },
        "Lenkt Seilkräfte um; mehrere Rollen teilen die Last und verringern die nötige Kraft.",
        [{ label: "Wirkung", wert: "Kraft ÷ n" }, { label: "Preis", wert: "mehr Seilweg" }], 1),
      T("lager", "⭕ Kugellager", 0.2, 0.35, 0.15, "#fbbf24", "kraft",
        { art: "zylinder", masse: { r: 0.09, h: 0.04 }, dreh: { x: RAD } },
        "Führt drehende Teile mit wenig Reibung — Kugellager tragen Wellen.",
        [{ label: "Ziel", wert: "wenig Reibung" }, { label: "Traegt", wert: "Radiallast" }], 0.9),
      T("hydraulik", "💧 Hydraulik", -0.12, 0.42, -0.2, "#a78bfa", "fluid",
        { art: "zylinder", masse: { r: 0.05, h: 0.24 } },
        "Überträgt Kraft über Flüssigkeit — kleine Kraft, grosse Wirkung (Bagger, Bremse).",
        [{ label: "Medium", wert: "Öl" }, { label: "Prinzip", wert: "Pascal-Gesetz" }], 1),
      T("pneumatik", "🌬 Pneumatik", 0.4, 0.4, -0.25, "#c4b5fd", "fluid",
        { art: "zylinder", masse: { r: 0.045, h: 0.22 } },
        "Nutzt Druckluft für schnelle, saubere Bewegungen — z. B. in Fabriken.",
        [{ label: "Medium", wert: "Luft" }, { label: "Eigenschaft", wert: "komprimierbar" }], 1),
      T("turbine", "🌀 Turbine", 0.65, 0.15, 0.2, "#8b5cf6", "fluid",
        { art: "zylinder", masse: { r: 0.13, h: 0.06 }, dreh: { z: RAD } },
        "Wandelt Strömung (Dampf, Wasser, Gas) in Drehbewegung — Basis vieler Kraftwerke.",
        [{ label: "Wandelt", wert: "Strömung→Dreh" }, { label: "Bauteil", wert: "Schaufelrad" }], 1),
      T("blaupause", "📐 Technische Zeichnung", -0.5, -0.5, -0.3, "#1e4d7a", "getriebe",
        { art: "box", masse: { x: 0.14, y: 0.1, z: 0.01 } },
        "Die Konstruktionszeichnung zeigt ein Bauteil in mehreren Ansichten mit bemassten Massen.",
        [{ label: "Bemassung", wert: "in mm" }, { label: "Ansichten", wert: "Vorder/Seite/Draufsicht" }], 0.9),
      T("oelkanne", "🛢 Schmieröl", -0.5, 0.5, -0.3, "#b45309", "kraft",
        { art: "zylinder", masse: { r: 0.06, h: 0.09 } },
        "Schmieröl bildet einen Gleitfilm zwischen bewegten Teilen und senkt Reibung und Verschleiss.",
        [{ label: "Zweck", wert: "Schmierung" }, { label: "Kennwert", wert: "Viskositaet" }], 0.85),
      T("ventil", "🔧 Rohrleitung & Ventil", 0.7, -0.55, -0.3, "#7c8794", "fluid",
        { art: "box", masse: { x: 0.05, y: 0.05, z: 0.05 } },
        "Ein Ventil öffnet, drosselt oder sperrt den Durchfluss von Flüssigkeit oder Gas in einer Leitung.",
        [{ label: "Funktion", wert: "Durchfluss steuern" }, { label: "Bauart", wert: "z.B. Kugelhahn" }], 0.85),
    ].map((t) => ({ ...t, bild: ENG_POS[t.id] })),
    bildSvg: ENG_SVG,
    bildViewBox: "0 0 400 300",
    hinweis: "RED Engineer ist ein schematischer Lern-Explorer.",
  };
}
