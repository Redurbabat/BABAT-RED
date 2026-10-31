export interface Profil {
  name: string;
  emoji: string;
  email: string;
  rolle?: string;
}

export interface Theme {
  grad1: string;
  grad2: string;
  grad3: string;
  grad4: string;
  accent: string;
  bg: string;
  mode: string;
}

export interface SyncConfig {
  url: string;
  key: string;
  id: string;
  auto: boolean;
}

export interface VaultBox {
  v: number;
  iv: string;
  data: string;
}

export interface VaultMeta {
  v: number;
  salt: string;
  iterations: number;
  check: VaultBox;
}

export interface PasswortEintrag {
  id: string;
  srv: string;
  usr: string;
  secret: VaultBox;
  note: string;
}

export interface Settings {
  feiertage: boolean;
  lohn: number;
  sollProTag: number;
  sollProWoche: number;
  lastBackup: string | null;
  lang: string;
  autoLockMin: number;
  loginMode: string;
  sync: SyncConfig;
  suchverlauf: string[];
  kmRate: number;
  hiddenKats: string[];
  backupHistory: unknown[];
  workspace: string;
  activeTab: string | null;
  passwordVault?: VaultMeta;
  fontSize?: string;
  baselFerien?: boolean;
  /** Optional calendar shortcuts; reference existing records, never duplicate them. */
  kalenderGepinnt?: string[];
  kalenderZuletztGeoeffnet?: string[];
  cloud?: { auto?: boolean };
  /** ⚙️ Kernel-Freigaben (Vision #1): z. B. "automation.ki". Additiv/optional. */
  freigaben?: Record<string, boolean>;
}

/** 🎛 Lernmodus-Konfiguration: der Nutzer steuert vollständig, WAS und
 * WIE VIEL gelernt wird. Leere Arrays = keine Einschränkung. */
/* 🎛 RED Studio (Verbesserungsplan Teil 2b): Nutzer-Konfiguration der
 * Navigation — Sichtbarkeit, Reihenfolge und eigene Namen für Bereiche und
 * deren Tabs. Alles optional/additiv; fehlende Werte = Standard. */
export interface RedStudioConfig {
  reihenfolge?: string[];
  spaces?: Record<string, { sichtbar?: boolean; label?: string }>;
  tabs?: Record<string, { sichtbar?: boolean; label?: string }>;
}
