import {
  DatabaseBackup,
  LockKeyhole,
  Search,
  PencilLine,
  Settings,
  Star,
  Stethoscope,
  Trash2,
  Workflow,
  ChevronDown,
} from "lucide-react";
import { useId, useMemo, useState } from "react";
import type { TabId } from "../redOsSpaces";
import type { DomainId } from "../../kernel/registry/domainRegistry";
import { BottomSheet } from "../../shared/ui/BottomSheet";
import { RedDomainIcon } from "../../components/red-os/RedDomainIcon";
import { RedModuleIcon } from "../../components/red-os/RedModuleIcon";
import { DOMAINS } from "../../registry/navigationRegistry";
import { leseFavoriten } from "../../settings/favoriten";
import { moduleVisibleInNavigation } from "../../apps/settings/module/services/ModulFlagService";
import { QUIET_AREAS } from "./quietAreas";
import { openQuickCapture } from "./shellSlots";
import "./red-app-bibliothek.css";

/* ============================================================
 * 📚 „Mehr" ist keine Restekiste
 *
 * Der Master-Auftrag ist hier eindeutig: „Mehr" soll eine saubere
 * App-Bibliothek mit Kategorien, Suche und Favoriten sein.
 *
 * Kategorien = dieselben fünf Wege wie in der Navigation. Wer in
 * der Bibliothek sucht, sucht in ALLEN 263 Modulen — nicht nur in
 * den zwölf Bereichen. Damit bleibt jede Funktion erreichbar,
 * obwohl die permanente Navigation nur noch fünf Zeilen zeigt.
 * ============================================================ */

interface RedAppBibliothekProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (tab: TabId, domainId?: DomainId) => void;
  onSearch: () => void;
}

const SYSTEM_AKTIONEN = [
  { id: "search", label: "Suche", icon: Search, action: "search" },
  { id: "automation", label: "Automationen", icon: Workflow, tab: "aiauto", domainId: "ai" },
  { id: "backup", label: "Backup & Sync", icon: DatabaseBackup, tab: "schutz", domainId: "system" },
  { id: "trash", label: "Papierkorb", icon: Trash2, tab: "papierkorb", domainId: "system" },
  { id: "privacy", label: "Datenschutz", icon: LockKeyhole, tab: "schutz", domainId: "system" },
  { id: "settings", label: "Einstellungen", icon: Settings, tab: "settings", domainId: "system" },
  { id: "diagnostics", label: "Diagnose", icon: Stethoscope, tab: "diagnose", domainId: "system" },
] as const;

/** Jedes Modul einmal, mit seinem gewachsenen Bereich und seinem Weg. */
interface Eintrag {
  tab: TabId;
  label: string;
  legacyDomainId: string;
  domainLabel: string;
}

function alleModule(): Eintrag[] {
  const liste: Eintrag[] = [];
  for (const domain of DOMAINS) {
    for (const modul of domain.module) {
      liste.push({ tab: modul.tab, label: modul.label, legacyDomainId: domain.id, domainLabel: domain.label });
    }
  }
  return liste;
}

export function RedAppBibliothek({ open, onClose, onNavigate, onSearch }: RedAppBibliothekProps) {
  const categoryGroup = useId();
  const [suche, setSuche] = useState("");
  const [limit, setLimit] = useState(20);
  const module = useMemo(() => alleModule(), []);
  const favoriten = useMemo(() => {
    if (!open) return [];
    const meta = new Map(module.map((eintrag) => [eintrag.tab, eintrag]));
    return leseFavoriten()
      .filter((tab) => moduleVisibleInNavigation(tab))
      .map((tab) => meta.get(tab))
      .filter((eintrag): eintrag is Eintrag => !!eintrag);
  }, [module, open]);

  const treffer = useMemo(() => {
    const begriff = suche.trim().toLowerCase();
    if (!begriff) return null;
    return module
      .filter((eintrag) => (
        eintrag.label.toLowerCase().includes(begriff) || eintrag.domainLabel.toLowerCase().includes(begriff)
      ));
  }, [module, suche]);

  const gehe = (tab: TabId, domainId?: DomainId) => {
    onNavigate(tab, domainId);
    setSuche("");
    onClose();
  };

  const erfassen = () => {
    onClose();
    // The library has its own focus trap. Once it is unmounted, focus the
    // persistent dock before opening the existing Capture sheet. On closing
    // Capture, keyboard and VoiceOver users return to a real navigation tab.
    requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>(
        '.redion-mobile-dock .ui-touch-tabbar-tab[aria-current="page"]',
      )?.focus();
      openQuickCapture();
    });
  };

  return (
    <BottomSheet
      open={open}
      title="Mehr"
      description="Wähle einen Bereich oder suche direkt nach einer Funktion."
      onClose={onClose}
      className="red-more-sheet red-bibliothek"
    >
      <label className="red-bib-suche">
        <Search size={15} aria-hidden="true" />
        <input
          type="search"
          value={suche}
          autoComplete="off"
          placeholder={`In allen ${module.length} Funktionen suchen …`}
          aria-label="In allen Funktionen suchen"
          onChange={(event) => { setSuche(event.target.value); setLimit(20); }}
        />
      </label>

      {treffer === null && (
        <nav className="red-bib-quick-paths" aria-label="Schnellzugriff auf BABAT-RED-Bereiche">
          {QUIET_AREAS.filter((weg) => weg.entryTab !== null).map((weg) => (
            <button key={weg.id} type="button" data-bib-path={weg.id}
              onClick={() => { if (weg.entryTab) gehe(weg.entryTab); }}
              title={weg.hinweis} aria-label={`${weg.label} öffnen`}>
              <span className="red-bib-quick-icon" aria-hidden="true">
                <RedDomainIcon domainId={weg.iconDomainId} size={20} />
              </span>
              <span>{weg.label}</span>
            </button>
          ))}
          <button type="button" data-bib-path="capture"
            onClick={erfassen}
            aria-label="Schnellerfassung öffnen" title="Aufgabe, Notiz, Termin oder weitere Einträge erfassen">
            <span className="red-bib-quick-icon" aria-hidden="true"><PencilLine size={20} /></span>
            <span>Erfassen</span>
          </button>
          <button type="button" data-bib-path="search" onClick={() => { onClose(); onSearch(); }}
            aria-label="Alle Funktionen und Inhalte durchsuchen" title="Globale Suche öffnen">
            <span className="red-bib-quick-icon" aria-hidden="true"><Search size={20} /></span>
            <span>Alle suchen</span>
          </button>
        </nav>
      )}

      {treffer !== null ? (
        <section className="red-launcher-section" aria-label="Suchergebnisse">
          <h3 role="status" aria-live="polite">{treffer.length === 0 ? "Nichts gefunden" : `${treffer.length} Treffer`}</h3>
          {treffer.length === 0 ? (
            <p className="red-bib-leer">
              Kein Modul trägt diesen Namen. Die globale Suche findet zusätzlich Notizen,
              Aufgaben, Termine und Dokumente.
              <button type="button" className="red-bib-textknopf" onClick={() => { onClose(); onSearch(); }}>
                Globale Suche öffnen
              </button>
            </p>
          ) : (
            <div className="red-bib-liste">
              {treffer.slice(0, limit).map((eintrag) => (
                <button type="button" key={eintrag.tab} onClick={() => gehe(eintrag.tab)}>
                  <RedModuleIcon tab={eintrag.tab} domainId={eintrag.legacyDomainId} size={16} />
                  <strong>{eintrag.label}</strong>
                  <small>{eintrag.domainLabel}</small>
                </button>
              ))}
            </div>
          )}
          {treffer.length > limit && <button type="button" className="red-bib-more-results" onClick={() => setLimit((value) => value + 20)}>Weitere Treffer anzeigen ({treffer.length - limit})</button>}
        </section>
      ) : (
        <>
          {favoriten.length > 0 && (
            <details className="red-bib-category" name={categoryGroup}>
              <summary><Star size={18} aria-hidden="true" /><span><strong>Favoriten</strong><small>{favoriten.length} gespeicherte Ziele</small></span><ChevronDown size={16} aria-hidden="true" /></summary>
              <div className="red-bib-liste">
                {favoriten.map((eintrag) => (
                  <button type="button" key={eintrag.tab} onClick={() => gehe(eintrag.tab)}>
                    <RedModuleIcon tab={eintrag.tab} domainId={eintrag.legacyDomainId} size={16} />
                    <strong>{eintrag.label}</strong>
                    <small>{eintrag.domainLabel}</small>
                  </button>
                ))}
              </div>
            </details>
          )}

          {QUIET_AREAS.map((weg) => (
            <details className="red-bib-category" key={weg.id} name={categoryGroup}>
              <summary><RedDomainIcon domainId={weg.iconDomainId} size={20} /><span><strong>{weg.id === "mehr" ? "Weitere Apps" : weg.label}</strong><small>{weg.hinweis}</small></span><ChevronDown size={16} aria-hidden="true" /></summary>
              <div className="red-launcher-grid">
                {weg.legacyDomainIds.map((legacyId) => {
                  const domain = DOMAINS.find((item) => item.id === legacyId);
                  if (!domain) return null;
                  return (
                    <button
                      type="button"
                      key={legacyId}
                      className="red-launcher-app"
                      /* Der Name der Schaltfläche ist der App-Name. Die Zahl daneben
                       * ist ein Hinweis fürs Auge, kein Teil des Ziels. */
                      aria-label={domain.label}
                      onClick={() => gehe(domain.module[0]?.tab ?? (legacyId as TabId))}
                    >
                      <span><RedDomainIcon domainId={legacyId} size={22} /></span>
                      <strong>{domain.label}</strong>
                      <small aria-hidden="true">{domain.module.length} Funktionen</small>
                    </button>
                  );
                })}
              </div>
            </details>
          ))}

          <details className="red-bib-category" name={categoryGroup}>
            <summary><Settings size={20} aria-hidden="true" /><span><strong>System & Verwaltung</strong><small>Einstellungen, Datenschutz, Backup und Diagnose</small></span><ChevronDown size={16} aria-hidden="true" /></summary>
            <div className="red-launcher-system-grid">
              {SYSTEM_AKTIONEN.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => {
                      if ("action" in item && item.action === "search") { onClose(); onSearch(); return; }
                      if ("tab" in item) gehe(item.tab as TabId, item.domainId as DomainId);
                    }}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </details>
        </>
      )}
    </BottomSheet>
  );
}
