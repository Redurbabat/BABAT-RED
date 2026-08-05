import React, { useState, useRef, useEffect, useCallback } from 'react';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface MenuBarProps {
  onNewItem?: () => void;
  onNewNote?: () => void;
  onNewCollection?: () => void;
  onImport?: () => void;
  onExportLibrary?: () => void;
  onOpenSettings?: () => void;
  onFind?: () => void;
  onToggleLeftPane?: () => void;
  onToggleRightPane?: () => void;
  onToggleTagSelector?: () => void;
  onRecentlyRead?: () => void;
  onCreateBibliography?: () => void;
  onGenerateReport?: () => void;
}

/* ------------------------------------------------------------------ */
/*  Menu data structures                                               */
/* ------------------------------------------------------------------ */

interface MenuItem {
  label: string;
  action?: () => void;
  separator?: boolean;
  submenu?: MenuItem[];
  shortcut?: string;
}

interface MenuDef {
  label: string;
  items: MenuItem[];
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const MenuBar: React.FC<MenuBarProps> = ({
  onNewItem,
  onNewNote,
  onNewCollection,
  onImport,
  onExportLibrary,
  onOpenSettings,
  onFind,
  onToggleLeftPane,
  onToggleRightPane,
  onToggleTagSelector,
  onRecentlyRead,
  onCreateBibliography,
  onGenerateReport,
}) => {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  /* Close on outside click or Escape */
  useEffect(() => {
    if (!openMenu) return;

    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };

    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [openMenu]);

  const handleMenuClick = useCallback((label: string) => {
    setOpenMenu((prev) => (prev === label ? null : label));
  }, []);

  const handleItemClick = useCallback((item: MenuItem) => {
    if (item.action) {
      item.action();
    }
    setOpenMenu(null);
  }, []);

  /* ---- Menu definitions ---- */
  const menus: MenuDef[] = [
    {
      label: 'File',
      items: [
        {
          label: 'New Item',
          submenu: [
            { label: 'Journal Article', action: onNewItem },
            { label: 'Book', action: onNewItem },
            { label: 'Book Section', action: onNewItem },
            { label: 'Conference Paper', action: onNewItem },
            { label: 'Report', action: onNewItem },
            { label: 'Thesis', action: onNewItem },
            { label: 'Web Page', action: onNewItem },
          ],
        },
        { label: 'New Note', action: onNewNote },
        { label: 'New Collection…', action: onNewCollection },
        { separator: true, label: '' },
        { label: 'Import…', action: onImport },
        { label: 'Export Library…', action: onExportLibrary },
        { separator: true, label: '' },
        { label: 'Settings…', action: onOpenSettings, shortcut: 'Ctrl+,' },
      ],
    },
    {
      label: 'Edit',
      items: [
        { label: 'Undo', shortcut: 'Ctrl+Z' },
        { label: 'Redo', shortcut: 'Ctrl+Shift+Z' },
        { separator: true, label: '' },
        { label: 'Cut', shortcut: 'Ctrl+X' },
        { label: 'Copy', shortcut: 'Ctrl+C' },
        { label: 'Paste', shortcut: 'Ctrl+V' },
        { label: 'Select All', shortcut: 'Ctrl+A' },
        { separator: true, label: '' },
        { label: 'Find', action: onFind, shortcut: 'Ctrl+F' },
      ],
    },
    {
      label: 'View',
      items: [
        {
          label: 'Layout',
          submenu: [
            { label: 'Left Pane', action: onToggleLeftPane },
            { label: 'Right Pane', action: onToggleRightPane },
          ],
        },
        { separator: true, label: '' },
        { label: 'Show/Hide Tag Selector', action: onToggleTagSelector },
        { separator: true, label: '' },
        { label: 'Recently Read', action: onRecentlyRead },
      ],
    },
    {
      label: 'Tools',
      items: [
        { label: 'Create Bibliography…', action: onCreateBibliography },
        { label: 'Generate Report…', action: onGenerateReport },
        { separator: true, label: '' },
        { label: 'Settings…', action: onOpenSettings },
      ],
    },
    {
      label: 'Window',
      items: [
        { label: 'Minimize', shortcut: 'Ctrl+M' },
        { label: 'Zoom' },
        { separator: true, label: '' },
        { label: 'Bring All to Front' },
      ],
    },
    {
      label: 'Help',
      items: [
        {
          label: 'Zotero Documentation',
          action: () => window.open('https://www.zotero.org/support', '_blank'),
        },
        { separator: true, label: '' },
        { label: 'About Zotero' },
      ],
    },
  ];

  /* ---- Render helpers ---- */
  const renderMenuItem = (item: MenuItem, depth: number = 0): React.ReactNode => {
    if (item.separator) {
      return (
        <div
          key={`sep-${depth}-${Math.random()}`}
          style={{
            height: 1,
            background: 'var(--border)',
            margin: '3px 8px',
          }}
        />
      );
    }

    const hasSubmenu = item.submenu && item.submenu.length > 0;

    return (
      <div
        key={item.label + depth}
        style={{ position: 'relative' }}
        className="menu-bar-item-wrapper"
      >
        <div
          onClick={(e) => {
            e.stopPropagation();
            if (!hasSubmenu) handleItemClick(item);
          }}
          style={{
            padding: '5px 14px',
            fontSize: 12,
            cursor: hasSubmenu ? 'default' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
            whiteSpace: 'nowrap',
            color: item.action || hasSubmenu ? 'var(--text)' : 'var(--text-muted)',
          }}
          onMouseEnter={(e) => {
            if (item.action || hasSubmenu) {
              e.currentTarget.style.background = 'var(--row-hover)';
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
          }}
        >
          <span>{item.label}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {item.shortcut && (
              <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 12 }}>{item.shortcut}</span>
            )}
            {hasSubmenu && (
              <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 4 }}>▸</span>
            )}
          </span>
        </div>

        {/* Submenu dropdown */}
        {hasSubmenu && item.submenu && (
          <div
            style={{
              position: 'absolute',
              left: '100%',
              top: -2,
              background: 'var(--panel)',
              border: '1px solid var(--border)',
              boxShadow: '2px 2px 8px rgba(0,0,0,0.15)',
              minWidth: 160,
              padding: '4px 0',
              zIndex: 30002,
            }}
          >
            {item.submenu.map((subItem) => renderMenuItem(subItem, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      ref={menuRef}
      style={{
        height: 24,
        background: 'var(--toolbar-bg)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 8px',
        gap: 0,
        flexShrink: 0,
        userSelect: 'none',
        zIndex: 30000,
      }}
    >
      {menus.map((menu) => {
        const isOpen = openMenu === menu.label;
        return (
          <div
            key={menu.label}
            ref={(el) => { itemRefs.current[menu.label] = el; }}
            style={{ position: 'relative' }}
          >
            {/* Menu label */}
            <div
              onClick={() => handleMenuClick(menu.label)}
              style={{
                padding: '3px 10px',
                fontSize: 12,
                cursor: 'pointer',
                background: isOpen ? 'var(--row-hover)' : 'transparent',
                fontWeight: 400,
                color: 'var(--text)',
                borderRadius: 0,
              }}
              onMouseEnter={(e) => {
                if (isOpen) return;
                e.currentTarget.style.background = 'var(--row-hover)';
              }}
              onMouseLeave={(e) => {
                if (isOpen) return;
                e.currentTarget.style.background = 'transparent';
              }}
            >
              {menu.label}
            </div>

            {/* Dropdown */}
            {isOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  background: 'var(--panel)',
                  border: '1px solid var(--border)',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  minWidth: 180,
                  padding: '4px 0',
                  zIndex: 30001,
                }}
              >
                {menu.items.map((item, idx) => (
                  <React.Fragment key={idx}>
                    {renderMenuItem(item)}
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default MenuBar;
