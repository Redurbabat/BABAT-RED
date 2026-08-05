import { toastPosition } from "../settings/toastPosition";

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;
  const oben = toastPosition() === "oben";
  return (
    <div
      className={`red-toast${oben ? " is-top" : ""}`}
      role="status" aria-live="polite" aria-atomic="true"
      style={{
        // 500er #471: Safe-Area — Toast nie hinter Home-Indicator/Notch
        ...(oben
          ? { top: "calc(16px + env(safe-area-inset-top, 0px))" }
          : { bottom: "calc(20px + env(safe-area-inset-bottom, 0px))" }),
      }}
    >
      {message}
    </div>
  );
}
