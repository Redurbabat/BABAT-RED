import { toastPosition } from "../settings/toastPosition";

interface ToastProps {
  message: string | null;
}

// neu #74: Icon je Toast-Typ. Die showToast-Signatur bleibt ein reiner String
// (überall im Code genutzt) — der Typ wird konservativ aus dem Text abgeleitet
// und NUR dann vorangestellt, wenn die Nachricht nicht schon mit einem eigenen
// Emoji/Symbol beginnt (viele Meldungen bringen ihr Icon selbst mit).
const WARN_WORTE = /⚠|fehler|fehlgeschlagen|kann nicht|nicht verbunden|nicht möglich|ungültig|zu (lang|groß|viel)/i;
const OK_WORTE = /✓|gespeichert|erledigt|hinzugefügt|übernommen|angelegt|kopiert|gelernt|fertig|verlinkt|verschmolzen|wiederhergestellt/i;

function toastIcon(message: string): string | null {
  if (/^\s*\p{Extended_Pictographic}/u.test(message)) return null; // bringt eigenes Icon mit
  if (WARN_WORTE.test(message)) return "⚠️";
  if (OK_WORTE.test(message)) return "✅";
  return "ℹ️";
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;
  const oben = toastPosition() === "oben";
  const icon = toastIcon(message);
  return (
    <div
      role="status" aria-live="polite" aria-atomic="true"
      style={{
        position: "fixed",
        // 500er #471: Safe-Area — Toast nie hinter Home-Indicator/Notch
        ...(oben
          ? { top: "calc(16px + env(safe-area-inset-top, 0px))" }
          : { bottom: "calc(20px + env(safe-area-inset-bottom, 0px))" }),
        left: "50%",
        transform: "translateX(-50%)",
        background: "#1f1f24",
        color: "#fff",
        padding: "10px 18px",
        borderRadius: 10,
        fontSize: 14,
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        gap: 8,
        maxWidth: "min(92vw, 460px)",
      }}
    >
      {icon && <span aria-hidden="true" style={{ flex: "0 0 auto" }}>{icon}</span>}
      <span>{message}</span>
    </div>
  );
}
