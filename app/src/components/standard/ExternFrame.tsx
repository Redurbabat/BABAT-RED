import { useEffect, useRef, useState } from "react";

/* ============================================================
 * 🧩 ExternFrame — EIN Rahmen für eingebettete Voll-Apps.
 *
 * Die Kimi-Sub-Apps (Radio · Papers · Code Studio · Open Sea · Satelliten ·
 * Literatur-Karte · Gargantua 3D) sind eigenständige, vorgebaute Web-Apps.
 * Ihre Builds liegen als statische Assets unter app/public/extern/<slug>/
 * (→ /react/extern/<slug>/) und laufen isoliert im iframe — kein
 * Dependency-Bleed in den Haupt-Bundle, gleiche Origin (eigener
 * localStorage-Namespace bleibt lokal). Quellen: tools/extern-apps/.
 * ============================================================ */

export interface ExternFrameProps {
  slug: string;
  titel: string;
  beschreibung: string;
  /** Ehrlicher Hinweis, wenn die App externe Dienste braucht (offline eingeschränkt). */
  hinweis?: string;
  /** GPU-/ressourcenintensive Apps starten erst per Klick (schont schwache Geräte). */
  klickStart?: boolean;
  /** App braucht Internet (z. B. Radio-Streams) → Offline-Banner statt stillem Leerlauf. */
  brauchtNetz?: boolean;
}

export function ExternFrame({ slug, titel, beschreibung, hinweis, klickStart, brauchtNetz }: ExternFrameProps) {
  const [geladen, setGeladen] = useState(false);
  const [gestartet, setGestartet] = useState(!klickStart);
  const [online, setOnline] = useState(() => navigator.onLine);
  const rahmen = useRef<HTMLDivElement>(null);
  const url = `${import.meta.env.BASE_URL}extern/${slug}/index.html`;

  useEffect(() => {
    const an = () => setOnline(true);
    const aus = () => setOnline(false);
    window.addEventListener("online", an);
    window.addEventListener("offline", aus);
    return () => { window.removeEventListener("online", an); window.removeEventListener("offline", aus); };
  }, []);

  const vollbild = () => {
    const el = rahmen.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, minHeight: 0 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
        <p style={{ margin: 0, fontSize: 12.5, opacity: 0.75, flex: 1, minWidth: 200 }}>
          {beschreibung}
          {hinweis ? <> · {hinweis}</> : null}
        </p>
        {typeof document !== "undefined" && document.fullscreenEnabled && (
          <button
            className="wow-btn"
            style={{ fontSize: 12, padding: "3px 10px" }}
            onClick={vollbild}
            aria-label={`${titel} im Vollbild anzeigen`}
            title="Vollbild (Esc beendet)"
          >
            ⛶ Vollbild
          </button>
        )}
        <a
          className="wow-btn"
          style={{ minHeight: 36, fontSize: 12, padding: "5px 10px", textDecoration: "none" }}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
        >
          ↗ Im eigenen Tab öffnen
        </a>
      </div>
      {brauchtNetz && !online && (
        <p role="status" style={{ margin: 0, fontSize: 12.5, padding: "6px 10px", borderRadius: 10, background: "rgba(221,127,110,0.12)", outline: "1px solid rgba(221,127,110,0.4)" }}>
          📵 Gerade offline — {titel} braucht eine Internetverbindung und meldet sich zurück, sobald sie wieder da ist.
        </p>
      )}
      <div
        ref={rahmen}
        className="wow-card"
        style={{ padding: 0, overflow: "hidden", borderRadius: 14, position: "relative", height: "min(78vh, 900px)", minHeight: 420 }}
      >
        {!gestartet ? (
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
            <button className="wow-btn primary" onClick={() => setGestartet(true)}>
              ▶ {titel} starten
            </button>
          </div>
        ) : (
          <>
            {!geladen && (
              <div role="status" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: 13, opacity: 0.7 }}>
                {titel} lädt …
              </div>
            )}
            <iframe
              src={url}
              title={titel}
              loading="lazy"
              onLoad={() => setGeladen(true)}
              style={{ width: "100%", height: "100%", border: 0, display: "block", background: "#0a0b0d" }}
            />
          </>
        )}
      </div>
    </div>
  );
}
