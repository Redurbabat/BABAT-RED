import { useState, useMemo, useCallback, useEffect } from 'react';
import type { Paper, Collection, SortField, SortState, Attachment, Note, LibraryTab } from './types/paper';
import { useCollectionFilter } from './hooks/useCollectionFilter';
import { TabBar, SettingsModal, DEFAULT_SETTINGS } from './components/TabBar';
import type { AppSettings } from './components/TabBar';
import { MenuBar } from './components/MenuBar';
import { PdfViewer } from './components/PdfViewer';
import { Toolbar } from './components/Toolbar';
import { StatusBar } from './components/StatusBar';
import { SplitPane } from './components/SplitPane';
import { LeftPane } from './components/LeftPane';
import { MiddlePane } from './components/MiddlePane';
import { RightPane } from './components/RightPane';
import { ContextMenu } from './components/ContextMenu';
import { BibliographyDialog } from './components/BibliographyDialog';
import rawData from './data.json';

const initialPapers = rawData as Paper[];

/* ------------------------------------------------------------------ */
/*  Static collection definitions                                       */
/* ------------------------------------------------------------------ */
const collections: Collection[] = [
  { id: 'my-library', name: 'My Library', icon: 'library' },
  {
    id: 'llm-alignment',
    name: 'LLM Alignment',
    icon: 'folder',
  },
  {
    id: 'diffusion-generative',
    name: 'Diffusion & Generative Models',
    icon: 'folder',
  },
  {
    id: 'graph-neural',
    name: 'Graph Neural Networks',
    icon: 'folder',
  },
  {
    id: 'multimodal',
    name: 'Multimodal Learning',
    icon: 'folder',
  },
  {
    id: 'efficient-inference',
    name: 'Efficient Inference & Quantization',
    icon: 'folder',
  },
  { id: 'publications', name: 'My Publications', icon: 'publications', isSystem: true },
  { id: 'duplicates', name: 'Duplicate Items', icon: 'duplicates', isSystem: true },
  { id: 'unfiled', name: 'Unfiled Items', icon: 'unfiled', isSystem: true },
  { id: 'trash', name: 'Trash', icon: 'trash', isSystem: true },
];

/* ------------------------------------------------------------------ */
/*  Helper: load state from localStorage                                */
/* ------------------------------------------------------------------ */
function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch { return fallback; }
}

/* ------------------------------------------------------------------ */
/*  Helper: map collection ID to collection name for filtering          */
/* ------------------------------------------------------------------ */
function getCollectionNameFromId(id: string): string | null {
  const map: Record<string, string> = {
    'llm-alignment': 'LLM Alignment',
    'diffusion-generative': 'Diffusion & Generative Models',
    'graph-neural': 'Graph Neural Networks',
    'multimodal': 'Multimodal Learning',
    'efficient-inference': 'Efficient Inference & Quantization',
  };
  return map[id] ?? null;
}

/* ================================================================== */
/*  App                                                               */
/* ================================================================== */
function App() {
  /* ---- Core data state ---- */
  const [papers, setPapers] = useState<Paper[]>(initialPapers);
  const [attachments, setAttachments] = useState<Attachment[]>(() => loadFromStorage('zotero-attachments', []));
  const [notes, setNotes] = useState<Note[]>(() => loadFromStorage('zotero-notes', []));
  const [trashedIds, setTrashedIds] = useState<string[]>(() => loadFromStorage('zotero-trash', []));

  /* ---- Selection & filter state ---- */
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>('my-library');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [anchorId, setAnchorId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTags, setActiveTags] = useState<string[]>([]);
  const [sortState, setSortState] = useState<SortState>({
    field: 'title',
    direction: 'asc',
  });

  /* ---- Tab management ---- */
  const [tabs, setTabs] = useState<LibraryTab[]>([
    { id: 'library', type: 'library', title: 'My Library' },
  ]);
  const [activeTabId, setActiveTabId] = useState('library');

  /* ---- Recently read tracking ---- */
  const [recentlyReadIds, setRecentlyReadIds] = useState<string[]>([]);

  /* ---- Custom user-created collections ---- */
  const [customCollections, setCustomCollections] = useState<Collection[]>(() => loadFromStorage('zotero-collections', []));

  /* ---- Note editing state ---- */
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  /* ---- Context menu state ---- */
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; paper: Paper } | null>(null);

  /* ---- Bibliography dialog state ---- */
  const [bibliographyOpen, setBibliographyOpen] = useState(false);

  /* ---- Settings state ---- */
  const [settings, setSettings] = useState<AppSettings>(() => loadFromStorage('zotero-settings', DEFAULT_SETTINGS));
  const [settingsOpen, setSettingsOpen] = useState(false);

  /* ---- Pane visibility (View menu toggles) ---- */
  const [leftPaneVisible, setLeftPaneVisible] = useState(true);
  const [rightPaneVisible, setRightPaneVisible] = useState(true);
  const [tagSelectorVisible, setTagSelectorVisible] = useState(true);

  /* ---- Apply theme from settings ---- */
  useEffect(() => {
    const scheme = settings.colorScheme;
    let resolved: 'light' | 'dark';
    if (scheme === 'dark') resolved = 'dark';
    else if (scheme === 'light') resolved = 'light';
    else {
      resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.dataset.theme = resolved;

    // Listen for OS theme changes when in auto mode
    if (scheme === 'auto') {
      const mql = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = (e: MediaQueryListEvent) => {
        document.documentElement.dataset.theme = e.matches ? 'dark' : 'light';
      };
      mql.addEventListener('change', handler);
      return () => mql.removeEventListener('change', handler);
    }
  }, [settings.colorScheme]);

  /* ---- Persist to localStorage ---- */
  useEffect(() => { localStorage.setItem('zotero-notes', JSON.stringify(notes)); }, [notes]);
  useEffect(() => { localStorage.setItem('zotero-attachments', JSON.stringify(attachments)); }, [attachments]);
  useEffect(() => { localStorage.setItem('zotero-collections', JSON.stringify(customCollections)); }, [customCollections]);
  useEffect(() => { localStorage.setItem('zotero-trash', JSON.stringify(trashedIds)); }, [trashedIds]);
  useEffect(() => { localStorage.setItem('zotero-settings', JSON.stringify(settings)); }, [settings]);

  /* ---- Restore file blob URLs from IndexedDB on mount ---- */
  useEffect(() => {
    async function restore() {
      const stored = loadFromStorage<Attachment[]>('zotero-attachments', []);
      if (stored.length === 0) return;
      const { getObjectUrl } = await import('./lib/indexeddb');
      const restored = await Promise.all(
        stored.map(async (att) => {
          if (att.contentType === 'pdf' || att.contentType === 'file' || att.contentType === 'link') {
            const url = await getObjectUrl(att.id);
            return url ? { ...att, url } : att;
          }
          return att;
        })
      );
      setAttachments(restored);
    }
    restore();
  }, []);

  /* ---- Derived: all collections (static + custom) ---- */
  const allCollections = useMemo(
    () => [...collections, ...customCollections],
    [customCollections]
  );

  /* ---- Derived: category tags from paper tags (arXiv-style) ---- */
  const categoryTags = useMemo(() => {
    const cats = new Set<string>();
    papers.forEach((p) => {
      p.tags.forEach((tag) => {
        if (tag.includes(' - ') || tag.startsWith('cs.') || tag.startsWith('stat.')) {
          cats.add(tag);
        }
      });
    });
    return Array.from(cats).sort();
  }, [papers]);

  /* ---- Derived: current collection name for TabBar ---- */
  const currentCollectionName = useMemo(() => {
    const col = allCollections.find((c) => c.id === selectedCollectionId);
    return col?.name ?? 'My Library';
  }, [allCollections, selectedCollectionId]);

  /* ---- Filtering with recently-read support ---- */
  const collectionFilteredPapers = useCollectionFilter({
    papers,
    selectedCollectionId:
      selectedCollectionId === 'recently-read' ? 'my-library' : selectedCollectionId,
    activeTags,
    searchQuery,
    sortState,
  });

  // Exclude trashed items unless viewing Trash; apply recently-read filter
  const filteredPapers = useMemo(() => {
    let result = collectionFilteredPapers;
    if (selectedCollectionId === 'recently-read') {
      result = result.filter((p) => recentlyReadIds.includes(p.id));
    }
    if (selectedCollectionId !== 'trash') {
      result = result.filter((p) => !trashedIds.includes(p.id));
    } else {
      result = papers.filter((p) => trashedIds.includes(p.id));
    }
    return result;
  }, [collectionFilteredPapers, selectedCollectionId, recentlyReadIds, trashedIds, papers]);

  /* ---- Derived: selected paper (active/focused item drives right pane) ---- */
  const selectedPaper = useMemo(
    () => papers.find((p) => p.id === activeId) ?? null,
    [papers, activeId]
  );

  /* ---- Derived: related papers (same collection) ---- */
  const relatedPapers = useMemo(() => {
    if (!selectedPaper) return [];
    return papers.filter(
      (p) =>
        p.id !== selectedPaper.id &&
        p.collections.some((c) => selectedPaper.collections.includes(c))
    );
  }, [papers, selectedPaper]);

  /* ---- Derived: active PDF tab ---- */
  const activePdfTab = useMemo(
    () => tabs.find((t) => t.id === activeTabId && t.type === 'pdf'),
    [tabs, activeTabId]
  );

  /* ================================================================== */
  /*  Event Handlers                                                    */
  /* ================================================================== */

  /* ---- Sort ---- */
  const handleSort = useCallback((field: SortField) => {
    setSortState((prev) => ({
      field,
      direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  }, []);

  /* ---- Tag toggle ---- */
  const handleToggleTag = useCallback((tag: string) => {
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }, []);

  /* ---- Collection selection ---- */
  const handleSelectCollection = useCallback((id: string) => {
    setSelectedCollectionId(id);
    setSelectedIds([]);
    setAnchorId(null);
    setActiveId(null);
  }, []);

  /* ---- Paper selection with multi-select support (Shift/Cmd/Ctrl) ---- */
  const handleSelectPaper = useCallback((id: string, e?: React.MouseEvent) => {
    if (e?.shiftKey && anchorId) {
      // Shift-click: select range from anchor to clicked item
      const anchorIndex = filteredPapers.findIndex(p => p.id === anchorId);
      const clickedIndex = filteredPapers.findIndex(p => p.id === id);
      if (anchorIndex !== -1 && clickedIndex !== -1) {
        const start = Math.min(anchorIndex, clickedIndex);
        const end = Math.max(anchorIndex, clickedIndex);
        const rangeIds = filteredPapers.slice(start, end + 1).map(p => p.id);
        setSelectedIds(rangeIds);
        setActiveId(id);
      }
    } else if (e?.metaKey || e?.ctrlKey) {
      // Cmd/Ctrl click: toggle
      setSelectedIds(prev =>
        prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
      );
      setActiveId(id);
      if (!anchorId) setAnchorId(id);
    } else {
      // Plain click: single select
      setSelectedIds([id]);
      setAnchorId(id);
      setActiveId(id);
    }
  }, [anchorId, filteredPapers]);

  /* ---- Tab: open PDF ---- */
  const handleOpenPdf = useCallback(
    (paperId: string, pdfUrl: string, title: string) => {
      const existingTab = tabs.find((t) => t.paperId === paperId);
      if (existingTab) {
        setActiveTabId(existingTab.id);
      } else {
        const newTab: LibraryTab = {
          id: `pdf-${paperId}-${Date.now()}`,
          type: 'pdf',
          title: title.slice(0, 40) + (title.length > 40 ? '...' : ''),
          paperId,
          pdfUrl,
        };
        setTabs((prev) => [...prev, newTab]);
        setActiveTabId(newTab.id);
      }
      // Track recently read
      setRecentlyReadIds((prev) => {
        const filtered = prev.filter((id) => id !== paperId);
        return [paperId, ...filtered].slice(0, 50); // keep last 50
      });
    },
    [tabs]
  );

  /* ---- Tab: close tab ---- */
  const handleCloseTab = useCallback(
    (tabId: string) => {
      setTabs((prev) => {
        const filtered = prev.filter((t) => t.id !== tabId);
        // If closing active tab, switch to library
        if (tabId === activeTabId) {
          setActiveTabId('library');
        }
        return filtered;
      });
    },
    [activeTabId]
  );

  /* ---- Tab: switch tab ---- */
  const handleSwitchTab = useCallback((tabId: string) => {
    setActiveTabId(tabId);
  }, []);

  /* ---- Toolbar: new item (adds to current collection) ---- */
  const handleNewItem = useCallback(
    (item: Paper) => {
      // Add to current collection
      const collectionName = getCollectionNameFromId(selectedCollectionId);
      if (collectionName && !item.collections.includes(collectionName)) {
        item = { ...item, collections: [...item.collections, collectionName] };
      }
      setPapers((prev) => [item, ...prev]);
      setSelectedIds([item.id]);
      setAnchorId(item.id);
      setActiveId(item.id);
    },
    [selectedCollectionId]
  );

  /* ---- Toolbar: add attachment ---- */
  const handleAddAttachment = useCallback((attachment: Attachment) => {
    setAttachments((prev) => [...prev, attachment]);
  }, []);

  /* ---- Toolbar: new note ---- */
  const handleNewNote = useCallback((note: Note) => {
    setNotes((prev) => [...prev, note]);
    setEditingNoteId(note.id);
  }, []);

  /* ---- Note editing ---- */
  const handleEditNote = useCallback((noteId: string) => {
    setEditingNoteId(noteId);
  }, []);

  const handleDeleteNote = useCallback((noteId: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
    setEditingNoteId((prev) => (prev === noteId ? null : prev));
  }, []);

  const handleUpdateNoteContent = useCallback((noteId: string, content: string) => {
    setNotes((prev) => prev.map((n) => {
      if (n.id !== noteId) return n;
      // Auto-generate title from first ~40 chars of content
      const textContent = content.replace(/<[^>]*>/g, '').trim();
      const title = textContent.slice(0, 40) + (textContent.length > 40 ? '...' : '') || 'New Note';
      return { ...n, content, title };
    }));
  }, []);

  /* ---- Create custom collection ---- */
  const handleCreateCollection = useCallback(() => {
    const name = prompt('Enter collection name:');
    if (name && name.trim()) {
      const newCol: Collection = {
        id: `custom-${Date.now()}`,
        name: name.trim(),
        icon: 'folder',
      };
      setCustomCollections((prev) => [...prev, newCol]);
    }
  }, []);

  /* ---- Open snapshot in new tab ---- */
  const handleOpenSnapshot = useCallback((url: string) => {
    window.open(url, '_blank');
  }, []);

  /* ---- Context menu handlers ---- */
  const handleContextMenu = useCallback((paper: Paper, x: number, y: number) => {
    setContextMenu({ x, y, paper });
  }, []);

  const handleCloseContextMenu = useCallback(() => {
    setContextMenu(null);
  }, []);

  const handleAddToCollection = useCallback((paperId: string, collectionName: string) => {
    setPapers((prev) =>
      prev.map((p) =>
        p.id === paperId && !p.collections.includes(collectionName)
          ? { ...p, collections: [...p.collections, collectionName] }
          : p
      )
    );
  }, []);

  const handleRemoveFromCollection = useCallback((paperId: string, collectionName: string) => {
    setPapers((prev) =>
      prev.map((p) =>
        p.id === paperId
          ? { ...p, collections: p.collections.filter((c) => c !== collectionName) }
          : p
      )
    );
  }, []);

  const handleDuplicateItem = useCallback((paper: Paper) => {
    const copy: Paper = {
      ...paper,
      id: `${paper.id}-copy-${Date.now()}`,
      title: `${paper.title} (copy)`,
      dateAdded: new Date().toISOString(),
    };
    setPapers((prev) => [copy, ...prev]);
  }, []);

  const handleDeleteItem = useCallback((paperId: string) => {
    setTrashedIds((prev) => [...prev, paperId]);
    setSelectedIds(prev => prev.filter(id => id !== paperId));
    setActiveId(current => current === paperId ? null : current);
    setAnchorId(current => current === paperId ? null : current);
  }, []);

  const handleShowInLibrary = useCallback((paperId: string) => {
    setActiveId(paperId);
    setSelectedIds([paperId]);
    setAnchorId(paperId);
    // Scroll into view would need a ref, but selection is enough
  }, []);

  /* ---- Bibliography & export handlers ---- */
  const handleExportItem = useCallback((_paper: Paper) => {
    setBibliographyOpen(true);
  }, []);

  const handleBibliography = useCallback((_papers: Paper[]) => {
    setBibliographyOpen(true);
  }, []);

  const handleGenerateReport = useCallback((papers: Paper[]) => {
    // Open a new window with a printable HTML report
    const reportWindow = window.open('', '_blank');
    if (!reportWindow) return;
    const html = papers.map(p => `
      <div style="margin-bottom:30px;font-family:Georgia,serif;">
        <h2 style="font-size:18px;margin-bottom:8px;">${p.title}</h2>
        <p style="color:var(--text-muted);font-size:13px;">${p.authors.join(', ')} &middot; ${p.year}</p>
        <p style="font-size:12px;color:var(--text-muted);">${p.venue} &middot; ${p.identifier}</p>
        <hr style="border:none;border-top:1px solid var(--border);margin:10px 0;"/>
        <p style="font-size:13px;line-height:1.6;">${p.abstract}</p>
      </div>
    `).join('<hr style="margin:20px 0;"/>');
    reportWindow.document.write(`
      <html><head><title>Report</title></head>
      <body style="max-width:800px;margin:40px auto;padding:0 20px;">${html}</body></html>
    `);
    reportWindow.document.close();
  }, []);

  /* ---- Menu bar handlers ---- */
  const handleMenuNewItem = useCallback(() => {
    const now = new Date().toISOString();
    const newPaper: Paper = {
      id: `item-${Date.now()}`,
      type: 'journal-article',
      title: '',
      authors: [],
      year: 0,
      venue: '',
      identifier: '',
      url: '',
      abstract: '',
      tags: [],
      collections: [],
      dateAdded: now,
      dateModified: now,
    } as Paper;
    handleNewItem(newPaper);
  }, [handleNewItem]);

  const handleMenuNewNote = useCallback(() => {
    if (!activeId) return;
    const newNote: Note = {
      id: `note-${Date.now()}`,
      parentId: activeId,
      title: 'New Note',
      content: '',
      dateAdded: new Date().toISOString(),
    };
    handleNewNote(newNote);
  }, [activeId, handleNewNote]);

  const handleMenuFind = useCallback(() => {
    // Focus search input would need a ref; for now just a no-op
  }, []);

  const handleMenuToggleLeftPane = useCallback(() => {
    setLeftPaneVisible(prev => !prev);
  }, []);

  const handleMenuToggleRightPane = useCallback(() => {
    setRightPaneVisible(prev => !prev);
  }, []);

  const handleMenuToggleTagSelector = useCallback(() => {
    // Tag selector toggle - no-op since tag selector is always shown
  }, []);

  const handleMenuRecentlyRead = useCallback(() => {
    setSelectedCollectionId('recently-read');
  }, []);

  /* ---- RightPane: field change — ALL fields are editable ---- */
  const handleFieldChange = useCallback(
    (field: string, value: string) => {
      if (!activeId) return;
      setPapers((prev) =>
        prev.map((p) => {
          if (p.id !== activeId) return p;
          const updates: Record<string, unknown> = {};
          if (field === 'title') updates.title = value;
          if (field === 'venue') updates.venue = value;
          if (field === 'categories') updates.tags = value.split(',').map((t) => t.trim()).filter(Boolean);
          if (field === 'identifier' || field === 'doi' || field === 'archiveId') updates.identifier = value;
          if (field === 'year' || field === 'date') {
            const n = parseInt(value, 10);
            if (!isNaN(n)) updates.year = n;
          }
          if (field === 'url') updates.url = value;
          if (field === 'extra') updates.identifier = value; // store in identifier for simplicity
          if (field === 'authors') {
            updates.authors = value.split(/,\s*and\s*|,\s*/).map((a) => a.trim()).filter(Boolean);
          }
          if (field === 'language') updates.venue = value; // store in venue as fallback
          if (field === 'repository') updates.venue = value; // store in venue as fallback
          if (field === 'libraryCatalog') updates.url = value; // store in url as fallback
          if (field === 'abstract') updates.abstract = value;
          return { ...p, ...updates, dateModified: new Date().toISOString() };
        })
      );
    },
    [activeId]
  );

  /* ================================================================== */
  /*  Render                                                            */
  /* ================================================================== */
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        overflow: 'hidden',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        background: 'var(--bg)',
      }}
    >
      {/* ---- Menu Bar ---- */}
      <MenuBar
        onNewItem={handleMenuNewItem}
        onNewNote={handleMenuNewNote}
        onNewCollection={handleCreateCollection}
        onImport={() => alert('Import functionality would open here.')}
        onExportLibrary={() => setBibliographyOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onFind={handleMenuFind}
        onToggleLeftPane={handleMenuToggleLeftPane}
        onToggleRightPane={handleMenuToggleRightPane}
        onToggleTagSelector={handleMenuToggleTagSelector}
        onRecentlyRead={handleMenuRecentlyRead}
        onCreateBibliography={() => setBibliographyOpen(true)}
        onGenerateReport={() => handleGenerateReport(filteredPapers)}
      />

      {/* ---- Tab Bar ---- */}
      <TabBar
        tabs={tabs}
        activeTabId={activeTabId}
        onSwitchTab={handleSwitchTab}
        onCloseTab={handleCloseTab}
        currentCollectionName={currentCollectionName}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* ---- Toolbar ---- */}
      <Toolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedPaperId={activeId}
        onNewItem={handleNewItem}
        onAddAttachment={handleAddAttachment}
        onNewNote={handleNewNote}
        currentCollectionId={selectedCollectionId}
      />

      {/* ---- Main Content Area ---- */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex' }}>
        {activePdfTab ? (
          /* PDF Viewer replaces the SplitPane when a PDF tab is active */
          <PdfViewer
            pdfUrl={activePdfTab.pdfUrl!}
            title={activePdfTab.title}
            onClose={() => handleCloseTab(activePdfTab.id)}
            paperId={activePdfTab.paperId!}
          />
        ) : (
          /* Three-pane split layout (Library view) */
          <SplitPane direction="horizontal" sizes={leftPaneVisible && rightPaneVisible ? [18, 50, 32] : leftPaneVisible ? [25, 75, 0] : rightPaneVisible ? [0, 68, 32] : [0, 100, 0]} minSize={100}>
            {/* Left Pane - Collection Tree + Tags */}
            {leftPaneVisible && (
              <LeftPane
                collections={allCollections}
                papers={papers}
                selectedCollectionId={selectedCollectionId}
                onSelectCollection={handleSelectCollection}
                activeTags={activeTags}
                onToggleTag={handleToggleTag}
                recentlyReadIds={recentlyReadIds}
                categoryTags={categoryTags}
                onCreateCollection={handleCreateCollection}
                tagSelectorVisible={tagSelectorVisible}
              />
            )}

            {/* Middle Pane - Item List */}
            <MiddlePane
              papers={filteredPapers}
              activeId={activeId}
              selectedIds={selectedIds}
              anchorId={anchorId}
              onSelectPaper={handleSelectPaper}
              onOpenPdf={handleOpenPdf}
              onOpenSnapshot={handleOpenSnapshot}
              sortState={sortState}
              onSort={handleSort}
              notes={notes}
              attachments={attachments}
              onContextMenu={handleContextMenu}
            />

            {/* Right Pane - Item Details */}
            {rightPaneVisible && (
              <RightPane
                paper={selectedPaper}
                relatedPapers={relatedPapers}
                notes={notes}
                attachments={attachments}
                onFieldChange={handleFieldChange}
                onAddNote={handleNewNote}
                onOpenPdf={handleOpenPdf}
                onOpenSnapshot={handleOpenSnapshot}
                editingNoteId={editingNoteId}
                onEditNote={handleEditNote}
                onUpdateNoteContent={handleUpdateNoteContent}
                onDeleteNote={handleDeleteNote}
              />
            )}
          </SplitPane>
        )}
      </div>

      {/* ---- Context Menu ---- */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          paper={contextMenu.paper}
          collections={allCollections.filter((c) => !c.isSystem && c.icon === 'folder')}
          currentCollectionId={selectedCollectionId}
          onClose={handleCloseContextMenu}
          onOpenPdf={handleOpenPdf}
          onOpenSnapshot={handleOpenSnapshot}
          onAddNote={handleNewNote}
          onAddAttachment={handleAddAttachment}
          onAddToCollection={handleAddToCollection}
          onRemoveFromCollection={handleRemoveFromCollection}
          onDuplicateItem={handleDuplicateItem}
          onDeleteItem={handleDeleteItem}
          onExportItem={handleExportItem}
          onBibliography={handleBibliography}
          onGenerateReport={handleGenerateReport}
          onShowInLibrary={handleShowInLibrary}
        />
      )}

      {/* ---- Bibliography Dialog ---- */}
      {bibliographyOpen && (
        <BibliographyDialog
          papers={papers}
          selectedPaperIds={selectedIds.length > 0 ? selectedIds : activeId ? [activeId] : []}
          onClose={() => setBibliographyOpen(false)}
        />
      )}

      {/* ---- Settings Modal ---- */}
      {settingsOpen && (
        <SettingsModal
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          settings={settings}
          onSettingsChange={setSettings}
        />
      )}

      {/* ---- Status Bar ---- */}
      <StatusBar itemCount={filteredPapers.length} />
    </div>
  );
}

export { App };
export default App;
