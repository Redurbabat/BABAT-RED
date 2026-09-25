import { BottomSheet } from "../../shared/ui/BottomSheet";
import "./RedShortcutsOverlay.css";

/* ============================================================
 * ⌨ RED Shortcuts-Overlay (50-Funktionen Welle 7) — zeigt alle
 * Tastatur-Kürzel auf einen Blick. Öffnet mit „?", schließt mit Esc
 * oder Klick. Rein informativ (read-only), keine Datenänderung.
 * ============================================================ */

const GRUPPEN: { titel: string; kuerzel: [string, string][] }[] = [
  {
    titel: "Navigation",
    kuerzel: [
      ["g d", "Zum Dashboard"],
      ["g l", "Zu Lexis (Sprachen)"],
      ["g f", "Zu Finanzen"],
      ["g h", "Zu Health"],
      ["g k", "Zum Kalender"],
      ["g b", "Zu Brain (Wissen)"],
      ["g s", "Zu Einstellungen"],
      ["n", "Zu Brain / Notizen"],
      ["w", "Zu Health / Gesundheit"],
    ],
  },
  {
    titel: "Aktionen & Fenster",
    kuerzel: [
      ["Strg / ⌘ K", "Befehlspalette & Suche"],
      ["g a", "App wechseln (jeder Bereich als App)"],
      ["?", "Diese Kürzel-Übersicht"],
      ["Alt ←", "Zurück (Verlauf)"],
      ["Alt →", "Vorwärts (Verlauf)"],
      ["Esc", "Overlay / Menü schließen"],
    ],
  },
];

const WEITERE_ZIELE: [string, string][] = [
  ["g o", "Fokus (Aufgaben)"],
  ["g r", "Recall"],
  ["g w", "Wohl"],
  ["g x", "Wrapped"],
  ["g e", "Einstellungen"],
];

export function RedShortcutsOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <BottomSheet open={open} title="Tastatur-Kürzel" description="Schneller navigieren, ohne die Hände von der Tastatur zu nehmen." onClose={onClose} className="red-shortcuts-sheet">
      <div className="red-shortcuts-groups">
        {GRUPPEN.map((group) => <section key={group.titel} aria-label={group.titel}>
          <h3>{group.titel}</h3>
          <dl>{group.kuerzel.map(([keys, description]) => <div key={keys}>
            <dt>{description}</dt><dd><kbd>{keys}</kbd></dd>
          </div>)}</dl>
        </section>)}
        <details className="red-shortcuts-more">
          <summary>Weitere Ziele <span>Fokus, Rückblick und Einstellungen</span></summary>
          <dl>{WEITERE_ZIELE.map(([keys, description]) => <div key={keys}>
            <dt>{description}</dt><dd><kbd>{keys}</kbd></dd>
          </div>)}</dl>
        </details>
        <p>Einzelne Buchstaben und „g“-Folgen wirken außerhalb von Eingabefeldern. Strg / ⌘ K öffnet die Suche auch beim Schreiben.</p>
      </div>
    </BottomSheet>
  );
}
