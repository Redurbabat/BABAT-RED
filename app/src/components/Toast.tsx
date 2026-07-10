interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;
  return (
    <div
      role="status"
      style={{
        position: "fixed",
        // 500er #471: Safe-Area unten — Toast nie hinter dem iPhone-Home-Indicator
        bottom: "calc(20px + env(safe-area-inset-bottom, 0px))",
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
