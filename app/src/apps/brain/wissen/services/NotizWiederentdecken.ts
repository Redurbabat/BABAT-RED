import type { WissenNotiz } from "../../../../database/schema";

/** Read-only: never templates/archive, and prefer a different note if possible. */
export function waehleZufallsNotiz(notizen: WissenNotiz[], aktivId: string | null, zufall = Math.random): WissenNotiz | null {
  const alle = notizen.filter(notiz => notiz.id && !notiz.vorlage && notiz.ordner !== "archive");
  const andere = alle.filter(notiz => notiz.id !== aktivId);
  const kandidaten = andere.length ? andere : alle;
  if (!kandidaten.length) return null;
  const wert = zufall();
  if (!Number.isFinite(wert) || wert < 0 || wert >= 1) return null;
  return kandidaten[Math.floor(wert * kandidaten.length)] ?? null;
}
