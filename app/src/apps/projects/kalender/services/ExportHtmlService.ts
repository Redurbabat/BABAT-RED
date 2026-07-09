import type { TagZelle } from "./KalenderGridService";
import { buildPrintHtml } from "./PrintService";

/**
 * Baut ein vollständiges, eigenständiges HTML-Dokument für den Download als
 * `.html`-Datei (Titel, Termine, Notizfelder pro Tag).
 *
 * Delegiert bewusst an `buildPrintHtml`: dessen Markup/Styles (klare
 * Typografie, Rahmen, `<title>`, kein externes Asset/Skript) sind bereits
 * eine gute eigenständige Webseite, nicht nur ein Druckdokument — die
 * `@media print`-Regeln greifen beim normalen Öffnen im Browser einfach
 * nicht. Eine zweite, farblich abweichende Bau-Funktion würde die
 * Tages-/Termin-Logik aus `PrintService.tagHtml` duplizieren, ohne echten
 * Mehrwert für den Nutzer zu bringen — daher hier kein eigener Renderer.
 */
export function buildStandaloneHtml(
  title: string,
  tage: TagZelle[],
  kategorieName: (catId: string) => string
): string {
  return buildPrintHtml(title, tage, kategorieName);
}
