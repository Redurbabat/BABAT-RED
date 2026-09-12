import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { ModulKopf } from "../../../components/standard/ModulStandard";
import { SammlungAnsicht } from "./SammlungAnsicht";
import { COLLECTIONS } from "./services/collections";

/* ============================================================
 * 🗃 RED Datenbank — EIN Notion-artiger Arbeitsplatz über alle Alltag-
 * Sammlungen (Inventar, Ziele, Content, Business, Kontakte, Bücher, Reisen).
 * Slicebare Datenbank über die BESTEHENDEN Daten — kein neuer Speicher.
 * Jede Sammlung: Tabelle/Board/Galerie/Kalender, Eigenschaften, Filter,
 * Sortierung, Gruppierung, CSV, Schnell-Edit. Volle Bearbeitung im Modul.
 * ============================================================ */

const AKTIV_KEY = "redOs.datenbank.aktiv";

export function RedDatenbank({ showToast, onNavigate }: {
  showToast: (m: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const [aktivId, setAktivId] = useState<string>(() => {
    try {
      const v = localStorage.getItem(AKTIV_KEY);
      if (v && COLLECTIONS.some((c) => c.id === v)) return v;
    } catch { /* ignorieren */ }
    return COLLECTIONS[0].id;
  });

  const waehle = (id: string) => {
    setAktivId(id);
    try { localStorage.setItem(AKTIV_KEY, id); } catch { /* ignorieren */ }
  };

  const sammlung = COLLECTIONS.find((c) => c.id === aktivId) ?? COLLECTIONS[0];
  const anzahlen = useMemo(
    () => Object.fromEntries(COLLECTIONS.map((c) => [c.id, c.rows(db).length])),
    [db],
  );

  return (
    <div style={{ maxWidth: "var(--red-b-weit)", margin: "0 auto", padding: "4px 2px 28px" }}>
      <ModulKopf titel="🗃 RED Datenbank"
        untertitel="Deine Alltag-Daten als Notion-artige Datenbanken — Tabelle, Board, Galerie, Kalender."
        hilfe="Wähle eine Sammlung, dann eine Ansicht. Filtere, sortiere, gruppiere und exportiere. Klick auf einen Eintrag öffnet den Schnell-Editor; die volle Bearbeitung (z. B. Angebote, Packlisten) liegt im jeweiligen Modul. Es wird nichts kopiert — du bearbeitest dieselben Daten wie in den Modulen." />

      {/* Sammlungs-Auswahl */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }} role="tablist" aria-label="Sammlung wählen">
        {COLLECTIONS.map((c) => (
          <button key={c.id} type="button" role="tab" aria-selected={c.id === aktivId}
            className={`wow-chip${c.id === aktivId ? " active" : ""}`} onClick={() => waehle(c.id)}
            data-e2e={`db-sammlung-${c.id}`}>
            {c.icon} {c.label}
            <span style={{ marginLeft: 6, opacity: 0.6, fontSize: 11 }}>{anzahlen[c.id] ?? 0}</span>
          </button>
        ))}
      </div>

      <SammlungAnsicht
        key={sammlung.id}
        sammlung={sammlung}
        showToast={showToast}
        onModul={sammlung.modulTab ? () => onNavigate(sammlung.modulTab!) : undefined}
      />
    </div>
  );
}
