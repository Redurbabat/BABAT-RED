import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

// ====== Collection Icons ======

export const LibraryIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <rect x="2" y="2" width="5" height="12" rx="1" fill="currentColor" opacity="0.7" />
    <rect x="9" y="2" width="5" height="8" rx="1" fill="currentColor" opacity="0.5" />
  </svg>
);

export const FolderIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <path
      d="M2 3.5C2 2.67 2.67 2 3.5 2H6l1.5 1.5H12c.83 0 1.5.67 1.5 1.5v7c0 .83-.67 1.5-1.5 1.5H3.5A1.5 1.5 0 0 1 2 11.5v-8z"
      fill="currentColor"
      opacity="0.65"
    />
  </svg>
);

export const PublicationsIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <path
      d="M3 2h7l3 3v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"
      fill="currentColor"
      opacity="0.5"
    />
    <path d="M10 2v3h3" stroke="currentColor" strokeWidth="1" opacity="0.5" fill="none" />
  </svg>
);

export const DuplicatesIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <rect x="5" y="2" width="9" height="10" rx="1" fill="currentColor" opacity="0.4" />
    <rect x="2" y="5" width="9" height="10" rx="1" fill="currentColor" opacity="0.6" />
  </svg>
);

export const UnfiledIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <path d="M3 3h6l-6 6V3z" fill="currentColor" opacity="0.5" />
    <path d="M7 3h6v6l-6-6z" fill="currentColor" opacity="0.35" />
    <path d="M3 9l6-6v6H3z" fill="currentColor" opacity="0.5" />
    <circle cx="8" cy="11" r="2.5" stroke="currentColor" strokeWidth="1" fill="none" opacity="0.5" />
    <line x1="6.2" y1="13.2" x2="4.5" y2="14.5" stroke="currentColor" strokeWidth="1" opacity="0.5" />
  </svg>
);

export const TrashIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <path
      d="M5.5 2.5h5L10 4H6l-.5-1.5zM3 4h10M5 4v8.5a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1V4"
      stroke="currentColor"
      strokeWidth="1.2"
      opacity="0.55"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line x1="7" y1="7" x2="7" y2="11" stroke="currentColor" strokeWidth="1" opacity="0.5" />
    <line x1="9" y1="7" x2="9" y2="11" stroke="currentColor" strokeWidth="1" opacity="0.5" />
  </svg>
);

// ====== Item Type Icons ======

export const JournalArticleIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <rect x="2" y="1" width="12" height="14" rx="1" fill="currentColor" opacity="0.6" />
    <line x1="4" y1="4" x2="12" y2="4" stroke="white" strokeWidth="1" opacity="0.9" />
    <line x1="4" y1="6.5" x2="12" y2="6.5" stroke="white" strokeWidth="0.8" opacity="0.7" />
    <line x1="4" y1="9" x2="12" y2="9" stroke="white" strokeWidth="0.8" opacity="0.7" />
    <line x1="4" y1="11.5" x2="9" y2="11.5" stroke="white" strokeWidth="0.8" opacity="0.7" />
  </svg>
);

export const ConferencePaperIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <path
      d="M2 2h8l4 4v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"
      fill="currentColor"
      opacity="0.6"
    />
    <path d="M10 2v4h4" fill="currentColor" opacity="0.35" />
    <line x1="4" y1="8" x2="12" y2="8" stroke="white" strokeWidth="0.8" opacity="0.7" />
    <line x1="4" y1="10" x2="12" y2="10" stroke="white" strokeWidth="0.8" opacity="0.7" />
    <line x1="4" y1="12" x2="9" y2="12" stroke="white" strokeWidth="0.8" opacity="0.7" />
  </svg>
);

export const PreprintIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <rect x="2" y="1" width="12" height="14" rx="1" fill="currentColor" opacity="0.55" />
    <line x1="4" y1="4" x2="12" y2="4" stroke="white" strokeWidth="0.8" opacity="0.7" />
    <line x1="4" y1="6" x2="12" y2="6" stroke="white" strokeWidth="0.8" opacity="0.7" />
    <line x1="4" y1="8" x2="12" y2="8" stroke="white" strokeWidth="0.8" opacity="0.7" />
    <line x1="4" y1="10" x2="8" y2="10" stroke="white" strokeWidth="0.8" opacity="0.7" />
    <text x="8" y="13.5" fontSize="4.5" fontWeight="bold" fontFamily="Arial, sans-serif" fill="white" opacity="0.9" textAnchor="middle">
      arX
    </text>
  </svg>
);

// ====== Utility Icons ======

export const AttachmentIcon: React.FC<IconProps> = ({ size = 10, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 10 10" fill="none" className={className} style={style}>
    <circle cx="5" cy="5" r="3.5" fill="currentColor" />
  </svg>
);

export const SortAscIcon: React.FC<IconProps> = ({ size = 10, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 10 10" fill="none" className={className} style={style}>
    <path d="M2 7l3-4 3 4H2z" fill="currentColor" />
  </svg>
);

export const SortDescIcon: React.FC<IconProps> = ({ size = 10, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 10 10" fill="none" className={className} style={style}>
    <path d="M8 3L5 7 2 3h6z" fill="currentColor" />
  </svg>
);

export const NewCollectionIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <path
      d="M2 3.5C2 2.67 2.67 2 3.5 2H6l1.5 1.5H12c.83 0 1.5.67 1.5 1.5v7c0 .83-.67 1.5-1.5 1.5H3.5A1.5 1.5 0 0 1 2 11.5v-8z"
      fill="currentColor"
      opacity="0.5"
    />
    <line x1="8" y1="6" x2="8" y2="12" stroke="white" strokeWidth="1.5" />
    <line x1="5" y1="9" x2="11" y2="9" stroke="white" strokeWidth="1.5" />
  </svg>
);

export const NewItemIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <rect x="2" y="2" width="12" height="12" rx="2" fill="currentColor" opacity="0.5" />
    <line x1="8" y1="5" x2="8" y2="11" stroke="white" strokeWidth="1.5" />
    <line x1="5" y1="8" x2="11" y2="8" stroke="white" strokeWidth="1.5" />
  </svg>
);

export const SearchIcon: React.FC<IconProps> = ({ size = 14, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" className={className} style={style}>
    <circle cx="6" cy="6" r="4" stroke="currentColor" strokeWidth="1.3" fill="none" />
    <line x1="9" y1="9" x2="12" y2="12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

export const TagIcon: React.FC<IconProps> = ({ size = 12, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="none" className={className} style={style}>
    <path d="M2 2l6 1 3 3-5 5-5-5V2h1z" fill="currentColor" opacity="0.6" />
    <circle cx="3.5" cy="3.5" r="0.8" fill="white" />
  </svg>
);

// ====== Toolbar / Action Icons ======

export const PagePlusIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <path d="M3 1.5h6l3 3v10a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-13a.5.5 0 0 1 .5-.5z" stroke="currentColor" strokeWidth="1.2" opacity="0.7" fill="none"/>
    <path d="M9 1.5v3h3" stroke="currentColor" strokeWidth="1.2" opacity="0.7" fill="none"/>
    <circle cx="12.5" cy="12.5" r="2.5" fill="#4caf50" opacity="0.9"/>
    <line x1="12.5" y1="11.2" x2="12.5" y2="13.8" stroke="white" strokeWidth="1"/>
    <line x1="11.2" y1="12.5" x2="13.8" y2="12.5" stroke="white" strokeWidth="1"/>
  </svg>
);

export const MagicWandIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <line x1="2" y1="14" x2="10" y2="3" stroke="currentColor" strokeWidth="1.2" opacity="0.7" strokeLinecap="round"/>
    <path d="M10 3l1-1.5.5 1.5 1.5.5-1.5.5-.5 1.5-1-1.5z" fill="currentColor" opacity="0.6"/>
    <path d="M6 1l.5-1 .5 1 1 .3-.8.7.3 1-1-.5-1 .5.3-1-.8-.7z" fill="currentColor" opacity="0.5"/>
    <path d="M14 6l.3-.8.5.8.8.3-.7.5.2.8-.8-.4-.8.4.2-.8-.7-.5z" fill="currentColor" opacity="0.5"/>
  </svg>
);

export const PaperclipPlusIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <path d="M6 11V4a2 2 0 0 1 4 0v7.5a2.5 2.5 0 0 1-5 0V4.5" stroke="currentColor" strokeWidth="1.2" opacity="0.7" fill="none" strokeLinecap="round"/>
    <circle cx="11.5" cy="11.5" r="2.5" fill="currentColor" opacity="0.5"/>
    <line x1="11.5" y1="10.2" x2="11.5" y2="12.8" stroke="white" strokeWidth="0.9"/>
    <line x1="10.2" y1="11.5" x2="12.8" y2="11.5" stroke="white" strokeWidth="0.9"/>
  </svg>
);

export const NotePlusIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <path d="M2 2.5h8l3 3v8a.5.5 0 0 1-.5.5h-10a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5z" stroke="currentColor" strokeWidth="1.2" opacity="0.7" fill="none"/>
    <path d="M10 2.5v3h3" stroke="currentColor" strokeWidth="1.2" opacity="0.7" fill="none"/>
    <circle cx="12.5" cy="12.5" r="2.5" fill="currentColor" opacity="0.5"/>
    <line x1="12.5" y1="11.2" x2="12.5" y2="13.8" stroke="white" strokeWidth="0.9"/>
    <line x1="10.2" y1="12.5" x2="13.8" y2="12.5" stroke="white" strokeWidth="0.9"/>
  </svg>
);

export const DisclosureTriangleIcon: React.FC<IconProps & { expanded?: boolean }> = ({ size = 10, className = '', style, expanded = false }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 10 10"
    fill="none"
    className={className}
    style={{ transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.15s ease', ...style }}
  >
    <path d="M3.5 2l3 3-3 3V2z" fill="currentColor" opacity="0.55" />
  </svg>
);

export const PdfIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <path
      d="M3 2h7l3 3v8a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"
      fill="#d93025"
      opacity="0.85"
    />
    <path d="M10 2v3h3" fill="#b52a1f" />
    <text x="8" y="13" fontSize="4.5" fontWeight="bold" fontFamily="Arial, sans-serif" fill="white" opacity="0.95" textAnchor="middle">
      PDF
    </text>
  </svg>
);

export const SnapshotIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1" opacity="0.5" fill="none" />
    <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="0.9" opacity="0.4" fill="none" />
    <path d="M1.5 8h3M11.5 8h3M8 1.5v3M8 11.5v3" stroke="currentColor" strokeWidth="0.8" opacity="0.35" strokeLinecap="round" />
  </svg>
);

export const NoteIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <path
      d="M3 2h8l3 3v8a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"
      fill="currentColor"
      opacity="0.55"
    />
    <path d="M11 2v3h3" stroke="currentColor" strokeWidth="1" opacity="0.4" fill="none" />
    <line x1="5" y1="9" x2="11" y2="9" stroke="white" strokeWidth="0.8" opacity="0.7" />
    <line x1="5" y1="11" x2="9" y2="11" stroke="white" strokeWidth="0.8" opacity="0.7" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ size = 14, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" className={className} style={style}>
    <line x1="4" y1="4" x2="10" y2="10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
    <line x1="10" y1="4" x2="4" y2="10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
  </svg>
);

export const SyncIcon: React.FC<IconProps & { spinning?: boolean }> = ({ size = 16, className = '', style, spinning = false }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    className={className}
    style={spinning ? { animation: 'spin 1.2s linear infinite', ...style } : style}
  >
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    <path
      d="M13.5 8a5.5 5.5 0 0 1-9.8 3.4M2.5 8a5.5 5.5 0 0 1 9.8-3.4"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      opacity="0.6"
      fill="none"
    />
    <path d="M12.5 4.5v2.5h-2.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" fill="none" />
    <path d="M3.5 11.5V9h2.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" fill="none" />
  </svg>
);

export const ChevronDownIcon: React.FC<IconProps> = ({ size = 12, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="none" className={className} style={style}>
    <path d="M2.5 4.5l3.5 3.5 3.5-3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" fill="none" />
  </svg>
);

export const ClockIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.1" opacity="0.55" fill="none" />
    <polyline points="8,4.5 8,8 10.5,9.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" fill="none" />
  </svg>
);

export const FunnelIcon: React.FC<IconProps> = ({ size = 14, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" className={className} style={style}>
    <path d="M1 2.5h12M2.5 2.5v2a2 2 0 0 0 .6 1.4l2.4 2.4V13h3v-4.7l2.4-2.4a2 2 0 0 0 .6-1.4v-2" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" fill="none" />
  </svg>
);

export const SidebarToggleIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <rect x="2" y="2" width="12" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.1" opacity="0.5" fill="none" />
    <line x1="6" y1="2" x2="6" y2="14" stroke="currentColor" strokeWidth="1" opacity="0.45" />
    <line x1="3.5" y1="5" x2="5" y2="5" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" opacity="0.5" />
    <line x1="3.5" y1="8" x2="5" y2="8" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" opacity="0.5" />
    <line x1="3.5" y1="11" x2="5" y2="11" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" opacity="0.5" />
  </svg>
);

export const ZoomInIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.2" opacity="0.55" fill="none" />
    <line x1="10" y1="10" x2="13" y2="13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.55" />
    <line x1="5.5" y1="7" x2="8.5" y2="7" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    <line x1="7" y1="5.5" x2="7" y2="8.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const ZoomOutIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.2" opacity="0.55" fill="none" />
    <line x1="10" y1="10" x2="13" y2="13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.55" />
    <line x1="5.5" y1="7" x2="8.5" y2="7" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const FitWidthIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <path d="M2 4h12M2 12h12" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
    <path d="M4 2L2 4 4 6M12 2l2 2-2 2" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" fill="none" />
    <path d="M4 10L2 12l2 2M12 10l2 2-2 2" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" fill="none" />
  </svg>
);

export const AppearanceIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <text x="3" y="12" fontSize="10" fontWeight="600" fontFamily="Arial, sans-serif" fill="currentColor" opacity="0.6">
      Aa
    </text>
  </svg>
);

export const HeadphonesIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <path
      d="M3 8.5V7a5 5 0 0 1 10 0v1.5"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      opacity="0.5"
      fill="none"
    />
    <rect x="1.5" y="8" width="3.5" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.1" opacity="0.55" fill="none" />
    <rect x="11" y="8" width="3.5" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.1" opacity="0.55" fill="none" />
  </svg>
);

export const UndoIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <path d="M4 6.5h5a4 4 0 0 1 0 8H4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.55" fill="none" />
    <path d="M6 3L3.5 6.5 7 9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" fill="none" />
  </svg>
);

export const HighlightIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <path d="M2 11l1-1.5L10.5 2 13 4.5 4.5 11.5 3 12.5 2 11z" fill="currentColor" opacity="0.6" />
    <path d="M10 2l3 3" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
    <line x1="2" y1="14.5" x2="14" y2="14.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.35" />
  </svg>
);

export const UnderlineIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <text x="8" y="10" fontSize="9" fontWeight="bold" fontFamily="Arial, sans-serif" fill="currentColor" opacity="0.6" textAnchor="middle">
      U
    </text>
    <line x1="3" y1="12.5" x2="13" y2="12.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
  </svg>
);

export const StickyNoteIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <path
      d="M3 2h8l3 3v8a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"
      fill="currentColor"
      opacity="0.55"
    />
    <path d="M11 2v3h3" stroke="currentColor" strokeWidth="1" opacity="0.4" fill="none" />
    <line x1="5" y1="9" x2="11" y2="9" stroke="white" strokeWidth="0.9" opacity="0.7" />
    <line x1="5" y1="11" x2="9" y2="11" stroke="white" strokeWidth="0.9" opacity="0.7" />
  </svg>
);

export const TextIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <text x="8" y="12" fontSize="11" fontWeight="bold" fontFamily="Arial, sans-serif" fill="currentColor" opacity="0.6" textAnchor="middle">
      T
    </text>
  </svg>
);

export const AreaSelectIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <rect x="3" y="3" width="10" height="10" rx="1" stroke="currentColor" strokeWidth="1.1" strokeDasharray="2 1.5" opacity="0.55" fill="none" />
  </svg>
);

export const DrawIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <path
      d="M10.5 2.5l3 3L5 14l-3.5.5.5-3.5L10.5 2.5z"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.55"
      fill="none"
    />
    <line x1="9" y1="4" x2="12" y2="7" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
  </svg>
);

export const SearchDocIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <path
      d="M3 2h7l3 3v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"
      stroke="currentColor"
      strokeWidth="1.1"
      opacity="0.45"
      fill="none"
    />
    <path d="M10 2v3h3" stroke="currentColor" strokeWidth="1" opacity="0.35" fill="none" />
    <circle cx="6.5" cy="6.5" r="2.5" stroke="currentColor" strokeWidth="1" opacity="0.55" fill="none" />
    <line x1="8.2" y1="8.2" x2="10" y2="10" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.55" />
  </svg>
);

export const RightSidebarIcon: React.FC<IconProps> = ({ size = 16, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <rect x="2" y="2" width="12" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.1" opacity="0.5" fill="none" />
    <line x1="10" y1="2" x2="10" y2="14" stroke="currentColor" strokeWidth="1" opacity="0.45" />
    <line x1="11.5" y1="5" x2="13" y2="5" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" opacity="0.5" />
    <line x1="11.5" y1="8" x2="13" y2="8" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" opacity="0.5" />
    <line x1="11.5" y1="11" x2="13" y2="11" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" opacity="0.5" />
  </svg>
);

export const InfoSectionIcon: React.FC<IconProps> = ({ size = 14, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" className={className} style={style}>
    <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.1" opacity="0.5" fill="none" />
    <circle cx="7" cy="4.5" r="0.8" fill="currentColor" opacity="0.55" />
    <line x1="7" y1="6.5" x2="7" y2="10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.55" />
  </svg>
);

export const LibrariesSectionIcon: React.FC<IconProps> = ({ size = 14, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" className={className} style={style}>
    <path d="M1 12V6l3-1v7H1zM5 12V4.5l3-1v8.5H5zM9 12V3l3-1v10H9z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" opacity="0.5" fill="none" />
    <line x1="1" y1="12.5" x2="13" y2="12.5" stroke="currentColor" strokeWidth="1" opacity="0.4" />
  </svg>
);

export const LocateSectionIcon: React.FC<IconProps> = ({ size = 14, className = '', style }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" className={className} style={style}>
    <circle cx="7" cy="7" r="3" stroke="currentColor" strokeWidth="1.1" opacity="0.55" fill="none" />
    <line x1="7" y1="1" x2="7" y2="3.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
    <line x1="7" y1="10.5" x2="7" y2="13" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
    <line x1="1" y1="7" x2="3.5" y2="7" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
    <line x1="10.5" y1="7" x2="13" y2="7" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
  </svg>
);
