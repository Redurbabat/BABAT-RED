import {
  DatabaseBackup,
  LockKeyhole,
  Search,
  Settings,
  Stethoscope,
  Trash2,
  Workflow,
} from "lucide-react";
import type { CSSProperties } from "react";
import type { TabId } from "../redOsSpaces";
import { launcherDomains, type DomainId } from "../../kernel/registry/domainRegistry";
import { BottomSheet } from "../../shared/ui/BottomSheet";

interface RedMoreLauncherProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (tab: TabId, domainId?: DomainId) => void;
  onSearch: () => void;
}

const systemActions = [
  { id: "search", label: "Suche", icon: Search, action: "search" },
  { id: "automation", label: "Automationen", icon: Workflow, tab: "aiauto", domainId: "ai" },
  { id: "backup", label: "Backup & Sync", icon: DatabaseBackup, tab: "schutz", domainId: "system" },
  { id: "trash", label: "Papierkorb", icon: Trash2, tab: "papierkorb", domainId: "system" },
  { id: "privacy", label: "Datenschutz", icon: LockKeyhole, tab: "schutz", domainId: "system" },
  { id: "settings", label: "Einstellungen", icon: Settings, tab: "settings", domainId: "system" },
  { id: "diagnostics", label: "Diagnose", icon: Stethoscope, tab: "diagnose", domainId: "system" },
] as const;

export function RedMoreLauncher({ open, onClose, onNavigate, onSearch }: RedMoreLauncherProps) {
  const navigate = (tab: string, domainId?: DomainId) => {
    onNavigate(tab as TabId, domainId);
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      title="Mehr"
      description="Deine Apps und die wichtigsten Systemdienste. Alle Funktionen bleiben über ihre App erreichbar."
      onClose={onClose}
      className="red-more-sheet"
    >
      <section className="red-launcher-section" aria-labelledby="red-launcher-apps">
        <h3 id="red-launcher-apps">Deine Apps</h3>
        <div className="red-launcher-grid">
          {launcherDomains.map((domain) => {
            const Icon = domain.icon;
            return (
              <button
                type="button"
                key={domain.id}
                className="red-launcher-app"
                style={{ "--launcher-accent": domain.accent } as CSSProperties}
                onClick={() => navigate(domain.legacyEntryTab, domain.id)}
              >
                <span><Icon size={24} strokeWidth={1.8} /></span>
                <strong>{domain.label}</strong>
              </button>
            );
          })}
        </div>
      </section>

      <section className="red-launcher-section" aria-labelledby="red-launcher-system">
        <h3 id="red-launcher-system">System</h3>
        <div className="red-launcher-system-grid">
          {systemActions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => {
                  if ("action" in item && item.action === "search") {
                    onClose();
                    onSearch();
                    return;
                  }
                  if ("tab" in item) navigate(item.tab, item.domainId as DomainId);
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </BottomSheet>
  );
}
