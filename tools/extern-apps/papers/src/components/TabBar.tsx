import React, { useState, useCallback, useEffect } from 'react';
import type { LibraryTab } from '../types/paper';

interface TabBarProps {
  tabs: LibraryTab[];
  activeTabId: string;
  onSwitchTab: (tabId: string) => void;
  onCloseTab: (tabId: string) => void;
  currentCollectionName: string;
}

// ====== Exported types for Settings ======

export interface AppSettings {
  colorScheme: 'auto' | 'light' | 'dark';
  language: string;
  itemPaneHeader: 'title' | 'creator' | 'year';
  showAttachmentFilename: boolean;
  fileRenaming: string;
  quickCopyFormat: string;
  quickCopyLanguage: string;
  quickCopyAsHtml: boolean;
  quickCopyNoteFormat: string;
  citationStyle: string;
  linkedAttachmentBaseDir: string;
  dataDirectory: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  colorScheme: 'auto',
  language: 'en-US',
  itemPaneHeader: 'title',
  showAttachmentFilename: false,
  fileRenaming: '{{ creators }} - {{ title }} - {{ year }}',
  quickCopyFormat: 'apa',
  quickCopyLanguage: 'en-US',
  quickCopyAsHtml: false,
  quickCopyNoteFormat: 'html',
  citationStyle: 'apa',
  linkedAttachmentBaseDir: '',
  dataDirectory: '/tmp/zotero',
};

// ====== CSL Styles (synced with BibliographyDialog) ======

const CSL_STYLES = [
  { id: 'apa', name: 'APA 7th edition' },
  { id: 'american-medical-association', name: 'AMA 11th edition' },
  { id: 'acs', name: 'ACS 2022' },
  { id: 'chicago-author-date', name: 'Chicago Manual of Style 18th ed. (author-date)' },
  { id: 'chicago-note-bibliography', name: 'Chicago Manual of Style 18th ed. (note-bibliography)' },
  { id: 'american-sociological-association', name: 'ASA 6th edition' },
  { id: 'harvard-cite-them-right', name: 'Cite Them Right 12th ed. (Harvard)' },
  { id: 'ieee', name: 'IEEE' },
  { id: 'modern-language-association', name: 'MLA 9th edition' },
  { id: 'nature', name: 'Nature' },
  { id: 'vancouver', name: 'Vancouver' },
  { id: 'gb-t-7714-2015-numeric', name: 'GB/T 7714-2015 (numeric, Chinese)' },
];

const LANGUAGES = [
  { code: 'en-US', name: 'English (US)' },
  { code: 'zh-CN', name: 'Chinese (Simplified)' },
  { code: 'de', name: 'German' },
  { code: 'fr', name: 'French' },
  { code: 'es', name: 'Spanish' },
  { code: 'ja', name: 'Japanese' },
];

// ====== TabBar Icons ======

const FolderIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <path
      d="M2 3.5C2 2.67 2.67 2 3.5 2H6l1.5 1.5H12c.83 0 1.5.67 1.5 1.5v7c0 .83-.67 1.5-1.5 1.5H3.5A1.5 1.5 0 0 1 2 11.5v-8z"
      fill="currentColor"
      opacity="0.65"
    />
  </svg>
);

const PdfIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <rect x="2" y="1" width="12" height="14" rx="1" fill="#c0392b" opacity="0.9" />
    <text x="8" y="11" fontSize="6" fontWeight="bold" fontFamily="Arial, sans-serif" fill="white" textAnchor="middle">
      PDF
    </text>
  </svg>
);

const CloseIcon: React.FC<{ size?: number }> = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="none">
    <line x1="3" y1="3" x2="9" y2="9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="9" y1="3" x2="3" y2="9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

const ChevronDownIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <polyline points="3,5 7,9 11,5" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SyncIcon: React.FC<{ size?: number; spinning?: boolean }> = ({ size = 14, spinning = false }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    style={{
      transition: 'transform 1s ease-in-out',
      transform: spinning ? 'rotate(360deg)' : 'rotate(0deg)',
    }}
  >
    <path
      d="M13.5 8a5.5 5.5 0 0 1-9.7 3.5M2.5 8a5.5 5.5 0 0 1 9.7-3.5"
      stroke="currentColor"
      strokeWidth="1.2"
      fill="none"
      strokeLinecap="round"
    />
    <polyline points="11,2 13,4 11,6" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <polyline points="5,10 3,12 5,14" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ====== Settings Modal ======

const sectionHeaderStyle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 700,
  color: 'var(--text)',
  margin: '16px 0 8px',
};

const labelStyle: React.CSSProperties = {
  fontSize: 12,
  color: 'var(--text-muted)',
  display: 'block',
  marginBottom: 4,
};

const inputStyle: React.CSSProperties = {
  border: '1px solid var(--border)',
  borderRadius: 3,
  padding: '4px 8px',
  fontSize: 12,
  fontFamily: 'inherit',
};

const selectStyle: React.CSSProperties = {
  border: '1px solid var(--border)',
  borderRadius: 3,
  padding: '4px 8px',
  fontSize: 12,
  fontFamily: 'inherit',
  background: 'var(--panel)',
  color: 'var(--text)',
};

const rowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  marginBottom: 8,
  flexWrap: 'wrap',
};

const checkboxRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  marginBottom: 6,
  fontSize: 12,
  color: 'var(--text)',
  cursor: 'pointer',
};

export interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSettingsChange: (settings: AppSettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ open, onClose, settings, onSettingsChange }) => {
  const [activeTab, setActiveTab] = useState('sync');
  // Cite-tab state (hoisted out of renderCite so hooks aren't called during render)
  const [installedStyles, setInstalledStyles] = useState(
    CSL_STYLES.map((s) => ({ ...s, lastUpdated: '2024-01-15' }))
  );
  const [dialogFormat, setDialogFormat] = useState<'citations' | 'bibliography'>('bibliography');

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  // Reset to sync tab when opening
  useEffect(() => {
    if (open) setActiveTab('sync');
  }, [open]);

  const update = useCallback(<K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    onSettingsChange({ ...settings, [key]: value });
  }, [settings, onSettingsChange]);

  if (!open) return null;

  const tabs = [
    { id: 'general', label: 'General' },
    { id: 'sync', label: 'Sync' },
    { id: 'export', label: 'Export' },
    { id: 'cite', label: 'Cite' },
    { id: 'advanced', label: 'Advanced' },
  ];

  // ---- General Tab ----
  const renderGeneral = () => (
    <div>
      {/* Appearance & Language */}
      <div style={sectionHeaderStyle}>Appearance &amp; Language</div>

      <div style={rowStyle}>
        <label style={{ ...labelStyle, marginBottom: 0, minWidth: 100 }}>Color Scheme:</label>
        <div style={{ display: 'flex', gap: 12, fontSize: 12, color: 'var(--text)' }}>
          {(['auto', 'light', 'dark'] as const).map((v) => (
            <label key={v} style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', textTransform: 'capitalize' }}>
              <input
                type="radio"
                name="colorScheme"
                checked={settings.colorScheme === v}
                onChange={() => update('colorScheme', v)}
              />
              {v}
            </label>
          ))}
        </div>
      </div>

      <div style={rowStyle}>
        <label style={{ ...labelStyle, marginBottom: 0, minWidth: 100 }}>Language:</label>
        <select style={selectStyle} value={settings.language} onChange={(e) => update('language', e.target.value)}>
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>{l.name}</option>
          ))}
        </select>
      </div>

      <div style={rowStyle}>
        <label style={{ ...labelStyle, marginBottom: 0, minWidth: 100 }}>Item Pane Header:</label>
        <select style={selectStyle} value={settings.itemPaneHeader} onChange={(e) => update('itemPaneHeader', e.target.value as AppSettings['itemPaneHeader'])}>
          <option value="title">Title</option>
          <option value="creator">Creator</option>
          <option value="year">Year</option>
        </select>
      </div>

      {/* File Handling */}
      <div style={sectionHeaderStyle}>File Handling</div>
      <label style={checkboxRowStyle}>
        <input type="checkbox" checked={false} onChange={() => {}} />
        Automatically attach associated PDFs
      </label>
      <label style={checkboxRowStyle}>
        <input type="checkbox" checked={false} onChange={() => {}} />
        Automatically retrieve metadata for PDFs
      </label>
      <label style={checkboxRowStyle}>
        <input type="checkbox" checked={true} onChange={() => {}} />
        Automatically tag items with keywords and subject headings
      </label>

      {/* File Renaming */}
      <div style={sectionHeaderStyle}>File Renaming</div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <input
          type="text"
          style={{ ...inputStyle, flex: 1 }}
          value={settings.fileRenaming}
          onChange={(e) => update('fileRenaming', e.target.value)}
          placeholder="{{ creators }} - {{ title }} - {{ year }}"
        />
        <button
          style={{ ...inputStyle, cursor: 'pointer', background: 'var(--toolbar-bg)', border: '1px solid var(--border)' }}
          onClick={() => alert('Renaming rules configuration would open here.')}
        >
          Configure…
        </button>
      </div>

      {/* Attachment Title */}
      <div style={sectionHeaderStyle}>Attachment Title</div>
      <label style={checkboxRowStyle}>
        <input
          type="checkbox"
          checked={settings.showAttachmentFilename}
          onChange={(e) => update('showAttachmentFilename', e.target.checked)}
        />
        Show attachment filename in item list
      </label>
    </div>
  );

  // ---- Sync Tab ----
  const renderSync = () => (
    <div>
      <h3 style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 600 }}>Sync</h3>
      <h4 style={{ margin: '0 0 16px', fontSize: 13, color: 'var(--text-muted)', fontWeight: 400 }}>Data Syncing</h4>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5, margin: '0 0 16px' }}>
        Sign in to your Zotero account to sync your data across devices,
        access your library from any computer, and collaborate with others.
      </p>
      <button
        onClick={() => window.open('https://www.zotero.org/user/login', '_blank')}
        style={{
          padding: '6px 16px', fontSize: 13, background: 'var(--accent)', color: 'var(--panel)',
          border: 'none', borderRadius: 3, cursor: 'pointer', marginBottom: 12,
        }}
      >
        Login
      </button>
      <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0 }}>
        <a href="https://www.zotero.org/user/register" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>
          Create Account
        </a>
        {' · '}
        <a href="https://www.zotero.org/support/sync" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>
          About Syncing
        </a>
      </p>
    </div>
  );

  // ---- Export Tab ----
  const renderExport = () => (
    <div>
      <div style={sectionHeaderStyle}>Quick Copy</div>

      <div style={{ marginBottom: 10 }}>
        <label style={labelStyle}>Item Format:</label>
        <select style={{ ...selectStyle, width: '100%' }} value={settings.quickCopyFormat} onChange={(e) => update('quickCopyFormat', e.target.value)}>
          {CSL_STYLES.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: 10 }}>
        <label style={labelStyle}>Language:</label>
        <select style={{ ...selectStyle, width: '100%' }} value={settings.quickCopyLanguage} onChange={(e) => update('quickCopyLanguage', e.target.value)}>
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>{l.name}</option>
          ))}
        </select>
      </div>

      <label style={checkboxRowStyle}>
        <input
          type="checkbox"
          checked={settings.quickCopyAsHtml}
          onChange={(e) => update('quickCopyAsHtml', e.target.checked)}
        />
        Copy as HTML
      </label>

      <div style={{ marginBottom: 10 }}>
        <label style={labelStyle}>Note Format:</label>
        <select style={{ ...selectStyle, width: '100%' }} value={settings.quickCopyNoteFormat} onChange={(e) => update('quickCopyNoteFormat', e.target.value)}>
          <option value="html">HTML</option>
          <option value="markdown">Markdown</option>
          <option value="plaintext">Plain Text</option>
        </select>
      </div>
    </div>
  );

  // ---- Cite Tab ----
  const renderCite = () => {
    const handleRemoveStyle = (id: string) => {
      setInstalledStyles((prev) => prev.filter((s) => s.id !== id));
    };

    return (
      <div>
        <div style={sectionHeaderStyle}>Style Manager</div>

        {/* Style list */}
        <div style={{ border: '1px solid var(--border)', borderRadius: 3, maxHeight: 200, overflowY: 'auto', marginBottom: 10 }}>
          <div style={{ display: 'flex', background: 'var(--toolbar-bg)', borderBottom: '1px solid var(--border)', padding: '4px 8px', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)' }}>
            <span style={{ flex: 1 }}>Style</span>
            <span style={{ width: 100, textAlign: 'center' }}>Last Updated</span>
            <span style={{ width: 30 }}></span>
          </div>
          {installedStyles.map((s) => (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', padding: '5px 8px', fontSize: 12, borderBottom: '1px solid var(--toolbar-bg)', background: settings.citationStyle === s.id ? 'var(--row-hover)' : 'var(--panel)' }}>
              <span style={{ flex: 1, color: 'var(--text)' }}>{s.name}</span>
              <span style={{ width: 100, textAlign: 'center', color: 'var(--text-muted)', fontSize: 11 }}>{s.lastUpdated}</span>
              <button
                onClick={() => handleRemoveStyle(s.id)}
                style={{ width: 22, height: 22, border: '1px solid var(--border)', background: 'var(--panel)', borderRadius: 2, cursor: 'pointer', fontSize: 14, lineHeight: 1, color: '#c0392b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                title="Remove style"
              >
                −
              </button>
            </div>
          ))}
        </div>

        {/* Style manager buttons */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <button
            style={{ ...inputStyle, cursor: 'pointer', background: 'var(--toolbar-bg)' }}
            onClick={() => setInstalledStyles(CSL_STYLES.map((s) => ({ ...s, lastUpdated: '2024-01-15' })))}
          >
            Restore Defaults
          </button>
          <button
            style={{ ...inputStyle, cursor: 'pointer', background: 'var(--toolbar-bg)' }}
            onClick={() => alert('File picker would open here.')}
          >
            Add from File
          </button>
          <button
            style={{ ...inputStyle, cursor: 'pointer', background: 'var(--toolbar-bg)' }}
            onClick={() => window.open('https://www.zotero.org/styles', '_blank')}
          >
            Get More Styles
          </button>
        </div>

        {/* Citation dialog format */}
        <div style={sectionHeaderStyle}>Citation Dialog Format</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12, color: 'var(--text)' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="radio"
              name="citeDialogFormat"
              checked={dialogFormat === 'citations'}
              onChange={() => setDialogFormat('citations')}
            />
            Citations
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="radio"
              name="citeDialogFormat"
              checked={dialogFormat === 'bibliography'}
              onChange={() => setDialogFormat('bibliography')}
            />
            Bibliography
          </label>
        </div>
      </div>
    );
  };

  // ---- Advanced Tab ----
  const renderAdvanced = () => (
    <div>
      <div style={sectionHeaderStyle}>Miscellaneous</div>
      <label style={checkboxRowStyle}>
        <input type="checkbox" defaultChecked />
        Automatically check for updated translators
      </label>
      <label style={checkboxRowStyle}>
        <input type="checkbox" />
        Show debug output logging
      </label>
      <label style={checkboxRowStyle}>
        <input type="checkbox" defaultChecked />
        Enable Developer Menu
      </label>

      <div style={sectionHeaderStyle}>Language &amp; Region</div>
      <div style={{ marginBottom: 10 }}>
        <label style={labelStyle}>Language:</label>
        <select style={{ ...selectStyle, minWidth: 160 }} value={settings.language} onChange={(e) => update('language', e.target.value)}>
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>{l.name}</option>
          ))}
        </select>
      </div>

      <div style={sectionHeaderStyle}>Files &amp; Folders</div>

      <div style={{ marginBottom: 10 }}>
        <label style={labelStyle}>Linked Attachment Base Directory:</label>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            style={{ ...inputStyle, flex: 1 }}
            value={settings.linkedAttachmentBaseDir}
            onChange={(e) => update('linkedAttachmentBaseDir', e.target.value)}
            placeholder="/path/to/attachments"
          />
          <button
            style={{ ...inputStyle, cursor: 'pointer', background: 'var(--toolbar-bg)' }}
            onClick={() => alert('Directory picker would open here.')}
          >
            Choose…
          </button>
        </div>
      </div>

      <div style={{ marginBottom: 10 }}>
        <label style={labelStyle}>Data Directory Path:</label>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            style={{ ...inputStyle, flex: 1, background: 'var(--toolbar-bg)' }}
            value={settings.dataDirectory}
            readOnly
          />
          <button
            style={{ ...inputStyle, cursor: 'pointer', background: 'var(--toolbar-bg)' }}
            onClick={() => {
              try {
                // Best-effort: try to show the directory
                alert(`Data directory: ${settings.dataDirectory}`);
              } catch { /* no-op */ }
            }}
          >
            Show Data Directory
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
        zIndex: 20000, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: 700, height: 500, background: 'var(--panel)', borderRadius: 6,
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)', display: 'flex', overflow: 'hidden',
        }}
      >
        {/* Left tab list */}
        <div style={{ width: 140, background: 'var(--toolbar-bg)', borderRight: '1px solid var(--border)', padding: '12px 0', flexShrink: 0 }}>
          {tabs.map(t => (
            <div
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              style={{
                padding: '8px 16px', fontSize: 13, cursor: 'pointer',
                background: activeTab === t.id ? 'var(--row-hover)' : 'transparent',
                color: activeTab === t.id ? 'var(--text)' : 'var(--text-muted)',
                fontWeight: activeTab === t.id ? 600 : 400,
              }}
            >
              {t.label}
            </div>
          ))}
        </div>

        {/* Right content area */}
        <div style={{ flex: 1, padding: '16px 20px', overflow: 'auto', position: 'relative' }}>
          {/* Close button */}
          <button
            onClick={onClose}
            style={{
              position: 'absolute', top: 8, right: 12, background: 'none', border: 'none',
              fontSize: 18, color: 'var(--text-muted)', cursor: 'pointer', padding: 0, lineHeight: 1,
            }}
          >
            &times;
          </button>

          {activeTab === 'general' && renderGeneral()}
          {activeTab === 'sync' && renderSync()}
          {activeTab === 'export' && renderExport()}
          {activeTab === 'cite' && renderCite()}
          {activeTab === 'advanced' && renderAdvanced()}
        </div>
      </div>
    </div>
  );
};

// ====== Sync Banner ======

interface SyncBannerProps {
  onOpenSettings?: () => void;
}

const SyncBanner: React.FC<SyncBannerProps> = ({ onOpenSettings }) => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div
      style={{
        height: 30,
        background: 'var(--banner)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 12px',
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--banner-text)' }}>
        <span>Back up your library with Zotero.</span>
        <button
          onClick={onOpenSettings}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--accent)',
            fontSize: 12,
            cursor: 'pointer',
            textDecoration: 'underline',
            padding: 0,
            fontFamily: 'inherit',
          }}
        >
          Enable Sync
        </button>
        <button
          onClick={() => window.open('https://www.zotero.org/support/sync', '_blank')}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--accent)',
            fontSize: 12,
            cursor: 'pointer',
            textDecoration: 'underline',
            padding: 0,
            fontFamily: 'inherit',
          }}
        >
          Learn More
        </button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          onClick={() => setIsVisible(false)}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--banner-text)',
            fontSize: 12,
            cursor: 'pointer',
            padding: '2px 6px',
            fontFamily: 'inherit',
            opacity: 0.7,
          }}
        >
          Don't ask again
        </button>
        <button
          onClick={() => setIsVisible(false)}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--banner-text)',
            fontSize: 12,
            cursor: 'pointer',
            padding: '2px 6px',
            fontFamily: 'inherit',
            opacity: 0.7,
          }}
        >
          Remind Me Later
        </button>
        <button
          onClick={() => setIsVisible(false)}
          title="Close"
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--banner-text)',
            fontSize: 14,
            cursor: 'pointer',
            padding: '2px 4px',
            lineHeight: 1,
            opacity: 0.6,
          }}
        >
          <CloseIcon size={10} />
        </button>
      </div>
    </div>
  );
};

// ====== TabBar Component ======

interface TabBarAllProps extends TabBarProps {
  onOpenSettings?: () => void;
}

export const TabBar: React.FC<TabBarAllProps> = ({
  tabs,
  activeTabId,
  onSwitchTab,
  onCloseTab,
  currentCollectionName,
  onOpenSettings,
}) => {
  const [syncSpinning, setSyncSpinning] = useState(false);

  const handleSyncClick = useCallback(() => {
    if (syncSpinning) return;
    setSyncSpinning(true);
    setTimeout(() => setSyncSpinning(false), 1000);
  }, [syncSpinning]);

  const handleClose = useCallback(
    (e: React.MouseEvent, tabId: string) => {
      e.stopPropagation();
      onCloseTab(tabId);
    },
    [onCloseTab]
  );

  const truncateTitle = (title: string, maxLen: number = 30) => {
    if (title.length <= maxLen) return title;
    return title.substring(0, maxLen - 1) + '\u2026';
  };

  return (
    <>
      {/* Tab Bar */}
      <div
        style={{
          height: 32,
          background: 'var(--border)',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 4px',
          flexShrink: 0,
          gap: 2,
        }}
      >
        {/* Library Tab */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <button
            onClick={() => onSwitchTab('library')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '6px 12px',
              border: 'none',
              borderTop: activeTabId === 'library' ? '2px solid var(--accent)' : '2px solid transparent',
              borderLeft: activeTabId === 'library' ? '1px solid var(--border)' : '1px solid transparent',
              borderRight: activeTabId === 'library' ? '1px solid var(--border)' : '1px solid transparent',
              background: activeTabId === 'library' ? 'var(--panel)' : 'transparent',
              fontSize: 11,
              color: 'var(--text)',
              cursor: 'pointer',
              fontFamily: 'inherit',
              lineHeight: 1,
              marginBottom: activeTabId === 'library' ? -1 : 0,
              position: 'relative',
              zIndex: activeTabId === 'library' ? 1 : 0,
            }}
            onMouseEnter={(e) => {
              if (activeTabId !== 'library') {
                e.currentTarget.style.background = 'var(--border)';
              }
            }}
            onMouseLeave={(e) => {
              if (activeTabId !== 'library') {
                e.currentTarget.style.background = 'transparent';
              }
            }}
          >
            <FolderIcon size={13} />
            <span>{currentCollectionName}</span>
          </button>
        </div>

        {/* PDF Tabs */}
        {tabs
          .filter((tab) => tab.type === 'pdf')
          .map((tab) => {
            const isActive = activeTabId === tab.id;
            return (
              <div key={tab.id} style={{ display: 'flex', alignItems: 'center' }}>
                <button
                  onClick={() => onSwitchTab(tab.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '6px 10px',
                    border: 'none',
                    borderTop: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                    borderLeft: isActive ? '1px solid var(--border)' : '1px solid transparent',
                    borderRight: isActive ? '1px solid var(--border)' : '1px solid transparent',
                    background: isActive ? 'var(--panel)' : 'transparent',
                    fontSize: 11,
                    color: 'var(--text)',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    lineHeight: 1,
                    marginBottom: isActive ? -1 : 0,
                    position: 'relative',
                    zIndex: isActive ? 1 : 0,
                    maxWidth: 200,
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'var(--border)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                >
                  <PdfIcon size={13} />
                  <span
                    style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      maxWidth: 140,
                    }}
                  >
                    {truncateTitle(tab.title)}
                  </span>
                  <span
                    onClick={(e) => handleClose(e, tab.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 14,
                      height: 14,
                      borderRadius: 2,
                      marginLeft: 2,
                      opacity: 0.5,
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'var(--border)';
                      e.currentTarget.style.opacity = '1';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.opacity = '0.5';
                    }}
                  >
                    <CloseIcon size={10} />
                  </span>
                </button>
              </div>
            );
          })}

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Right side controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {/* Chevron (cosmetic) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 24,
              height: 24,
              cursor: 'default',
              opacity: 0.5,
            }}
          >
            <ChevronDownIcon size={12} />
          </div>

          {/* Sync button */}
          <button
            onClick={handleSyncClick}
            title="Sync"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 24,
              height: 24,
              border: 'none',
              background: 'transparent',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              borderRadius: 2,
              padding: 0,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--border)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
          >
            <SyncIcon size={14} spinning={syncSpinning} />
          </button>
        </div>
      </div>

      {/* Sync Banner */}
      <SyncBanner onOpenSettings={onOpenSettings} />
    </>
  );
};
