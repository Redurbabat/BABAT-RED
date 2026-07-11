import { baueEventLink } from "../services/EventDeepLinkService";

/**
 * Kleiner Button, der einen teilbaren Link zu einem Kalender-Event
 * erzeugt und in die Zwischenablage kopiert. Das eigentliche
 * Hash-Routing beim Laden ist ein separater Folge-Schritt (siehe
 * EventDeepLinkService.ts).
 */
export default function EventDeepLinkButton({
  eventId,
  onCopied,
}: {
  eventId: string;
  onCopied?: () => void;
}) {
  function kopieren() {
    const link = baueEventLink(eventId);
    navigator.clipboard
      .writeText(link)
      .then(() => onCopied?.())
      .catch(() => {
        /* kein Zwischenablage-Zugriff (z. B. fehlende Berechtigung) — bewusst still */
      });
  }

  return (
    <button type="button" className="btn btn-ghost" onClick={kopieren}>
      🔗 Link kopieren
    </button>
  );
}
