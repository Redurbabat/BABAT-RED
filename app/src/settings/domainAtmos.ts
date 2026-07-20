/* ============================================================
 * 🎭 Bereichs-Welten (Nutzer-Auftrag 2026-07-20): Jeder der 11 Bereiche
 * fühlt sich wie eine EIGENE App an — eigene Farbwelt, eigener Hintergrund,
 * eigene Szene (dezente, CSS-animierte Tiefe statt schwerem 3D).
 *
 * Reine DATEN — gerendert von components/wow/DomainAtmosphaere.tsx,
 * Szenen-CSS in components/wow/domainAtmos.css. Die Akzentfarben je
 * Domäne leben weiterhin in registry/navigationRegistry.ts (EINE Quelle);
 * hier stehen nur die Hintergrund-Welten dazu.
 * ============================================================ */

/** Szenen-Arten: dezente animierte Ebene über dem Farbverlauf (CSS-only). */
export type DomainSzene =
  | "glut"      // warme, atmende Gold-Glut (Home)
  | "ringe"     // langsame Zeit-Ringe (Calendar)
  | "raster"    // Blueprint-/Werkbank-Raster (Learning, Tools)
  | "synapsen"  // funkelnde Gedanken-Punkte (Brain)
  | "linien"    // schräge Bau-Lichtbahnen (Projects)
  | "wellen"    // ruhige Kurs-/Wasser-Wellen (Finance)
  | "puls"      // sanfter Herzschlag-Glow (Health)
  | "sterne"    // driftendes Sternenfeld (Universe)
  | "scan"      // feine Scan-Linie (AI)
  | "keine";    // bewusst still (Documents, Settings)

export interface DomainWelt {
  /** Basis-Verlauf der Welt (CSS background). */
  basis: string;
  /** Drei Tiefen-Blob-Farben (weichgezeichnete Farbfelder). */
  a: string;
  b: string;
  c: string;
  szene: DomainSzene;
}

/** Kleiner Vorschau-Verlauf einer Welt (App-Grid-Kacheln, Auswahl-Chips). */
export function weltVorschau(domainId: string): string {
  const w = DOMAIN_WELTEN[domainId] ?? DOMAIN_WELTEN.home;
  return `linear-gradient(140deg, ${w.a}, ${w.c} 55%, ${w.b})`;
}

/** Domänen-Id (navigationRegistry) → Hintergrund-Welt. */
export const DOMAIN_WELTEN: Record<string, DomainWelt> = {
  // 🏠 Home — warmes Graphit mit Gold-Glut: ankommen.
  home: {
    basis: "radial-gradient(120% 120% at 40% 12%, #17130c 0%, #0e0d0a 55%, #080808 100%)",
    a: "#4a3b22", b: "#c9a76a44", c: "#2a2318", szene: "glut",
  },
  // 📅 Calendar — Nachthimmel-Stahlblau mit Zeit-Ringen: Ruhe & Takt.
  calendar: {
    basis: "radial-gradient(120% 130% at 55% 8%, #101a26 0%, #0b111a 55%, #070a0f 100%)",
    a: "#1e344a", b: "#86aac13d", c: "#16222f", szene: "ringe",
  },
  // 🎓 Learning — tiefes Petrol mit Blueprint-Raster: Werkstatt fürs Wissen.
  learning: {
    basis: "radial-gradient(125% 120% at 35% 10%, #0c1b20 0%, #0a1418 55%, #060b0d 100%)",
    a: "#134656", b: "#62b6cb38", c: "#0e2b33", szene: "raster",
  },
  // 🧠 Brain — Violett-Nebel mit Synapsen-Funkeln: zweites Gehirn.
  brain: {
    basis: "radial-gradient(120% 130% at 50% 5%, #171226 0%, #100d1a 55%, #09070f 100%)",
    a: "#372a5e", b: "#8b79c93d", c: "#231a3d", szene: "synapsen",
  },
  // 📌 Projects — Terrakotta/Bronze mit Bau-Lichtbahnen: anpacken.
  projects: {
    basis: "radial-gradient(120% 120% at 40% 12%, #1e130c 0%, #140e09 55%, #0b0806 100%)",
    a: "#5e3520", b: "#c57c5338", c: "#33200f", szene: "linien",
  },
  // 💰 Finance — tiefes Jade-Grün mit ruhigen Wellen: klarer Kopf beim Geld.
  finance: {
    basis: "radial-gradient(120% 120% at 45% 10%, #0c1a15 0%, #0a1310 55%, #060b09 100%)",
    a: "#1c4a3c", b: "#6fa99938", c: "#123227", szene: "wellen",
  },
  // ❤️ Health — warmes Terrakotta/Rosé mit sanftem Puls: Körper & Wohl.
  health: {
    basis: "radial-gradient(120% 120% at 40% 10%, #211110 0%, #160d0c 55%, #0c0707 100%)",
    a: "#5e2c24", b: "#dd7f6e38", c: "#3a1d17", szene: "puls",
  },
  // 📄 Documents — helles Papier-Sepia auf Graphit: aufgeräumter Schreibtisch.
  documents: {
    basis: "radial-gradient(120% 120% at 50% 8%, #16140f 0%, #100f0c 55%, #0a0908 100%)",
    a: "#3d3729", b: "#c0b8a42e", c: "#26221a", szene: "keine",
  },
  // 🌌 Universe — Kosmos mit driftenden Sternen: erkundbare Welten.
  universe: {
    basis: "radial-gradient(120% 140% at 50% 0%, #12111f 0%, #0c0b15 55%, #06060b 100%)",
    a: "#2c2650", b: "#7d6fc93d", c: "#1b1735", szene: "sterne",
  },
  // 🤖 AI — dunkles Rot-Graphit mit Scan-Linie: RED-Kommandozentrale.
  ai: {
    basis: "radial-gradient(125% 120% at 45% 8%, #1e0d0c 0%, #140909 55%, #0b0606 100%)",
    a: "#5c1a17", b: "#df3a3a30", c: "#360f0d", szene: "scan",
  },
  // 🔧 Tools — Stahlblau-Metall mit Werkbank-Raster: Technik & Werkzeug.
  tools: {
    basis: "radial-gradient(120% 120% at 40% 10%, #12161e 0%, #0d1015 55%, #08090c 100%)",
    a: "#2c3a52", b: "#7686a238", c: "#1c2434", szene: "raster",
  },
  // ⚙️ Settings — neutrales Titan-Graphit, bewusst still: Systemraum.
  settings: {
    basis: "radial-gradient(120% 120% at 50% 10%, #131413 0%, #0e0f0e 55%, #090909 100%)",
    a: "#33342f", b: "#a89f9526", c: "#1f201d", szene: "keine",
  },
};
