import type { SpaceMedium } from "../../settings/spaceMedia";

/* ============================================================
 * 🖼️ SpaceHintergrund — zeigt das vom Nutzer gewählte Bild/Video
 * als Vollbild-Hintergrund des aktiven Space (über Aurora/Gargantua,
 * unter dem Inhalt). Ein Dunkel-Verlauf (CSS ::after) hält den Inhalt
 * lesbar. Videos laufen stumm in Schleife und NUR wenn `bewegt` —
 * bei „Animation aus" oder prefers-reduced-motion steht das erste
 * Frame als Standbild.
 * ============================================================ */
export function SpaceHintergrund({ medium, bewegt }: { medium: SpaceMedium; bewegt: boolean }) {
  return (
    <div className="wow-medienbg" aria-hidden="true">
      {medium.typ === "bild" ? (
        <img src={medium.url} alt="" draggable={false} loading="lazy" decoding="async" />
      ) : (
        <video
          key={`${medium.url}-${bewegt ? "an" : "aus"}`}
          src={medium.url}
          muted
          loop
          playsInline
          autoPlay={bewegt}
          preload="metadata"
        />
      )}
    </div>
  );
}
