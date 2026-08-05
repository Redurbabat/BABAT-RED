import React, { useEffect, useRef, useState, useCallback } from 'react';
import type { Paper, Collection, Note, Attachment } from '../types/paper';
import { pdfUrl, absUrl } from '../lib/arxiv';

export interface ContextMenuProps {
  x: number;
  y: number;
  paper: Paper;
  collections: Collection[];
  currentCollectionId: string;
  onClose: () => void;
  onOpenPdf: (paperId: string, pdfUrl: string, title: string) => void;
  onOpenSnapshot?: (url: string) => void;
  onAddNote: (note: Note) => void;
  onAddAttachment: (attachment: Attachment) => void;
  onAddToCollection: (paperId: string, collectionName: string) => void;
  onRemoveFromCollection: (paperId: string, collectionName: string) => void;
  onDuplicateItem: (paper: Paper) => void;
  onDeleteItem: (paperId: string) => void;
  onExportItem: (paper: Paper) => void;
  onBibliography: (papers: Paper[]) => void;
  onGenerateReport: (papers: Paper[]) => void;
  onShowInLibrary: (paperId: string) => void;
}

/* ------------------------------------------------------------------ */
/*  MenuItem sub-component                                             */
/* ------------------------------------------------------------------ */

interface MenuItemProps {
  label: string;
  icon?: React.ReactNode;
  shortcut?: string;
  disabled?: boolean;
  onClick?: () => void;
  onMouseEnter?: () => void;
  hasSubmenu?: boolean;
}

const menuItemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  padding: '5px 12px',
  fontSize: 12,
  cursor: 'pointer',
  userSelect: 'none',
  gap: 6,
};

const MenuItem: React.FC<MenuItemProps> = ({
  label,
  icon,
  shortcut,
  disabled = false,
  onClick,
  onMouseEnter,
  hasSubmenu = false,
}) => {
  return (
    <div
      style={{
        ...menuItemStyle,
        color: disabled ? 'var(--text-muted)' : 'var(--text)',
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? 'default' : 'pointer',
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled && onClick) onClick();
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={() => {}}
      onMouseOver={(e) => {
        if (!disabled) {
          (e.currentTarget as HTMLDivElement).style.backgroundColor = 'var(--row-hover)';
        }
      }}
      onMouseOut={(e) => {
        (e.currentTarget as HTMLDivElement).style.backgroundColor = 'transparent';
      }}
    >
      <span style={{ width: 20, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {icon}
      </span>
      <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {label}
      </span>
      {shortcut && (
        <span style={{ color: 'var(--text-muted)', fontSize: 11, marginLeft: 16, whiteSpace: 'nowrap' }}>
          {shortcut}
        </span>
      )}
      {hasSubmenu && (
        <span style={{ color: 'var(--text-muted)', fontSize: 11, marginLeft: 8 }}>&#9654;</span>
      )}
    </div>
  );
};

const Separator: React.FC = () => (
  <div style={{ height: 1, backgroundColor: 'var(--border)', margin: '3px 8px' }} />
);

/* ------------------------------------------------------------------ */
/*  Submenu component                                                  */
/* ------------------------------------------------------------------ */

interface SubmenuProps {
  items: { label: string; onClick: () => void; icon?: React.ReactNode }[];
}

const Submenu: React.FC<SubmenuProps> = ({ items }) => {
  return (
    <div
      style={{
        position: 'absolute',
        left: '100%',
        top: -4,
        backgroundColor: 'var(--panel)',
        border: '1px solid var(--border)',
        borderRadius: 4,
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        minWidth: 180,
        zIndex: 10001,
        padding: '4px 0',
      }}
    >
      {items.map((item, idx) => (
        <MenuItem
          key={idx}
          label={item.label}
          icon={item.icon}
          onClick={item.onClick}
        />
      ))}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  ContextMenu component                                              */
/* ------------------------------------------------------------------ */

export const ContextMenu: React.FC<ContextMenuProps> = ({
  x,
  y,
  paper,
  collections,
  currentCollectionId,
  onClose,
  onOpenPdf,
  onOpenSnapshot: _,
  onAddNote,
  onAddAttachment,
  onAddToCollection,
  onRemoveFromCollection,
  onDuplicateItem,
  onDeleteItem,
  onExportItem,
  onBibliography,
  onGenerateReport,
  onShowInLibrary,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);

  /* Close on outside click */
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose]);

  /* Close on Escape */
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  /* Adjust position to stay within viewport */
  const adjustPos = useCallback(() => {
    let adjustedX = x;
    let adjustedY = y;
    if (menuRef.current) {
      const rect = menuRef.current.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (rect.right > vw) adjustedX = vw - rect.width - 8;
      if (rect.bottom > vh) adjustedY = vh - rect.height - 8;
      if (adjustedX < 0) adjustedX = 8;
      if (adjustedY < 0) adjustedY = 8;
    }
    return { adjustedX, adjustedY };
  }, [x, y]);

  const { adjustedX, adjustedY } = adjustPos();

  /* Helper: create a blank note */
  const handleAddNote = () => {
    const note: Note = {
      id: `note-${Date.now()}`,
      title: `Note on ${paper.title.slice(0, 40)}`,
      content: '',
      dateAdded: new Date().toISOString(),
      parentId: paper.id,
    };
    onAddNote(note);
    onClose();
  };

  /* Helper: create note from abstract */
  const handleAddNoteFromAnnotation = () => {
    const note: Note = {
      id: `note-${Date.now()}`,
      title: `Note on ${paper.title.slice(0, 40)}`,
      content: paper.abstract || '',
      dateAdded: new Date().toISOString(),
      parentId: paper.id,
    };
    onAddNote(note);
    onClose();
  };

  /* Helper: handle file attachment */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const attachment: Attachment = {
        id: `att-${Date.now()}`,
        title: file.name,
        url: URL.createObjectURL(file),
        contentType: 'file',
        parentId: paper.id,
        dateAdded: new Date().toISOString(),
      };
      onAddAttachment(attachment);
    }
    onClose();
  };

  /* Helper: attach web link */
  const handleAttachWebLink = () => {
    const url = prompt('Enter URL:');
    if (url) {
      const attachment: Attachment = {
        id: `att-${Date.now()}`,
        title: url,
        url,
        contentType: 'web-link',
        parentId: paper.id,
        dateAdded: new Date().toISOString(),
      };
      onAddAttachment(attachment);
    }
    onClose();
  };

  /* User collections (non-system) */
  const userCollections = collections.filter((c) => !c.isSystem);

  /* Check if current collection is a user collection */
  const currentCollection = collections.find((c) => c.id === currentCollectionId);
  const isUserCollection = currentCollection && !currentCollection.isSystem;

  /* Folder icon SVG */
  const folderIcon = (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  );

  const pdfIcon = (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d93025" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14,2 14,8 20,8" />
    </svg>
  );

  const linkIcon = (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1a73e8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );

  const noteIcon = (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f9ab00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );

  const attachIcon = (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  );

  const duplicateIcon = (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );

  const deleteIcon = (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d93025" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3,6 5,6 21,6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );

  const exportIcon = (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7,10 12,15 17,10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );

  const bibIcon = (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );

  const reportIcon = (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14,2 14,8 20,8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10,9 9,9 8,9" />
    </svg>
  );

  const finderIcon = (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <line x1="3" y1="9" x2="21" y2="9" />
      <line x1="9" y1="21" x2="9" y2="9" />
    </svg>
  );

  const libraryIcon = (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );

  return (
    <div
      ref={menuRef}
      style={{
        position: 'fixed',
        left: adjustedX,
        top: adjustedY,
        backgroundColor: 'var(--panel)',
        border: '1px solid var(--border)',
        borderRadius: 4,
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        zIndex: 10000,
        minWidth: 220,
        fontSize: 12,
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        padding: '4px 0',
      }}
    >
      {/* Hidden file input for Add File */}
      <input
        ref={fileInputRef}
        type="file"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      {/* ===== Top group: Open / View ===== */}
      <MenuItem
        label="Open PDF in New Tab"
        icon={pdfIcon}
        shortcut="Ctrl+Shift+O"
        onClick={() => {
          onOpenPdf(paper.id, pdfUrl(paper), paper.title);
          onClose();
        }}
      />
      <MenuItem
        label="Open PDF in New Window"
        icon={pdfIcon}
        onClick={() => {
          window.open(pdfUrl(paper), '_blank');
          onClose();
        }}
      />
      <MenuItem
        label="View Online"
        icon={linkIcon}
        onClick={() => {
          window.open(absUrl(paper), '_blank');
          onClose();
        }}
      />
      <MenuItem label="Show in Finder" icon={finderIcon} disabled />
      <MenuItem
        label="Show in Library"
        icon={libraryIcon}
        onClick={() => {
          onShowInLibrary(paper.id);
          onClose();
        }}
      />

      <Separator />

      {/* ===== Note group ===== */}
      <MenuItem label="Add Note" icon={noteIcon} onClick={handleAddNote} />
      <MenuItem
        label="Add Note from Annotation"
        icon={noteIcon}
        onClick={handleAddNoteFromAnnotation}
      />

      <Separator />

      {/* ===== Attachment submenu ===== */}
      <div
        style={{ position: 'relative' }}
        onMouseEnter={() => setActiveSubmenu('attachment')}
        onMouseLeave={() => setActiveSubmenu(null)}
      >
        <MenuItem
          label="Add Attachment"
          icon={attachIcon}
          hasSubmenu
          onClick={() => {}}
        />
        {activeSubmenu === 'attachment' && (
          <Submenu
            items={[
              {
                label: 'Add File…',
                onClick: () => fileInputRef.current?.click(),
                icon: (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
                    <polyline points="13,2 13,9 20,9" />
                  </svg>
                ),
              },
              {
                label: 'Attach Web Link…',
                onClick: handleAttachWebLink,
                icon: linkIcon,
              },
            ]}
          />
        )}
      </div>

      <Separator />

      {/* ===== Collection submenu ===== */}
      <div
        style={{ position: 'relative' }}
        onMouseEnter={() => setActiveSubmenu('collection')}
        onMouseLeave={() => setActiveSubmenu(null)}
      >
        <MenuItem
          label="Add to Collection"
          icon={folderIcon}
          hasSubmenu
          onClick={() => {}}
        />
        {activeSubmenu === 'collection' && (
          <Submenu
            items={userCollections.map((col) => ({
              label: col.name,
              onClick: () => {
                onAddToCollection(paper.id, col.name);
                onClose();
              },
              icon: folderIcon,
            }))}
          />
        )}
      </div>

      {isUserCollection && (
        <MenuItem
          label="Remove Item from Collection"
          icon={deleteIcon}
          onClick={() => {
            if (currentCollection) {
              onRemoveFromCollection(paper.id, currentCollection.name);
            }
            onClose();
          }}
        />
      )}

      <Separator />

      {/* ===== Action group ===== */}
      <MenuItem
        label="Duplicate Item"
        icon={duplicateIcon}
        onClick={() => {
          onDuplicateItem(paper);
          onClose();
        }}
      />
      <MenuItem
        label="Delete Item…"
        icon={deleteIcon}
        onClick={() => {
          if (confirm('Move to Trash?')) {
            onDeleteItem(paper.id);
          }
          onClose();
        }}
      />

      <Separator />

      {/* ===== Export group ===== */}
      <MenuItem
        label="Export Item…"
        icon={exportIcon}
        onClick={() => {
          onExportItem(paper);
          onClose();
        }}
      />
      <MenuItem
        label="Create Bibliography from Item(s)…"
        icon={bibIcon}
        onClick={() => {
          onBibliography([paper]);
          onClose();
        }}
      />
      <MenuItem
        label="Generate Report…"
        icon={reportIcon}
        onClick={() => {
          onGenerateReport([paper]);
          onClose();
        }}
      />
    </div>
  );
};

export default ContextMenu;
