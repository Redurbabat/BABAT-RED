/* ============================================================
 * 🌗 Adaptive Oberfläche — Tageszeit-Akzent.
 * Rein aus der Uhrzeit abgeleitet (lokal, deterministisch). Wird als
 * warme Grundtönung des Aurora-Hintergrunds genutzt, sodass sich die
 * ganze App über den Tag hinweg subtil verfärbt.
 * ============================================================ */

export interface Tageszeit {
  id: "morgen" | "mittag" | "abend" | "nacht";
  akzent: string;
  label: string;
  ico: string;
}

export function tageszeitFuer(stunde: number): Tageszeit {
  if (stunde >= 6 && stunde < 11) return { id: "morgen", akzent: "#e86b62", label: "Morgen", ico: "🌅" };
  if (stunde >= 11 && stunde < 17) return { id: "mittag", akzent: "#d9b877", label: "Mittag", ico: "☀️" };
  if (stunde >= 17 && stunde < 22) return { id: "abend", akzent: "#e0404d", label: "Abend", ico: "🌆" };
  return { id: "nacht", akzent: "#8f2d38", label: "Nacht", ico: "🌙" };
}

export function tageszeit(jetzt = new Date()): Tageszeit {
  return tageszeitFuer(jetzt.getHours());
}
