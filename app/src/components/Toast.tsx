interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;
  return (
    <div
      style={{
        position: "fixed",
        bottom: 20,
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
