export const ERNAEHRUNG_ANSICHTEN = [
  "heute",
  "woche",
  "alle",
  "rezepte",
  "einkauf",
  "prep",
] as const;

export type ErnaehrungAnsicht = (typeof ERNAEHRUNG_ANSICHTEN)[number];

const ANSICHT_SET = new Set<string>(ERNAEHRUNG_ANSICHTEN);

export function ernaehrungAnsichtAusPfad(
  path: readonly string[] | undefined,
): { ansicht: ErnaehrungAnsicht; kanonisch: boolean } {
  if (path?.length === 1 && ANSICHT_SET.has(path[0])) {
    return { ansicht: path[0] as ErnaehrungAnsicht, kanonisch: true };
  }
  return { ansicht: "heute", kanonisch: false };
}
