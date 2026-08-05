import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { Paper, PaperType, Attachment, Note } from '../types/paper';
import {
  PagePlusIcon,
  MagicWandIcon,
  PaperclipPlusIcon,
  NotePlusIcon,
  SearchIcon,
  ChevronDownIcon,
} from './Icons';

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
/* ------------------------------------------------------------------ */
function getCollectionNameFromId(id: string): string | undefined {
  const map: Record<string, string> = {
    'llm-alignment': 'LLM Alignment',
    'diffusion-generative': 'Diffusion & Generative Models',
    'graph-neural': 'Graph Neural Networks',
    'multimodal': 'Multimodal Learning',
    'efficient-inference': 'Efficient Inference & Quantization',
  };
  return map[id];
}

/* ------------------------------------------------------------------ */
/*  Item type list (Zotero order)                                      */
/* ------------------------------------------------------------------ */
const ITEM_TYPES: { label: string; value: PaperType }[] = [
  { label: 'Newspaper Article', value: 'newspaper-article' },
  { label: 'Journal Article', value: 'journal-article' },
  { label: 'Book', value: 'book' },
  { label: 'Book Section', value: 'book-section' },
  { label: 'Document', value: 'document' },
  { label: 'Encyclopedia Article', value: 'encyclopedia-article' },
  { label: 'Report', value: 'report' },
  { label: 'Standard', value: 'standard' },
  { label: 'Podcast', value: 'podcast' },
  { label: 'Blog Post', value: 'blog-post' },
  { label: 'Dictionary Entry', value: 'dictionary-entry' },
  { label: 'Map', value: 'map' },
  { label: 'TV Broadcast', value: 'tv-broadcast' },
  { label: 'Radio Broadcast', value: 'radio-broadcast' },
  { label: 'Film', value: 'film' },
  { label: 'Email', value: 'email' },
  { label: 'Bill', value: 'bill' },
  { label: 'Case', value: 'case' },
  { label: 'Statute', value: 'statute' },
  { label: 'Hearing', value: 'hearing' },
  { label: 'Interview', value: 'interview' },
  { label: 'Conference Paper', value: 'conference-paper' },
  { label: 'Instant Message', value: 'instant-message' },
  { label: 'Forum Post', value: 'forum-post' },
  { label: 'Software', value: 'software' },
  { label: 'Video Recording', value: 'video-recording' },
  { label: 'Manuscript', value: 'manuscript' },
  { label: 'Dataset', value: 'dataset' },
];

/* ------------------------------------------------------------------ */
/*  Attachment menu items                                               */
/* ------------------------------------------------------------------ */
const ATTACHMENT_MENU = [
  { label: 'Add File…', action: 'add-file' as const },
  { label: 'Add Link to File…', action: 'add-link' as const },
  { label: '——', action: 'divider' as const },
  { label: 'Attach File…', action: 'attach-file' as const },
  { label: 'Attach Link to File…', action: 'attach-link' as const },
  { label: 'Attach Web Link…', action: 'attach-web' as const },
];

/* ------------------------------------------------------------------ */
/*  Note menu items                                                     */
/* ------------------------------------------------------------------ */
const NOTE_MENU = [
  { label: 'New Standalone Note', action: 'standalone' as const },
  { label: 'New Item Note', action: 'item-note' as const },
];

/* ------------------------------------------------------------------ */
/*  Props                                                               */
/* ------------------------------------------------------------------ */
interface ToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedPaperId: string | null;
  onNewItem: (item: Paper) => void;
  onAddAttachment: (attachment: Attachment) => void;
  onNewNote: (note: Note) => void;
  currentCollectionId: string;
}

/* ------------------------------------------------------------------ */
/*  Component                                                           */
/* ------------------------------------------------------------------ */
export const Toolbar: React.FC<ToolbarProps> = ({
  searchQuery,
  onSearchChange,
  selectedPaperId,
  onNewItem,
  onAddAttachment,
  onNewNote,
  currentCollectionId,
}) => {
  /* ---- dropdown open states ---- */
  const [openDropdown, setOpenDropdown] = useState<'new-item' | 'identifier' | 'attachment' | 'note' | null>(null);

  /* ---- identifier popover state ---- */
  const [identifierInput, setIdentifierInput] = useState('');
  const [identifierLoading, setIdentifierLoading] = useState(false);
  const [identifierError, setIdentifierError] = useState('');

  /* ---- refs for click-outside and file input ---- */
  const toolbarRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pendingFileAction = useRef<'add-file' | 'add-link' | 'attach-file' | 'attach-link'>('add-file');

  /* ---- close dropdown on click outside ---- */
  useEffect(() => {
    if (!openDropdown) return;
    const handler = (e: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [openDropdown]);

  /* ---- helper: close all ---- */
  const closeAll = useCallback(() => setOpenDropdown(null), []);

  /* ---- toggle dropdown ---- */
  const toggle = useCallback(
    (name: typeof openDropdown) => {
      setIdentifierError('');
      setOpenDropdown((prev) => (prev === name ? null : name));
    },
    []
  );

  /* ================================================================== */
  /*  (a) New Item handlers — creates a BLANK item, user fills it in    */
  /* ================================================================== */
  const handleCreateNewItem = useCallback(
    (type: PaperType) => {
      const now = new Date().toISOString();
      const newItem: Paper = {
        id: `item-${Date.now()}`,
        type,
        title: '',
        authors: [],
        year: 0,
        venue: '',
        volume: '',
        issue: '',
        pages: '',
        identifier: '',
        url: '',
        abstract: '',
        tags: [],
        collections: [getCollectionNameFromId(currentCollectionId)].filter(Boolean) as string[],
        dateAdded: now,
        dateModified: now,
      } as Paper;

      onNewItem(newItem);
      closeAll();
    },
    [currentCollectionId, onNewItem, closeAll]
  );

  /* ================================================================== */
  /*  (b) Add by Identifier — REAL arXiv fetch                           */
  /* ================================================================== */
  const handleIdentifierSubmit = useCallback(async () => {
    const raw = identifierInput.trim();
    if (!raw) return;

    setIdentifierLoading(true);
    setIdentifierError('');

    try {
      // Parse input: strip "arXiv:" prefix, extract the ID
      let arxivId = raw;
      const arxivMatch = raw.match(/(?:arxiv[\s.:]*)(\d+\.\d+(?:v\d+)?)/i);
      if (arxivMatch) {
        arxivId = arxivMatch[1];
      } else {
        // Try extracting just the ID portion
        const idMatch = raw.match(/(\d+\.\d+(?:v\d+)?)/);
        if (idMatch) arxivId = idMatch[1];
      }

      // Fetch from arXiv API
      const response = await fetch(
        `https://export.arxiv.org/api/query?id_list=${arxivId}`
      );
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const xmlText = await response.text();

      // Parse Atom XML
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlText, 'application/xml');

      // Check for API error
      const errorEl = xmlDoc.querySelector('error');
      if (errorEl) {
        throw new Error(errorEl.textContent || 'arXiv API error');
      }

      const entry = xmlDoc.querySelector('entry');
      if (!entry) {
        throw new Error('No paper found for this identifier');
      }

      const title = entry.querySelector('title')?.textContent?.trim() || 'Untitled';
      const authors = Array.from(entry.querySelectorAll('author name')).map(
        (n) => n.textContent || ''
      ).filter(Boolean);
      const published = entry.querySelector('published')?.textContent;
      const year = published ? new Date(published).getFullYear() : new Date().getFullYear();
      const abstract = entry.querySelector('summary')?.textContent?.trim() || '';
      const categories = Array.from(entry.querySelectorAll('category')).map(
        (c) => c.getAttribute('term') || ''
      ).filter(Boolean);

      const cleanId = arxivId.replace(/v\d+$/, ''); // strip version suffix

      const paper: Paper = {
        id: `paper-${Date.now()}`,
        type: 'preprint',
        title,
        authors,
        year,
        venue: 'arXiv',
        identifier: `arXiv:${cleanId}`,
        url: `https://arxiv.org/abs/${cleanId}`,
        abstract,
        tags: categories,
        collections: [currentCollectionId],
        dateAdded: new Date().toISOString(),
      };

      onNewItem(paper);
      setIdentifierInput('');
      closeAll();
    } catch (err) {
      setIdentifierError(err instanceof Error ? err.message : 'Failed to fetch paper');
    } finally {
      setIdentifierLoading(false);
    }
  }, [identifierInput, currentCollectionId, onNewItem, closeAll]);

  /* ================================================================== */
  /*  (c) Add Attachment handlers                                        */
  /* ================================================================== */
  const handleAttachmentMenuClick = useCallback(
    (action: string) => {
      if (action === 'attach-web') {
        const url = prompt('Enter URL:');
        if (url) {
          onAddAttachment({
            id: `att-${Date.now()}`,
            parentId: selectedPaperId || undefined,
            title: url,
            url,
            contentType: 'web-link',
            dateAdded: new Date().toISOString(),
          });
        }
        closeAll();
        return;
      }

      if (
        action === 'add-file' ||
        action === 'add-link' ||
        action === 'attach-file' ||
        action === 'attach-link'
      ) {
        pendingFileAction.current = action as typeof pendingFileAction.current;
        fileInputRef.current?.click();
        closeAll();
      }
    },
    [selectedPaperId, onAddAttachment, closeAll]
  );

  const handleFileSelected = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!selectedPaperId) {
        alert('Please select an item first.');
        e.target.value = '';
        return;
      }

      const action = pendingFileAction.current;
      const isLink = action === 'add-link' || action === 'attach-link';

      const attachment: Attachment = {
        id: `att-${Date.now()}`,
        parentId: selectedPaperId, // ALWAYS attach to selected paper
        title: file.name,
        url: URL.createObjectURL(file),
        contentType: file.type === 'application/pdf' ? 'pdf' : isLink ? 'link' : 'file',
        dateAdded: new Date().toISOString(),
      };

      // Store the actual file blob in IndexedDB for persistence
      import('../lib/indexeddb').then(({ storeFile }) => {
        storeFile(attachment.id, file).catch(console.error);
      });

      onAddAttachment(attachment);
      e.target.value = '';
    },
    [selectedPaperId, onAddAttachment]
  );

  /* ================================================================== */
  /*  (d) New Note handlers                                              */
  /* ================================================================== */
  const handleNewNote = useCallback(
    (mode: 'standalone' | 'item-note') => {
      if (mode === 'item-note' && !selectedPaperId) {
        alert('Please select an item first.');
        closeAll();
        return;
      }

      const title = prompt('Note title:', 'New Note');
      if (title === null) {
        closeAll();
        return;
      }

      const content = prompt('Note content:', '');
      if (content === null) {
        closeAll();
        return;
      }

      const note: Note = {
        id: `note-${Date.now()}`,
        parentId: mode === 'item-note' ? selectedPaperId! : undefined,
        title: title || 'New Note',
        content: content || '',
        dateAdded: new Date().toISOString(),
      };

      onNewNote(note);
      closeAll();
    },
    [selectedPaperId, onNewNote, closeAll]
  );

  /* ================================================================== */
  /*  Shared dropdown styles                                             */
  /* ================================================================== */
  const dropdownStyle: React.CSSProperties = {
    position: 'absolute',
    top: '100%',
    left: 0,
    marginTop: 2,
    background: 'var(--panel)',
    border: '1px solid var(--border)',
    borderRadius: 3,
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    zIndex: 100,
    minWidth: 180,
    maxHeight: 320,
    overflowY: 'auto',
    fontSize: 12,
  };

  const menuItemStyle: React.CSSProperties = {
    padding: '6px 12px',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    color: 'var(--text)',
    fontFamily: 'inherit',
  };

  const dividerStyle: React.CSSProperties = {
    height: 1,
    background: 'var(--border)',
    margin: '4px 0',
  };

  /* ================================================================== */
  /*  Render                                                              */
  /* ================================================================== */
  return (
    <div
      ref={toolbarRef}
      style={{
        height: 36,
        background: 'var(--bg)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 8px',
        flexShrink: 0,
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontSize: 12,
        position: 'relative',
      }}
    >
      {/* ---- hidden file input ---- */}
      <input
        ref={fileInputRef}
        type="file"
        style={{ display: 'none' }}
        onChange={handleFileSelected}
      />

      {/* ================================================================ */}
      {/*  Left: icon buttons                                               */}
      {/* ================================================================ */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>

        {/* ---- (a) New Item ---- */}
        <div style={{ position: 'relative' }}>
          <button
            title="New Item"
            onClick={() => toggle('new-item')}
            style={iconButtonStyle}
          >
            <span style={{ display: 'flex', alignItems: 'center' }}>
              <PagePlusIcon size={16} />
            </span>
            <ChevronDownIcon size={8} />
          </button>

          {openDropdown === 'new-item' && (
            <div style={dropdownStyle}>
              {ITEM_TYPES.map((it) => (
                <div
                  key={it.value}
                  style={menuItemStyle}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.backgroundColor = 'var(--row-hover)';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.backgroundColor = 'transparent';
                  }}
                  onClick={() => handleCreateNewItem(it.value)}
                >
                  {it.label}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ---- (b) Add by Identifier ---- */}
        <div style={{ position: 'relative' }}>
          <button
            title="Add by Identifier"
            onClick={() => toggle('identifier')}
            style={iconButtonStyle}
          >
            <span style={{ display: 'flex', alignItems: 'center' }}>
              <MagicWandIcon size={16} />
            </span>
            <ChevronDownIcon size={8} />
          </button>

          {openDropdown === 'identifier' && (
            <div style={{ ...dropdownStyle, minWidth: 260, padding: 10 }}>
              <div style={{ marginBottom: 6, color: 'var(--text-muted)', fontWeight: 600 }}>
                Add by Identifier
              </div>
              <input
                type="text"
                placeholder="Enter DOIs, ISBNs, PMIDs, arXiv IDs…"
                value={identifierInput}
                onChange={(e) => {
                  setIdentifierInput(e.target.value);
                  setIdentifierError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleIdentifierSubmit();
                }}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '5px 8px',
                  border: '1px solid var(--border)',
                  borderRadius: 3,
                  fontSize: 12,
                  fontFamily: 'inherit',
                  outline: 'none',
                  marginBottom: 8,
                }}
                autoFocus
              />
              {identifierError && (
                <div
                  style={{
                    color: 'var(--text)',
                    fontSize: 11,
                    marginBottom: 8,
                    padding: '4px 6px',
                    background: 'var(--panel-alt)',
                    borderRadius: 3,
                    border: '1px solid var(--border)',
                  }}
                >
                  {identifierError}
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  onClick={handleIdentifierSubmit}
                  disabled={identifierLoading}
                  style={{
                    padding: '4px 14px',
                    fontSize: 12,
                    fontFamily: 'inherit',
                    border: '1px solid var(--border)',
                    borderRadius: 3,
                    background: identifierLoading ? 'var(--toolbar-bg)' : 'linear-gradient(to bottom, var(--panel), var(--toolbar-bg))',
                    cursor: identifierLoading ? 'wait' : 'pointer',
                    color: 'var(--text)',
                  }}
                >
                  {identifierLoading ? 'Adding…' : 'Add'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ---- (c) Add Attachment ---- */}
        <div style={{ position: 'relative' }}>
          <button
            title="Add Attachment"
            onClick={() => toggle('attachment')}
            style={iconButtonStyle}
          >
            <span style={{ display: 'flex', alignItems: 'center' }}>
              <PaperclipPlusIcon size={16} />
            </span>
            <ChevronDownIcon size={8} />
          </button>

          {openDropdown === 'attachment' && (
            <div style={dropdownStyle}>
              {ATTACHMENT_MENU.map((item, idx) =>
                item.action === 'divider' ? (
                  <div key={idx} style={dividerStyle} />
                ) : (
                  <div
                    key={item.action}
                    style={menuItemStyle}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLDivElement).style.backgroundColor = 'var(--row-hover)';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLDivElement).style.backgroundColor = 'transparent';
                    }}
                    onClick={() => handleAttachmentMenuClick(item.action)}
                  >
                    {item.label}
                  </div>
                )
              )}
            </div>
          )}
        </div>

        {/* ---- (d) New Note ---- */}
        <div style={{ position: 'relative' }}>
          <button
            title="New Note"
            onClick={() => toggle('note')}
            style={iconButtonStyle}
          >
            <span style={{ display: 'flex', alignItems: 'center' }}>
              <NotePlusIcon size={16} />
            </span>
            <ChevronDownIcon size={8} />
          </button>

          {openDropdown === 'note' && (
            <div style={dropdownStyle}>
              {NOTE_MENU.map((item) => (
                <div
                  key={item.action}
                  style={menuItemStyle}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.backgroundColor = 'var(--row-hover)';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.backgroundColor = 'transparent';
                  }}
                  onClick={() => handleNewNote(item.action)}
                >
                  {item.label}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ================================================================ */}
      {/*  Spacer                                                            */}
      {/* ================================================================ */}
      <div style={{ flex: 1 }} />

      {/* ================================================================ */}
      {/*  Right: Search box                                                 */}
      {/* ================================================================ */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 6,
            top: '50%',
            transform: 'translateY(-50%)',
            pointerEvents: 'none',
            color: 'var(--text-muted)',
          }}
        >
          <SearchIcon size={13} />
        </div>
        <input
          type="text"
          placeholder="All Fields & Tags"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          style={{
            width: 200,
            height: 24,
            padding: '2px 8px 2px 22px',
            border: '1px solid var(--border)',
            borderRadius: 3,
            background: 'var(--panel)',
            fontSize: 12,
            color: 'var(--text)',
            outline: 'none',
            fontFamily: 'inherit',
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = 'var(--accent)';
            e.currentTarget.style.boxShadow = '0 0 0 1px var(--accent)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = 'var(--border)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Icon button shared style                                            */
/* ------------------------------------------------------------------ */
const iconButtonStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 1,
  padding: '4px 6px',
  border: '1px solid transparent',
  borderRadius: 3,
  background: 'transparent',
  cursor: 'pointer',
  color: 'var(--text-muted)',
  fontFamily: 'inherit',
  fontSize: 12,
  lineHeight: 1,
  transition: 'border-color 0.12s, background 0.12s',
};
