import { toastPosition } from "../settings/toastPosition";

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;
  const oben = toastPosition() === "oben";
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
      }}
    >
      {message}
    </div>
  );
}
