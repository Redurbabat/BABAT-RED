import { useEffect, useState } from "react";

/* ⏻ RED Boot — kurze Einschalt-Sequenz beim ersten Laden (1×  pro Browser-Session).
 * Reines Overlay, blockiert nichts: die App lädt darunter normal weiter.
 * Bei prefers-reduced-motion wird komplett übersprungen. */

const KEY = "redBootGezeigt";

function sollZeigen(): boolean {
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (sessionStorage.getItem(KEY)) return false;
    sessionStorage.setItem(KEY, "1");
    return true;
  } catch {
    return false;
  }
}

export function RedBoot() {
  const [phase, setPhase] = useState<"an" | "aus" | "weg">(() => (sollZeigen() ? "an" : "weg"));

  useEffect(() => {
    if (phase === "an") {
      const t = setTimeout(() => setPhase("aus"), 1100); // Logo zeigen
      return () => clearTimeout(t);
    }
    if (phase === "aus") {
      const t = setTimeout(() => setPhase("weg"), 600);  // nach Fade entfernen
      return () => clearTimeout(t);
    }
  }, [phase]);

  if (phase === "weg") return null;

  return (
    <div className={`red-boot ${phase === "aus" ? "red-boot-aus" : ""}`} aria-hidden="true">
      <div className="red-boot-kern">
        <span className="red-boot-ring" />
        <strong>BABAT&nbsp;RED</strong>
        <small>PERSONAL OS</small>
      </div>
    </div>
  );
}
