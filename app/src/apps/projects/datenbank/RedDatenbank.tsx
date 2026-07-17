import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { ModulKopf } from "../../../components/standard/ModulStandard";
import { DbAnsicht } from "./components/DbAnsicht";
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
  const [db, update] = useDB();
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
  // .slice() erzwingt eine NEUE Array-Referenz bei jeder db-Änderung: der Store
  // mutiert verschachtelte Arrays in-place (RED-500-Lehre) — ohne neue Referenz
  // würde das Filter-/Sortier-Memo in DbAnsicht nach Anlegen/Edit nicht neu rechnen.
  const rows = useMemo(() => sammlung.rows(db).slice(), [db, sammlung]);
  const anzahlen = useMemo(
    () => Object.fromEntries(COLLECTIONS.map((c) => [c.id, c.rows(db).length])),
    [db],
  );

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "4px 2px 28px" }}>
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

      <DbAnsicht
        key={sammlung.id}
        sammlungId={sammlung.id}
        rows={rows}
        spalten={sammlung.spalten}
        idOf={(row) => String(row[sammlung.idKey])}
        titelKey={sammlung.titelKey}
        statusKey={sammlung.statusKey}
        datumKey={sammlung.datumKey}
        csvName={`red-${sammlung.id}.csv`}
        leerHinweis={sammlung.hinweis}
        onNeu={sammlung.neu ? (t) => { update(sammlung.neu!(t)); showToast(`${sammlung.label}: angelegt`); } : undefined}
        onPatch={sammlung.patch ? (id, patch) => update(sammlung.patch!(id, patch)) : undefined}
        onLoeschen={sammlung.loeschen ? (id) => { update(sammlung.loeschen!(id)); showToast("Gelöscht"); } : undefined}
        onModul={sammlung.modulTab ? () => onNavigate(sammlung.modulTab!) : undefined}
        modulLabel={`${sammlung.label} im Modul`}
      />
    </div>
  );
}
