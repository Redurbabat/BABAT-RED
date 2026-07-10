import { Children, useState, type ReactNode } from "react";

/* ============================================================
 * 📁 KlappGruppe — DER Baukasten für aufgeräumte Listen (Apple-/
 * Notion-Prinzip, Nutzer-Entscheid 2026-07-10):
 *   · Gruppen-Überschrift ist selbst klickbar (▾/▸) und klappt
 *     die ganze Gruppe ein/aus — Zustand wird gemerkt.
 *   · Von den Einträgen sind nur die ersten `sichtbar` offen,
 *     der Rest liegt hinter „▼ Weitere … (n)".
 * So bleiben Bereiche mit 20+ Einträgen (Agenten, Atlas-Karten,
 * Werkzeuge …) auf den ersten Blick ruhig und skalieren trotzdem.
 * ============================================================ */

export function KlappGruppe({ id, titel, sichtbar = 3, weitereLabel = "Weitere", rasterKlasse, kinder }: {
  /** Stabiler Schlüssel für localStorage (z. B. "agenten.core"). */
  id: string;
  /** Überschrift inkl. Emoji (z. B. "👑 Kern-Team"). */
  titel: string;
  /** Wie viele Einträge immer offen sind (Rest → „Weitere…"). */
  sichtbar?: number;
  /** Label im Weitere-Knopf (z. B. "Kern-Agenten"). */
  weitereLabel?: string;
  /** CSS-Klasse für den Eintrags-Container (z. B. "wow-grid cols-3"). */
  rasterKlasse?: string;
  /** Die Einträge (fertige Kacheln/Zeilen). */
  kinder: ReactNode;
}) {
  const alle = Children.toArray(kinder);
  const [zu, setZu] = useState(() => {
    try { return localStorage.getItem(`redOs.klapp.${id}`) === "1"; } catch { return false; }
  });
  const [mehr, setMehr] = useState(() => {
    try { return localStorage.getItem(`redOs.klapp.${id}.mehr`) === "1"; } catch { return false; }
  });
  const kopf = alle.slice(0, sichtbar);
  const rest = alle.slice(sichtbar);

  const merke = (key: string, wert: boolean) => {
    try { localStorage.setItem(key, wert ? "1" : "0"); } catch { /* privat/voll — egal */ }
  };

  if (alle.length === 0) return null;
  return (
    <section className="klapp-gruppe" data-e2e={`klapp-${id}`}>
      <button
        type="button"
        className="klapp-kopf"
        aria-expanded={!zu}
        onClick={() => { setZu(!zu); merke(`redOs.klapp.${id}`, !zu); }}
      >
        <span className="klapp-pfeil" aria-hidden="true">{zu ? "▸" : "▾"}</span>
        <span className="klapp-titel">{titel}</span>
        <span className="klapp-anzahl">{alle.length}</span>
      </button>
      {!zu && (
        <>
          <div className={rasterKlasse ?? "klapp-liste"}>
            {kopf}
            {mehr && rest}
          </div>
          {rest.length > 0 && (
            <button
              type="button"
              className="klapp-weitere"
              aria-expanded={mehr}
              onClick={() => { setMehr(!mehr); merke(`redOs.klapp.${id}.mehr`, !mehr); }}
            >
              {mehr ? "▲ Weniger anzeigen" : `▼ ${weitereLabel} (${rest.length})`}
            </button>
          )}
        </>
      )}
    </section>
  );
}
