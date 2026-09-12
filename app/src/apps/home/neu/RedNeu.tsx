import { useState } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";

/* ============================================================
 * 🆕 RED Neu — „Was ist neu": Changelog der zuletzt gebauten Bereiche,
 * mit Sprung. Rein statisch (kein Speicher). Additiv.
 * ============================================================ */

const AKZENT = "#e0404d";

interface Neu { icon: string; titel: string; text: string; tab: TabId }
interface Block { titel: string; eintraege: Neu[] }

const CHANGELOG: Block[] = [
  {
    titel: "🎮 Neu: ein echtes Spiel",
    eintraege: [
      { icon: "🎮", titel: "RED Arena", text: "Echtzeit-Roguelike — der Kampf läuft mit deinen Lernkarten.", tab: "arena" },
    ],
  },
  {
    titel: "📚 Lernen & Sprache",
    eintraege: [
      { icon: "🔬", titel: "RED Lernlabor", text: "Aktivitäts-Heatmap, Schwächen-Radar, Leitner-Box.", tab: "lernlabor" },
      { icon: "🛠", titel: "RED Kartenwerkstatt", text: "Bulk-Import, Lückentext-Karten, Prüfungs-Trainer.", tab: "werkstatt" },
      { icon: "🎧", titel: "RED Sprachlabor", text: "Hörquiz und Satz-Trainer über deine LEXIS-Wörter.", tab: "sprachlabor" },
    ],
  },
  {
    titel: "💰 Finanzen & Alltag",
    eintraege: [
      { icon: "💰", titel: "RED Budget", text: "Umschlag-Budgets, Abo-Tracker, Bilanz-Verlauf.", tab: "budget" },
      { icon: "✅", titel: "RED Fokus", text: "Alle offenen Aufgaben aus allen Bereichen an einem Ort.", tab: "fokus" },
      { icon: "🌿", titel: "RED Wohl", text: "Privates Stimmungs- & Energie-Tagebuch.", tab: "wohl" },
      { icon: "🧺", titel: "RED Alltag-Helfer", text: "Rezept → Einkaufsliste und Geburtstage.", tab: "alltaghelfer" },
    ],
  },
  {
    titel: "🔎 System & Überblick",
    eintraege: [
      { icon: "🔎", titel: "RED Suche", text: "Volltext über alles + gespeicherte Suchen.", tab: "suche" },
      { icon: "🎁", titel: "RED Wrapped", text: "Dein RED-Rückblick in Zahlen.", tab: "wrapped" },
      { icon: "🏅", titel: "RED Erfolge", text: "Badges, Level und LifeScore.", tab: "erfolge" },
      { icon: "🔔", titel: "RED Erinnerungen", text: "Lokale Benachrichtigungen (opt-in).", tab: "pings" },
    ],
  },
];

export function RedNeu({ onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [tipp] = useState("Tipp: Drücke „?" + String.fromCharCode(0x201C) + " für Tastatur-Kürzel.");
  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🆕 Was ist neu</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Die zuletzt gebauten Bereiche — direkt reinspringen. {tipp}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {CHANGELOG.map((b) => (
            <div key={b.titel} className="wow-card" style={{ padding: 16 }}>
              <div style={{ fontWeight: 700, marginBottom: 10 }}>{b.titel}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {b.eintraege.map((e) => (
                  <button key={e.tab} onClick={() => onNavigate(e.tab)}
                    style={{ display: "flex", alignItems: "center", gap: 12, textAlign: "left", padding: "10px 12px", borderRadius: 12, border: "1px solid var(--panel-2)", background: "transparent", cursor: "pointer" }}>
                    <span style={{ fontSize: 20 }}>{e.icon}</span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ display: "block", fontWeight: 600, fontSize: 14 }}>{e.titel}</span>
                      <span style={{ display: "block", fontSize: 12, opacity: 0.65 }}>{e.text}</span>
                    </span>
                    <span style={{ opacity: 0.5 }}>→</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
