import type { RedLook } from "../../../../settings/redLook";

/* ============================================================
 * 🎯 „Für dein Gerät empfohlen" (Team Control #17). Leitet aus
 * RAM, CPU-Kernen, Akku-Stand und der System-Einstellung
 * „Bewegung reduzieren" eine passende Look-Empfehlung ab — rein
 * lokal, ohne KI. Nur ein Vorschlag: der Nutzer übernimmt per Tap.
 * ============================================================ */

export interface GeraetInfoLite {
  ram?: number;          // navigator.deviceMemory (GB, grob)
  kerne?: number;        // navigator.hardwareConcurrency
  akkuNiedrig: boolean;  // Akku < 20 % und lädt nicht
  reduziert: boolean;    // prefers-reduced-motion: reduce
}

export interface LookEmpfehlung {
  id: string;
  titel: string;
  begruendung: string;
  look: Partial<RedLook>;
}

export function empfehlung(info: GeraetInfoLite): LookEmpfehlung {
  const schwach = (info.ram !== undefined && info.ram <= 2) || (info.kerne !== undefined && info.kerne <= 4);
  const stark = (info.ram !== undefined && info.ram >= 8) && (info.kerne !== undefined && info.kerne >= 8);

  if (info.reduziert) {
    return {
      id: "ruhig", titel: "Ruhig & barrierearm",
      begruendung: "Dein System verlangt weniger Bewegung — RED bleibt dann bewusst still.",
      look: { mode: "minimal", anim: "off", three: "off", effekte: { hover: false, glow: false, parallax: false, partikel: false, uebergang: false } },
    };
  }
  if (info.akkuNiedrig) {
    return {
      id: "akku", titel: "Akkuschonend",
      begruendung: "Akku unter 20 % — weniger Effekte sparen Strom.",
      look: { mode: "performance", anim: "low", three: "off" },
    };
  }
  if (schwach) {
    return {
      id: "schnell", titel: "Auf Tempo optimiert",
      begruendung: `Eher sparsames Gerät${info.ram ? ` (~${info.ram} GB RAM)` : ""} — flüssiger ohne schwere 3D-Effekte.`,
      look: { mode: "performance", anim: "low", three: "off" },
    };
  }
  if (stark) {
    return {
      id: "voll", titel: "Voller Look",
      begruendung: `Kräftiges Gerät (${info.ram} GB · ${info.kerne} Kerne) — der volle Premium-Look läuft flüssig.`,
      look: { mode: "premium", anim: "high", three: "selectedSpaces" },
    };
  }
  return {
    id: "ausgewogen", titel: "Ausgewogen",
    begruendung: "Solides Gerät — Premium-Look mit ruhiger Motion ist ein guter Mittelweg.",
    look: { mode: "premium", anim: "medium", three: "selectedSpaces" },
  };
}
