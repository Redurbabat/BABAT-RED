import type { TagesFortschritt } from "../services/TodayProgressService";

/**
 * Zeigt den Fortschritt des heutigen Tages ("3 von 5 Terminen heute bereits vorbei").
 * Rein präsentational: bekommt fertig berechnete Daten als Prop, ruft selbst nie
 * new Date()/Date.now() auf — der Aufrufer (eine React-Komponente) liefert die Uhrzeit.
 */
export function TodayProgressWidget({ fortschritt }: { fortschritt: TagesFortschritt }) {
  if (fortschritt.gesamt === 0) return null;

  const prozent = Math.round((fortschritt.vorbei / fortschritt.gesamt) * 100);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
        padding: "10px 14px",
        borderRadius: 12,
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <div style={{ fontSize: 13, opacity: 0.85 }}>
        📍 {fortschritt.vorbei} von {fortschritt.gesamt} Terminen heute bereits vorbei
      </div>
      <div
        style={{
          width: "100%",
          height: 6,
          borderRadius: 999,
          background: "rgba(255,255,255,0.1)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${prozent}%`,
            height: "100%",
            borderRadius: 999,
            background: "linear-gradient(90deg, #6ee7b7, #3b82f6)",
            transition: "width 0.3s ease",
          }}
        />
      </div>
    </div>
  );
}
