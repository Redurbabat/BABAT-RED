import { useEffect, useState } from "react";

type RedBootProps = {
  enabled: boolean;
  name?: string;
  teaser?: string;
};

function wasBooted(): boolean {
  try {
    return sessionStorage.getItem("redOs.booted") === "1";
  } catch {
    return false;
  }
}

export function RedBoot({ enabled, name, teaser }: RedBootProps) {
  const [visible, setVisible] = useState(() => enabled && !wasBooted());

  useEffect(() => {
    if (!visible) return;
    try { sessionStorage.setItem("redOs.booted", "1"); } catch { /* optional session state */ }
    const timer = window.setTimeout(() => setVisible(false), 1900);
    return () => window.clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  const hour = new Date().getHours();
  const greeting = hour < 5 ? "Gute Nacht" : hour < 11 ? "Guten Morgen" : hour < 18 ? "Hallo" : "Guten Abend";
  const personalGreeting = name && name !== "Ich" ? `${greeting}, ${name}!` : `${greeting}!`;

  return (
    <div
      className="red-boot"
      onClick={() => setVisible(false)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") setVisible(false);
      }}
      role="button"
      tabIndex={0}
      aria-label="Startanimation überspringen"
    >
      <span className="red-boot-kicker">PERSONAL INTELLIGENCE SYSTEM</span>
      <div className="red-boot-kern">
        <span className="red-boot-ring" aria-hidden="true" />
        <span className="red-boot-logo">RED</span>
      </div>
      <strong>RED OS</strong>
      <small data-e2e="boot-gruss">
        {personalGreeting}<br />
        {teaser || "Dein persönliches Betriebssystem startet ..."}
      </small>
      <span className="red-boot-progress" aria-hidden="true"><i /></span>
      <span className="red-boot-meta">LOCAL-FIRST / CORE 01</span>
    </div>
  );
}
