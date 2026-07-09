import { useEffect, useState } from "react";
import { berechneCountdown } from "../services/CountdownService";

interface EventCountdownWidgetProps {
  eventName: string;
  zielDatum: string;
  zielZeit?: string;
}

/**
 * Zeigt einen live aktualisierten Countdown zu einem Kalender-Ereignis
 * ("🎯 Weihnachten in 12 Tagen, 4 Stunden"). Aktualisiert sich alle 60 s.
 */
export function EventCountdownWidget({
  eventName,
  zielDatum,
  zielZeit,
}: EventCountdownWidgetProps) {
  const [jetzt, setJetzt] = useState(() => new Date());

  useEffect(() => {
    const intervall = setInterval(() => {
      setJetzt(new Date());
    }, 60000);
    return () => clearInterval(intervall);
  }, []);

  const countdown = berechneCountdown(zielDatum, zielZeit, jetzt);
  const { tage, stunden, minuten, istVergangen } = countdown;

  const teile: string[] = [];
  if (tage > 0) teile.push(`${tage} ${tage === 1 ? "Tag" : "Tage"}`);
  if (stunden > 0) teile.push(`${stunden} ${stunden === 1 ? "Stunde" : "Stunden"}`);
  if (tage === 0 && minuten > 0) teile.push(`${minuten} ${minuten === 1 ? "Minute" : "Minuten"}`);
  const zeitText = teile.length > 0 ? teile.join(", ") : "weniger als 1 Minute";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
        padding: "0.75rem 1rem",
        borderRadius: "0.75rem",
        background: "var(--red-bg-subtle, #1a1a2e)",
        border: "1px solid var(--red-border, #2a2a3e)",
        color: "var(--red-text, #e6e6f0)",
        fontSize: "0.95rem",
        lineHeight: 1.4,
      }}
    >
      <span aria-hidden="true">🎯</span>
      <span>
        <strong>{eventName}</strong>{" "}
        {istVergangen ? (
          <>ist vor {zeitText} vergangen</>
        ) : (
          <>in {zeitText}</>
        )}
      </span>
    </div>
  );
}
