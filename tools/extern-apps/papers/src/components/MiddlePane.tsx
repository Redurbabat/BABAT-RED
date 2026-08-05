import React, { useState, useCallback, useRef } from 'react';
import type { Paper, SortField, SortState, Note, Attachment } from '../types/paper';
import { pdfUrl, absUrl } from '../lib/arxiv';
import {
  JournalArticleIcon,
  ConferencePaperIcon,
  PreprintIcon,
  AttachmentIcon,
  SortAscIcon,
  SortDescIcon,
  DisclosureTriangleIcon,
  PdfIcon,
  SnapshotIcon,
  NoteIcon,
} from './Icons';

interface MiddlePaneProps {
  papers: Paper[];
  activeId: string | null;        // The "focused" item (drives right pane)
  selectedIds: string[];          // ALL selected items
  anchorId?: string | null;
  onSelectPaper: (id: string, e?: React.MouseEvent) => void;
  onOpenPdf: (paperId: string, pdfUrl: string, title: string) => void;
  onOpenSnapshot: (url: string) => void;
  sortState: SortState;
  onSort: (field: SortField) => void;
  notes?: Note[];
  attachments?: Attachment[];
  onContextMenu?: (paper: Paper, x: number, y: number) => void;
}

const typeIconMap: Record<string, React.FC<{ size?: number; className?: string; style?: React.CSSProperties }>> = {
  'journal-article': JournalArticleIcon,
  'conference-paper': ConferencePaperIcon,
  'preprint': PreprintIcon,
};

const typeLabels: Record<string, string> = {
  'journal-article': 'Journal Article',
  'conference-paper': 'Conference Paper',
  'preprint': 'Preprint',
};

function getCreatorLabel(authors: string[]): string {
  if (authors.length === 0) return '';
  if (authors.length === 1) return authors[0];
  if (authors.length === 2) return `${authors[0]} and ${authors[1]}`;
  return `${authors[0]} et al.`;
}

function getPaperComment(paper: Paper): string | undefined {
  if ('comment' in paper) {
    return (paper as any).comment;
  }
  return undefined;
}

function truncateText(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen) + '\u2026';
}

/* ================================================================== */
/*  Memoized PaperRow — only re-renders when selection state changes  */
/* ================================================================== */
interface PaperRowProps {
  paper: Paper;
  index: number;
  isActive: boolean;
  isSelected: boolean;
  expanded: boolean;
  onSelectPaper: (id: string, e?: React.MouseEvent) => void;
  onOpenPdf: (paperId: string, pdfUrl: string, title: string) => void;
  onContextMenu?: (paper: Paper, x: number, y: number) => void;
  onTriangleClick: (paperId: string, e: React.MouseEvent) => void;
  renderChildRows: (paper: Paper, isActive: boolean) => React.ReactNode;
}

const PaperRow = React.memo<PaperRowProps>(
  ({
    paper,
    index,
    isActive,
    isSelected,
    expanded,
    onSelectPaper,
    onOpenPdf,
    onContextMenu,
    onTriangleClick,
    renderChildRows,
  }) => {
    const lastClickRef = useRef<{ id: string; time: number } | null>(null);
    const IconComponent = typeIconMap[paper.type] ?? ConferencePaperIcon;
    const isEven = index % 2 === 0;

    // Compute CSS class for row state
    const rowClass = [
      'zotero-row',
      isActive ? 'zotero-active' : isSelected ? 'zotero-selected' : isEven ? 'zotero-even' : '',
    ].filter(Boolean).join(' ');

    const handleRowClick = useCallback(
      (e: React.MouseEvent) => {
        // Pass event for multi-select detection (Shift/Cmd/Ctrl)
        onSelectPaper(paper.id, e);

        // Check for double-click (within 300ms)
        const now = Date.now();
        if (
          lastClickRef.current &&
          lastClickRef.current.id === paper.id &&
          now - lastClickRef.current.time < 300
        ) {
          // Double-click: open PDF
          e.preventDefault();
          lastClickRef.current = null;
          const pUrl = pdfUrl(paper);
          onOpenPdf(paper.id, pUrl, paper.title);
          return;
        }
        lastClickRef.current = { id: paper.id, time: now };
      },
      [paper, onSelectPaper, onOpenPdf]
    );

    return (
      <React.Fragment>
        {/* Main paper row */}
        <div
          className={rowClass}
          onClick={handleRowClick}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onContextMenu?.(paper, e.clientX, e.clientY);
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            height: 24,
            fontSize: 12,
            cursor: 'pointer',
            userSelect: 'none',
            transition: 'background 0.05s',
          }}
        >
          {/* Disclosure triangle */}
          <div
            style={{
              width: 20,
              paddingLeft: 4,
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onClick={(e) => onTriangleClick(paper.id, e)}
            title={expanded ? 'Collapse' : 'Expand'}
          >
            <DisclosureTriangleIcon
              size={10}
              expanded={expanded}
              style={{
                color: isActive ? 'var(--selected-text)' : 'var(--text-muted)',
                opacity: isActive ? 0.9 : 0.6,
                cursor: 'pointer',
              }}
            />
          </div>

          {/* Type icon */}
          <div
            style={{
              width: 28,
              paddingLeft: 6,
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
            }}
            title={typeLabels[paper.type] ?? paper.type}
          >
            <IconComponent
              size={14}
              style={{
                color: isActive ? 'var(--selected-text)' : 'var(--text-muted)',
                opacity: isActive ? 1 : 0.7,
              }}
            />
          </div>

          {/* Title */}
          <div
            style={{
              flex: 1,
              minWidth: 0,
              paddingRight: 6,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontWeight: 400,
              color: isActive ? 'var(--selected-text)' : 'var(--text)',
            }}
            title={paper.title}
          >
            {paper.title}
          </div>

          {/* Creator */}
          <div
            style={{
              width: 140,
              paddingRight: 6,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              color: isActive ? 'rgba(255,255,255,0.9)' : 'var(--text-muted)',
            }}
            title={paper.authors.join(', ')}
          >
            {getCreatorLabel(paper.authors)}
          </div>

          {/* Year */}
          <div
            style={{
              width: 50,
              paddingRight: 6,
              flexShrink: 0,
              color: isActive ? 'rgba(255,255,255,0.9)' : 'var(--text-muted)',
            }}
          >
            {paper.year}
          </div>

          {/* Attachment dot */}
          <div
            style={{
              width: 24,
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {paper.url && (
              <AttachmentIcon
                size={8}
                style={{
                  color: isActive ? 'var(--selected-text)' : 'var(--accent)',
                  opacity: isActive ? 0.9 : 0.6,
                }}
              />
            )}
          </div>
        </div>

        {/* Child rows (shown when expanded) */}
        {expanded && renderChildRows(paper, isActive)}
      </React.Fragment>
    );
  },
  (prev, next) => {
    // Custom comparison: only re-render when these specific props change
    return (
      prev.paper.id === next.paper.id &&
      prev.isActive === next.isActive &&
      prev.isSelected === next.isSelected &&
      prev.expanded === next.expanded &&
      prev.index === next.index
    );
  }
);

PaperRow.displayName = 'PaperRow';

/* ================================================================== */
/*  MiddlePane                                                        */
/* ================================================================== */
export const MiddlePane: React.FC<MiddlePaneProps> = ({
  papers,
  activeId,
  selectedIds,
  anchorId: _anchorId,
  onSelectPaper,
  onOpenPdf,
  onOpenSnapshot,
  sortState,
  onSort,
  notes = [],
  attachments = [],
  onContextMenu,
}) => {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const toggleExpanded = useCallback((paperId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(paperId)) {
        next.delete(paperId);
      } else {
        next.add(paperId);
      }
      return next;
    });
  }, []);

  const isExpanded = useCallback(
    (paperId: string) => expandedIds.has(paperId),
    [expandedIds]
  );

  const handleTriangleClick = useCallback(
    (paperId: string, e: React.MouseEvent) => {
      e.stopPropagation();
      toggleExpanded(paperId);
    },
    [toggleExpanded]
  );

  /* ---- Keyboard navigation ---- */
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (papers.length === 0) return;
    const currentIndex = papers.findIndex((p) => p.id === activeId);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = currentIndex < papers.length - 1 ? currentIndex + 1 : 0;
      const nextPaper = papers[nextIndex];
      onSelectPaper(nextPaper.id);
      // Auto-expand on keyboard navigation
      setExpandedIds((prev) => {
        const next = new Set(prev);
        next.add(nextPaper.id);
        return next;
      });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = currentIndex > 0 ? currentIndex - 1 : papers.length - 1;
      const prevPaper = papers[prevIndex];
      onSelectPaper(prevPaper.id);
      // Auto-expand on keyboard navigation
      setExpandedIds((prev) => {
        const next = new Set(prev);
        next.add(prevPaper.id);
        return next;
      });
    }
  }, [papers, activeId, onSelectPaper]);

  const handlePdfClick = useCallback(
    (paper: Paper, e: React.MouseEvent) => {
      e.stopPropagation();
      const pUrl = pdfUrl(paper);
      onOpenPdf(paper.id, pUrl, paper.title);
    },
    [onOpenPdf]
  );

  const handleSnapshotClick = useCallback(
    (paper: Paper, e: React.MouseEvent) => {
      e.stopPropagation();
      onOpenSnapshot(absUrl(paper));
    },
    [onOpenSnapshot]
  );

  const renderSortIndicator = (field: SortField) => {
    if (sortState.field !== field) return null;
    return sortState.direction === 'asc' ? (
      <SortAscIcon size={8} />
    ) : (
      <SortDescIcon size={8} />
    );
  };

  const headerStyle = useCallback((
    field: SortField | null,
    width: string,
    paddingLeft: number
  ): React.CSSProperties => ({
    width,
    paddingLeft,
    paddingRight: 4,
    height: 26,
    borderBottom: '1px solid var(--border)',
    background: 'var(--panel)',
    fontSize: 11,
    fontWeight: 600,
    color: 'var(--text-muted)',
    display: 'flex',
    alignItems: 'center',
    cursor: field ? 'pointer' : 'default',
    userSelect: 'none',
    whiteSpace: 'nowrap',
    flexShrink: 0,
  }), []);

  /* ---- Child rows (memoized per paper) ---- */
  const renderChildRows = useCallback((paper: Paper, isActive: boolean) => {
    const comment = getPaperComment(paper);
    const paperNotes = notes.filter(n => n.parentId === paper.id);
    const paperAttachments = attachments.filter(a => a.parentId === paper.id);

    return (
      <>
        {/* Comment row */}
        {comment && (
          <div
            className="zotero-child-row"
            style={{
              display: 'flex',
              alignItems: 'center',
              height: 22,
              paddingLeft: 28,
              background: isActive ? 'var(--accent)' : 'var(--panel-alt)',
              color: isActive ? 'rgba(255,255,255,0.85)' : 'var(--text-muted)',
              fontSize: 11,
              userSelect: 'none',
              cursor: 'default',
            }}
          >
            <div style={{ width: 20, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <NoteIcon size={14} style={{ color: isActive ? 'rgba(255,255,255,0.85)' : 'var(--text-muted)' }} />
            </div>
            <div
              style={{
                flex: 1,
                minWidth: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                paddingRight: 6,
              }}
              title={`Comment: ${comment}`}
            >
              Comment: {truncateText(comment, 60)}
            </div>
          </div>
        )}

        {/* Preprint PDF row */}
        <div
          className="zotero-child-row zotero-child-clickable"
          onClick={(e) => handlePdfClick(paper, e)}
          style={{
            display: 'flex',
            alignItems: 'center',
            height: 22,
            paddingLeft: 28,
            background: isActive ? 'var(--accent)' : 'var(--panel-alt)',
            color: isActive ? 'rgba(255,255,255,0.9)' : 'var(--text-muted)',
            fontSize: 11,
            userSelect: 'none',
            cursor: 'pointer',
          }}
        >
          <div style={{ width: 20, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <PdfIcon size={14} style={{ color: isActive ? 'rgba(255,255,255,0.9)' : '#d93025' }} />
          </div>
          <div
            style={{
              flex: 1,
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              paddingRight: 6,
              textDecoration: 'inherit',
            }}
            title={`Open PDF: ${paper.title}`}
          >
            Preprint PDF
          </div>
        </div>

        {/* Snapshot row */}
        <div
          className="zotero-child-row zotero-child-clickable"
          onClick={(e) => handleSnapshotClick(paper, e)}
          style={{
            display: 'flex',
            alignItems: 'center',
            height: 22,
            paddingLeft: 28,
            background: isActive ? 'var(--accent)' : 'var(--panel-alt)',
            color: isActive ? 'rgba(255,255,255,0.9)' : 'var(--text-muted)',
            fontSize: 11,
            userSelect: 'none',
            cursor: 'pointer',
          }}
        >
          <div style={{ width: 20, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <SnapshotIcon size={14} style={{ color: isActive ? 'rgba(255,255,255,0.9)' : 'var(--accent)' }} />
          </div>
          <div
            style={{
              flex: 1,
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              paddingRight: 6,
            }}
            title={`Open snapshot: ${absUrl(paper)}`}
          >
            Snapshot
          </div>
        </div>

        {/* Attachment rows */}
        {paperAttachments.map(att => (
          <div
            key={att.id}
            className="zotero-child-row zotero-child-clickable"
            onClick={(e) => {
              e.stopPropagation();
              if (att.contentType === 'pdf') {
                onOpenPdf(paper.id, att.url, att.title);
              } else if (att.contentType === 'file') {
                window.open(att.url);
              } else if (att.contentType === 'snapshot' || att.contentType === 'link' || att.contentType === 'web-link') {
                window.open(att.url, '_blank');
              } else {
                window.open(att.url, '_blank');
              }
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              height: 22,
              paddingLeft: 28,
              background: isActive ? 'var(--accent)' : 'var(--panel-alt)',
              color: isActive ? 'rgba(255,255,255,0.9)' : 'var(--text-muted)',
              fontSize: 11,
              userSelect: 'none',
              cursor: 'pointer',
            }}
          >
            <div style={{ width: 20, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {att.contentType === 'pdf' ? (
                <PdfIcon size={14} style={{ color: isActive ? 'rgba(255,255,255,0.9)' : '#d93025' }} />
              ) : att.contentType === 'snapshot' ? (
                <SnapshotIcon size={14} style={{ color: isActive ? 'rgba(255,255,255,0.9)' : 'var(--accent)' }} />
              ) : (
                <span style={{ fontSize: 12, color: isActive ? 'rgba(255,255,255,0.9)' : 'var(--text-muted)' }}>&#128206;</span>
              )}
            </div>
            <div
              style={{
                flex: 1,
                minWidth: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                paddingRight: 6,
              }}
              title={att.title}
            >
              {att.title}
            </div>
          </div>
        ))}

        {/* Note rows */}
        {paperNotes.map(note => (
          <div
            key={note.id}
            className="zotero-child-row zotero-child-clickable"
            onClick={(e) => { e.stopPropagation(); onSelectPaper(note.id); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              height: 22,
              paddingLeft: 28,
              background: isActive ? 'var(--accent)' : 'var(--panel-alt)',
              color: isActive ? 'rgba(255,255,255,0.85)' : 'var(--text-muted)',
              fontSize: 11,
              userSelect: 'none',
              cursor: 'pointer',
            }}
          >
            <div style={{ width: 20, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <NoteIcon size={14} style={{ color: isActive ? 'rgba(255,255,255,0.85)' : 'var(--text-muted)' }} />
            </div>
            <div style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: 6 }}>
              {note.title || 'New Note'}
            </div>
          </div>
        ))}
      </>
    );
  }, [notes, attachments, handlePdfClick, handleSnapshotClick, onOpenPdf, onSelectPaper]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: 'var(--panel)',
        overflow: 'hidden',
      }}
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      {/* CSS for hover and selection states — no JS re-render on hover */}
      <style>{`
        .zotero-row {
          transition: background 0.05s;
        }
        .zotero-row.zotero-even {
          background: var(--panel);
        }
        .zotero-row:hover {
          background: var(--row-hover) !important;
        }
        .zotero-row.zotero-selected {
          background: var(--row-hover) !important;
        }
        .zotero-row.zotero-active {
          background: var(--selected) !important;
          color: var(--selected-text) !important;
        }
        .zotero-row.zotero-active:hover {
          background: var(--selected) !important;
        }
        .zotero-child-row {
          transition: background 0.05s;
        }
        .zotero-child-clickable:hover {
          background: var(--row-hover) !important;
        }
      `}</style>

      {/* Column Headers */}
      <div style={{ display: 'flex', flexShrink: 0, overflow: 'hidden' }}>
        {/* Disclosure triangle header */}
        <div style={headerStyle(null, '20px', 4)}>
          {/* Expand/collapse column - no text */}
        </div>
        {/* Type icon header */}
        <div style={headerStyle(null, '28px', 6)} title="Item Type">
          {/* Type icon column - no text */}
        </div>
        <div
          style={{ ...headerStyle('title', 'auto', 6), flex: 1 }}
          onClick={() => onSort('title')}
        >
          <span style={{ flex: 1 }}>Title</span>
          {renderSortIndicator('title')}
        </div>
        <div
          style={headerStyle('creator', '140px', 6)}
          onClick={() => onSort('creator')}
        >
          <span style={{ flex: 1 }}>Creator</span>
          {renderSortIndicator('creator')}
        </div>
        <div
          style={headerStyle('year', '50px', 6)}
          onClick={() => onSort('year')}
        >
          <span style={{ flex: 1 }}>Year</span>
          {renderSortIndicator('year')}
        </div>
        <div style={{ ...headerStyle(null, '24px', 0), borderRight: 'none' }}>
          {/* Attachment column */}
        </div>
      </div>

      {/* Paper rows */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          outline: 'none',
        }}
      >
        {papers.length === 0 ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: 100,
              fontSize: 13,
              color: 'var(--text-muted)',
            }}
          >
            No items in this view
          </div>
        ) : (
          papers.map((paper, index) => {
            const isActive = paper.id === activeId;
            const isSelected = selectedIds.includes(paper.id);
            const expanded = isExpanded(paper.id);

            return (
              <PaperRow
                key={paper.id}
                paper={paper}
                index={index}
                isActive={isActive}
                isSelected={isSelected}
                expanded={expanded}
                onSelectPaper={onSelectPaper}
                onOpenPdf={onOpenPdf}
                onContextMenu={onContextMenu}
                onTriangleClick={handleTriangleClick}
                renderChildRows={renderChildRows}
              />
            );
          })
        )}
      </div>
    </div>
  );
};
