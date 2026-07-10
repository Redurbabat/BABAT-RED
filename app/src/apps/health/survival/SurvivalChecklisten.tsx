import { useState } from "react";

/* ============================================================
 * ✅ Survival-Checklisten (500er #288): abhakbare Vorsorge-Listen
 * (Notgepäck, Hausapotheke, Auto-Winter). Haken leben in localStorage
 * (Geräte-Einstellung, keine Lebens-Daten) — Muster Favoriten.
 * ============================================================ */

const KEY = "redOs.survivalChecks";

const LISTEN: { titel: string; punkte: string[] }[] = [
  {
    titel: "🎒 Notgepäck (BABS-Empfehlung)",
    punkte: [
      "Wasser (9 l pro Person)",
      "Haltbare Lebensmittel für 3–7 Tage",
      "Taschenlampe + Ersatzbatterien",
      "Batterieradio",
      "Powerbank (geladen)",
      "Erste-Hilfe-Set",
      "Wichtige Dokumente (Kopien)",
      "Bargeld in kleinen Noten",
      "Hygieneartikel",
      "Sackmesser + Zündhölzer",
    ],
  },
  {
    titel: "💊 Hausapotheke",
    punkte: [
      "Schmerz-/Fiebermittel",
      "Wunddesinfektion",
      "Verbandsmaterial + Pflaster",
      "Fieberthermometer",
      "Zeckenzange/Pinzette",
      "Persönliche Medikamente (Vorrat prüfen)",
      "Elektrolyt-Lösung",
      "Kühlkompresse",
    ],
  },
  {
    titel: "🚗 Auto-Winter (Baustellen-Pendler)",
    punkte: [
      "Eiskratzer + Schneebesen",
      "Decke",
      "Abschleppseil",
      "Starthilfekabel",
      "Warnweste je Insasse",
      "Handschuhe",
      "Scheibenfrostschutz nachgefüllt",
    ],
  },
];

function lade(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

export function SurvivalChecklisten() {
  const [checks, setChecks] = useState<Record<string, boolean>>(lade);

  function toggle(id: string) {
    const neu = { ...checks, [id]: !checks[id] };
    if (!neu[id]) delete neu[id];
    setChecks(neu);
    try { localStorage.setItem(KEY, JSON.stringify(neu)); } catch { /* voll → nur Anzeige */ }
  }

  return (
    <div style={{ position: "relative", maxWidth: 820, margin: "12px auto 24px", padding: "0 2px" }}>
      <div className="wow-card" style={{ padding: 16 }}>
        <strong>✅ Vorsorge-Checklisten</strong>
        <div style={{ fontSize: 12, opacity: 0.65, margin: "2px 0 10px" }}>
          Abhaken, was schon bereitliegt — die Haken bleiben auf diesem Gerät gespeichert.
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }}>
          {LISTEN.map((liste) => {
            const erledigt = liste.punkte.filter((p) => checks[`${liste.titel}|${p}`]).length;
            return (
              <div key={liste.titel} style={{ background: "var(--panel-2)", borderRadius: 12, padding: 12 }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>
                  {liste.titel} <span style={{ opacity: 0.6, fontWeight: 400 }}>({erledigt}/{liste.punkte.length})</span>
                </div>
                {liste.punkte.map((p) => {
                  const id = `${liste.titel}|${p}`;
                  return (
                    <label key={p} style={{ display: "flex", gap: 6, alignItems: "flex-start", fontSize: 12.5, padding: "2px 0", cursor: "pointer", opacity: checks[id] ? 0.6 : 1 }}>
                      <input type="checkbox" checked={!!checks[id]} onChange={() => toggle(id)} />
                      <span style={{ textDecoration: checks[id] ? "line-through" : "none" }}>{p}</span>
                    </label>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
