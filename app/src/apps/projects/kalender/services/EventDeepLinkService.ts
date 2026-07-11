/**
 * EventDeepLinkService
 * ---------------------
 * Baut eine "teilbare" URL für ein einzelnes Kalender-Event.
 *
 * Konvention (konsistent mit dem übrigen Hash-Routing in
 * `app/src/app/redOsRouter.ts`, das `#<space>/<tab>/...`-Pfade nutzt):
 *   #kalender/event/<eventId>
 *
 * ⚠️ Follow-up (bewusst NICHT Teil dieser Änderung): das tatsächliche
 * Verdrahten dieses Hash-Formats in `redOsRouter.ts` (Parsen + beim Laden
 * automatisch zum Event springen/Modal öffnen) ist ein separater
 * Integrations-Schritt. Dieser Service liefert nur den Link + Copy-Baustein.
 */

/** Baut die teilbare Deep-Link-URL für ein Event anhand seiner id. */
export function baueEventLink(eventId: string): string {
  const basis = window.location.origin + window.location.pathname;
  return `${basis}#kalender/event/${encodeURIComponent(eventId)}`;
}
