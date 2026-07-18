import type { AtmosphaereId } from "../../settings/atmosphaere";

/* ============================================================
 * 🌌 AtmosphaereHintergrund — die gewählte Farbwelt als Vollbild-Ebene
 * hinter den Glas-Karten (Slot in der Shell-Hintergrund-Kette, gleiche
 * Schichtung wie wow-medienbg). Rein CSS: Basis-Verlauf + weiche
 * Tiefen-Blobs + Körnung + Lesbarkeits-Scrim — bewusst STATISCH
 * (ruhige Motion-Sprache, null Akku-Kosten, reduced-motion-fest).
 * ============================================================ */

export function AtmosphaereHintergrund({ id }: { id: AtmosphaereId }) {
  return (
    <div className="wow-medienbg red-atmo" data-atmo={id} aria-hidden="true" data-e2e="atmosphaere">
      <div className="red-atmo-basis" />
      <div className="red-atmo-blob a" />
      <div className="red-atmo-blob b" />
      <div className="red-atmo-blob c" />
      {id === "cosmic" && <div className="red-atmo-sterne" />}
      <div className="red-atmo-korn" />
      <div className="red-atmo-scrim" />
    </div>
  );
}
