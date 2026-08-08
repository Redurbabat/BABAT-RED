import { useSyncExternalStore } from "react";
import { beobachteSpeicherFehler, leseSpeicherFehler } from "../database/store";

/* ============================================================
 * 🛑 Speicher-Warnung (Master-Audit Nr. 29).
 *
 * Wenn ein Speichervorgang scheitert, steht die Änderung nur im
 * Arbeitsspeicher — beim nächsten Neuladen ist sie weg. Bisher erfuhr das
 * niemand: Der Fehler landete ausschliesslich auf der Konsole.
 *
 * Bewusst KEIN Toast: Ein Hinweis, der nach drei Sekunden verschwindet, ist
 * für drohenden Datenverlust die falsche Form. Diese Warnung bleibt stehen,
 * bis wieder erfolgreich gespeichert wurde, und nennt den nächsten Schritt.
 * ============================================================ */
export function SpeicherWarnung() {
  const fehler = useSyncExternalStore(beobachteSpeicherFehler, leseSpeicherFehler);
  if (!fehler) return null;

  return (
    <div
      role="alert"
      data-e2e="speicher-warnung"
      style={{
        position: "fixed",
        left: "50%",
        transform: "translateX(-50%)",
        bottom: "calc(16px + env(safe-area-inset-bottom, 0px))",
        zIndex: 1200,
        maxWidth: "min(94vw, 560px)",
        padding: "12px 16px",
        borderRadius: 12,
        background: "#4a1d1d",
        color: "#ffe4e4",
        border: "1px solid rgba(255,140,140,0.5)",
        boxShadow: "0 8px 28px rgba(0,0,0,0.5)",
        fontSize: 13,
        lineHeight: 1.5,
      }}
    >
      <strong style={{ display: "block", fontSize: 14, marginBottom: 4 }}>
        ⛔ Nicht gespeichert — der Speicher ist voll
      </strong>
      <p style={{ margin: "0 0 8px" }}>
        Deine letzte Änderung steht nur im Arbeitsspeicher und geht beim Neuladen
        verloren. Der Browser-Speicher fasst rund 5 MB und ist erreicht.
      </p>
      <p style={{ margin: 0, opacity: 0.85 }}>
        Nächster Schritt: In <strong>Einstellungen → Daten &amp; Schutz</strong> eine
        Sicherung herunterladen, danach nicht mehr benötigte Dokumente oder alte
        Einträge entfernen. Schliesse diesen Tab vorher nicht.
      </p>
    </div>
  );
}
