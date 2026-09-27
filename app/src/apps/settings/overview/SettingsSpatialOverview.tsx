import { ArrowLeft, DatabaseBackup, Gauge, LockKeyhole, Palette, ScanLine, Settings2, ShieldCheck, UserRound } from "lucide-react";
import type { TabId } from "../../../app/redOsSpaces";
import { WowOverview } from "../../../components/wow/WowOverview";

/** The existing spatial navigation stays available only when explicitly opened. */
export function SettingsSpatialOverview({ onNavigate, onBack, profileName, profileRole, themeMode, fontSize, accent = "#7757d9" }: {
  onNavigate: (tab: TabId) => void;
  onBack: () => void;
  profileName: string;
  profileRole?: string;
  themeMode: string;
  fontSize?: string;
  accent?: string;
}) {
  return <div className="red-settings-spatial">
    <button type="button" className="red-settings-spatial-back" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" />Zur Einstellungsübersicht</button>
    <WowOverview
      eyebrow="EINSTELLUNGEN"
      title="System einstellen"
      subtitle="Profil, Darstellung, Datenschutz und Leistung als räumliche Arbeitsbereiche."
      accent={accent}
      domainId="settings"
      statusText="Raumansicht"
      onNavigate={(tab) => onNavigate(tab as TabId)}
      actions={[
        { label: "Look anpassen", tab: "look", primary: true, icon: Palette },
        { label: "Systemstatus", tab: "system", icon: Gauge },
        { label: "Kontrolle", tab: "kontrolle", icon: Settings2 },
      ]}
      stats={[
        { label: "Profil", value: profileName, detail: profileRole || "Personal OS", accent, icon: UserRound, tab: "kontrolle" },
        { label: "Darstellung", value: themeMode, detail: `Schrift ${fontSize || "mittel"}`, accent, icon: Palette, tab: "look" },
        { label: "Sicherung", value: "Verwalten", detail: "Lokale Sicherung, Export und Cloud-Optionen", accent, icon: DatabaseBackup, tab: "einstellungen" },
      ]}
      modules={[
        { label: "Look", detail: "Theme, Motion und 3D", tab: "look", accent, icon: Palette },
        { label: "System", detail: "Status, Leistung und Diagnose", tab: "system", accent, icon: Gauge },
        { label: "Kontrolle", detail: "Sprache und Bedienung", tab: "kontrolle", accent, icon: Settings2 },
        { label: "Daten & Schutz", detail: "Tresor und lokale Dienste", tab: "schutz", accent, icon: ShieldCheck },
        { label: "Tresor", detail: "Sensible Informationen schützen", tab: "passwort", accent, icon: LockKeyhole },
        { label: "Ecosystem", detail: "Verbundene lokale RED-Dienste", tab: "ecosystem", accent, icon: ScanLine },
      ]}
    />
  </div>;
}
