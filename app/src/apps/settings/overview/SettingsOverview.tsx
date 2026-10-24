import type { CSSProperties } from "react";
import {
  ArrowUpRight,
  Orbit,
  DatabaseBackup,
  Gauge,
  LockKeyhole,
  Palette,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { TabId } from "../../../app/redOsSpaces";
import { RedDisclosure } from "../../../components/standard/RedDisclosure";
import { RedPage, RedPageSection } from "../../../components/standard/RedPage";
import { Button, List, ListRow } from "../../../touch";
import "./SettingsOverview.css";

type SettingsOverviewProps = {
  onNavigate: (tab: TabId) => void;
  profileName: string;
  profileRole?: string;
  themeMode: string;
  fontSize?: string;
  lastBackup?: string;
  accent?: string;
  onSpatial: () => void;
};

type SettingsTarget = {
  tab: TabId;
  title: string;
  detail: string;
  value?: string;
  icon: LucideIcon;
  tone?: "accent" | "good" | "neutral";
};

function SettingsRow({ target, onNavigate }: { target: SettingsTarget; onNavigate: (tab: TabId) => void }) {
  const Icon = target.icon;
  return (
    <ListRow className="red-settings-overview-row" data-tone={target.tone ?? "neutral"}
      title={target.title} subtitle={target.detail} detail={target.value}
      leading={<span className="red-settings-overview-icon"><Icon size={18} aria-hidden="true" /></span>}
      onClick={() => onNavigate(target.tab)} />
  );
}

export function SettingsOverview({
  onNavigate,
  profileName,
  profileRole,
  themeMode,
  fontSize,
  lastBackup,
  accent,
  onSpatial,
}: SettingsOverviewProps) {
  const backupAge = lastBackup ? (Date.now() - Date.parse(lastBackup)) / 86_400_000 : Infinity;
  const backupDateValid = Number.isFinite(backupAge) && backupAge >= 0;
  const backupReady = backupDateValid && backupAge < 7;
  const backupDetail = backupReady
    ? `Letzter Backup-Export: ${new Date(lastBackup!).toLocaleDateString("de-CH")}`
    : lastBackup && !backupDateValid
      ? "Zeitpunkt des Backup-Exports prüfen"
      : backupDateValid
      ? `Letzter Backup-Export vor ${Math.round(backupAge)} Tagen`
      : "Noch kein Backup-Export vermerkt";
  const directTargets: SettingsTarget[] = [
    { tab: "look", title: "Erscheinungsbild", detail: "Thema, Bewegung und Kontrast", value: themeMode, icon: Palette, tone: "accent" },
    { tab: "kontrolle", title: "Bedienung & Sprache", detail: "Eingaben und persönliche Präferenzen", value: fontSize ? `Schrift ${fontSize}` : undefined, icon: UserRound },
    { tab: "einstellungen", title: "Daten & Sicherung", detail: backupDetail, value: backupReady ? "Aktuell" : "Prüfen", icon: ShieldCheck, tone: backupReady ? "good" : "accent" },
  ];
  const moreTargets: SettingsTarget[] = [
    { tab: "schutz", title: "Schutzbereich", detail: "Tresor und verbundene lokale Dienste", icon: ShieldCheck },
    { tab: "geraete", title: "Geräte & Freigaben", detail: "Verbindungen auf diesem Gerät verwalten", icon: Settings2 },
    { tab: "module", title: "Module verwalten", detail: "Sichtbare Bereiche und Funktionen ordnen", icon: SlidersHorizontal },
    { tab: "leistung", title: "Leistung", detail: "Energie, Darstellung und Laufzeit prüfen", icon: Gauge },
    { tab: "diagnose", title: "Diagnose", detail: "Systemstatus und Fehlerprotokoll", icon: Gauge },
    { tab: "papierkorb", title: "Papierkorb", detail: "Wiederherstellbare Inhalte prüfen", icon: DatabaseBackup },
    { tab: "passwort", title: "Tresor", detail: "Sensible Informationen schützen", icon: LockKeyhole },
    { tab: "datenschutz", title: "Datenschutz", detail: "Freigaben und transparente Datenregeln", icon: ShieldCheck },
  ];
  const stateLabel = backupReady ? "Backup-Export aktuell" : lastBackup && !backupDateValid ? "Backup-Export prüfen" : backupDateValid ? "Backup-Export erneuern" : "Backup exportieren";

  return (
    <div className="red-settings-overview red-touch-scope ui-touch-root" data-ui-theme={themeMode === "hell" ? "light" : themeMode === "auto" ? "system" : "dark"} style={{ "--settings-accent": accent || "var(--red-brand)" } as CSSProperties}>
      <RedPage
        variant="overview"
        appearance="premium"
        kicker="Einstellungen"
        title="System & Präferenzen"
        lead="Darstellung, Daten und Bedienung an einem ruhigen Ort — ohne deinen Arbeitsfluss zu unterbrechen."
        actions={<Button className="red-settings-overview-primary" onClick={() => onNavigate("kontrolle")}><Settings2 size={16} aria-hidden="true" />Einstellungen öffnen</Button>}
      >
        <section className="red-settings-overview-context" aria-label="Aktueller Einstellungsstand">
          <button type="button" className="red-settings-overview-profile" aria-label={`Profil bearbeiten – ${profileName}`} onClick={() => onNavigate("einstellungen")}>
            <span aria-hidden="true">R</span>
            <div><strong>{profileName}</strong><small>{profileRole || "Personal OS"} · lokal auf diesem Gerät</small></div>
          </button>
          <button type="button" className="red-settings-overview-state" onClick={() => onNavigate("einstellungen")}>
            <DatabaseBackup size={16} aria-hidden="true" />
            <span><strong>{stateLabel}</strong><small>{backupDetail}</small></span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </section>

        <RedPageSection title="Schnell einstellen">
          <List variant="plain" className="red-settings-overview-direct" aria-label="Wichtige Einstellungen">
            {directTargets.map((target) => <SettingsRow key={target.tab} target={target} onNavigate={onNavigate} />)}
          </List>
        </RedPageSection>

        <RedPageSection title="Systemstatus" action={<button type="button" className="red-settings-overview-link" onClick={() => onNavigate("system")}>Details anzeigen <ArrowUpRight size={14} aria-hidden="true" /></button>}>
          <button type="button" className="red-settings-overview-status" onClick={() => onNavigate("system")}>
            <Gauge size={18} aria-hidden="true" />
            <span><strong>Systemstatus prüfen</strong><small>Leistung, lokale Dienste und Diagnose bewusst getrennt ansehen.</small></span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </RedPageSection>

        <RedDisclosure title="Weitere Bereiche" hint="Geräte, Module, Leistung, Tresor und erweiterte Optionen">
          <List variant="plain" appear className="red-settings-overview-more" aria-label="Weitere Einstellungen">
            {moreTargets.map((target) => <SettingsRow key={target.tab} target={target} onNavigate={onNavigate} />)}
            <ListRow className="red-settings-overview-row" title="Raumansicht" subtitle="Bestehende räumliche Bereichsübersicht öffnen"
              leading={<span className="red-settings-overview-icon"><Orbit size={18} aria-hidden="true" /></span>} onClick={onSpatial} />
          </List>
        </RedDisclosure>
      </RedPage>
    </div>
  );
}
