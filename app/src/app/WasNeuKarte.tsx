import { useEffect, useState } from "react";

/* 🆕 „Was ist neu?" (500er #500): zeigt nach einem Update den jüngsten
 * CHANGELOG-Abschnitt EINMAL als Karte auf dem Dashboard. Gelesen wird
 * /CHANGELOG.md (liegt im Repo-Root und wird vom Hosting mit ausgeliefert);
 * „Gesehen" merkt sich den Abschnittstitel in localStorage. Offline oder
 * ohne Datei → Karte erscheint einfach nicht. */

const GESEHEN_KEY = "redOs.wasNeuGesehen";

export function WasNeuKarte() {
  const [neu, setNeu] = useState<{ titel: string; punkte: string[] } | null>(null);

  useEffect(() => {
    let weg = false;
    fetch("/CHANGELOG.md")
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((text) => {
        if (weg) return;
        const m = text.match(/^## (.+)$/m);
        if (!m) return;
        const titel = m[1].trim();
        if (localStorage.getItem(GESEHEN_KEY) === titel) return;
        const abschnitt = text.slice((m.index ?? 0) + m[0].length).split(/^## /m)[0];
        const punkte = (abschnitt.match(/^- .+$/gm) ?? [])
          .slice(0, 3)
          .map((z) => z.replace(/^- /, "").replace(/\*\*/g, "").trim());
        setNeu({ titel, punkte });
      })
      .catch(() => { /* offline/kein CHANGELOG — still bleiben */ });
    return () => { weg = true; };
  }, []);

  if (!neu) return null;

  return (
    <div className="wow-card wow-scene" style={{ padding: 14, marginBottom: 14, borderLeft: "3px solid var(--accent-c, #5e6ad2)" }} data-e2e="was-neu">
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
        <strong>🆕 Was ist neu</strong>
        <span style={{ fontSize: 11.5, opacity: 0.6, flex: 1, minWidth: 120 }}>{neu.titel}</span>
        <button className="wow-chip" style={{ cursor: "pointer", fontSize: 11.5 }} data-e2e="was-neu-ok"
          onClick={() => { try { localStorage.setItem(GESEHEN_KEY, neu.titel); } catch { /* egal */ } setNeu(null); }}>
          ✓ Gesehen
        </button>
      </div>
      {neu.punkte.length > 0 && (
        <ul style={{ margin: "8px 0 0", paddingLeft: 18, fontSize: 12.5, lineHeight: 1.6 }}>
          {neu.punkte.map((p, i) => <li key={i}>{p}</li>)}
        </ul>
      )}
    </div>
  );
}
