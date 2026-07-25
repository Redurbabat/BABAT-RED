import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { Paper, Note, Attachment } from '../types/paper';
import { ITEM_TYPE_LABELS } from '../types/paper';
import { pdfUrl, absUrl, arxivDoi, doiUrl } from '../lib/arxiv';

/** Does the paper come from arXiv? */
function isArxivPaper(p: Paper): boolean {
  return /^arXiv:/i.test(p.identifier) || /arxiv\.org/.test(p.url);
}
import {
  InfoSectionIcon,
  PreprintIcon,
  PaperclipPlusIcon,
  NoteIcon,
  LibrariesSectionIcon,
  TagIcon,
  LocateSectionIcon,
  PdfIcon,
  SnapshotIcon,
  FolderIcon,
} from './Icons';

// ===== Types =====

interface RightPaneProps {
  paper: Paper | null;
  relatedPapers: Paper[];
  notes?: Note[];
  attachments?: Attachment[];
  onFieldChange?: (field: string, value: string) => void;
  onAddNote?: (note: Note) => void;
  onAddTag?: (tag: string) => void;
  onOpenPdf?: (paperId: string, pdfUrl: string, title: string) => void;
  onOpenSnapshot?: (url: string) => void;
  editingNoteId?: string | null;
  onEditNote?: (noteId: string) => void;
  onUpdateNoteContent?: (noteId: string, content: string) => void;
  onDeleteNote?: (noteId: string) => void;
}

type SectionId = 'info' | 'abstract' | 'attachments' | 'notes' | 'libraries' | 'tags' | 'related' | 'locate';

interface SectionConfig {
  id: SectionId;
  label: string;
  icon: React.ReactNode;
  count?: number;
}

// ===== Constants =====

const TAB_COLORS: Record<string, string> = {
  'RLHF': '#a8d0f0',
  'instruction tuning': '#b8e0c8',
  'language models': '#f5d0a8',
  'alignment': '#d0b8f0',
  'human feedback': '#f0b8b8',
  'Constitutional AI': '#a8e0e0',
  'RLAIF': '#a8d0f0',
  'harmlessness': '#b8e0c8',
  'self-improvement': '#f5d0a8',
  'safety': '#d0b8f0',
  'diffusion models': '#f0b8b8',
  'generative models': '#a8e0e0',
  'image synthesis': '#a8d0f0',
  'score matching': '#b8e0c8',
  'latent diffusion': '#f5d0a8',
  'Stable Diffusion': '#d0b8f0',
  'autoencoders': '#f0b8b8',
  'graph neural networks': '#a8e0e0',
  'semi-supervised learning': '#a8d0f0',
  'spectral networks': '#b8e0c8',
  'representation learning': '#f5d0a8',
  'attention mechanism': '#d0b8f0',
  'self-attention': '#f0b8b8',
  'transformer': '#a8e0e0',
  'sequence modeling': '#a8d0f0',
  'parallelization': '#b8e0c8',
  'foundational': '#f5d0a8',
  'contrastive learning': '#d0b8f0',
  'vision-language': '#f0b8b8',
  'CLIP': '#a8e0e0',
  'zero-shot': '#a8d0f0',
  'large language models': '#b8e0c8',
  'open-source': '#f5d0a8',
  'efficient training': '#d0b8f0',
  'foundation models': '#f0b8b8',
  'LLaMA': '#a8e0e0',
  'quantization': '#a8d0f0',
  'LoRA': '#b8e0c8',
  'parameter-efficient fine-tuning': '#f5d0a8',
  'memory efficiency': '#d0b8f0',
  'multimodal learning': '#f0b8b8',
  'vision-language models': '#a8e0e0',
  'bootstrapping': '#a8d0f0',
  'frozen encoders': '#b8e0c8',
  'BLIP': '#f5d0a8',
  'post-training quantization': '#d0b8f0',
  'OPTQ': '#f0b8b8',
  'generative transformers': '#a8e0e0',
  'compression': '#a8d0f0',
  'inductive learning': '#b8e0c8',
  'node embeddings': '#f5d0a8',
  'sampling': '#d0b8f0',
  'aggregation': '#f0b8b8',
  'SDE': '#a8e0e0',
  'score-based models': '#a8d0f0',
};

function getTagColor(tag: string): string {
  return TAB_COLORS[tag] ?? 'var(--border)';
}

// ===== Sub-components =====

const LinkIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <path d="M6 3.5a2.5 2.5 0 0 1 3.5-1l2.5 1.5a2.5 2.5 0 0 1 .5 3.5L11 9.5a2.5 2.5 0 0 1-3.5.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" opacity="0.5" fill="none" />
    <path d="M8 10.5a2.5 2.5 0 0 1-3.5 1l-2.5-1.5a2.5 2.5 0 0 1-.5-3.5L3 4.5a2.5 2.5 0 0 1 3.5-.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" opacity="0.5" fill="none" />
  </svg>
);

const ChevronIcon: React.FC<{ expanded: boolean }> = ({ expanded }) => (
  <svg width={10} height={10} viewBox="0 0 10 10" fill="none" style={{ transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.15s ease', flexShrink: 0 }}>
    <path d="M3.5 2l3 3-3 3V2z" fill="var(--text-muted)" opacity="0.7" />
  </svg>
);

// Inline editable field value
const EditableValue: React.FC<{
  value: string;
  field: string;
  isLink?: boolean;
  href?: string;
  readOnly?: boolean;
  onFieldChange?: (field: string, value: string) => void;
}> = ({ value, field, isLink, href, readOnly, onFieldChange }) => {
  const [hasFocus, setHasFocus] = useState(false);
  const [editValue, setEditValue] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEditValue(value);
  }, [value]);

  useEffect(() => {
    if (hasFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [hasFocus]);

  if (readOnly || !onFieldChange) {
    if (isLink && href) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', textDecoration: 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
          {value || '\u00A0'}
        </a>
      );
    }
    return <span>{value || '\u00A0'}</span>;
  }

  if (isLink && href && !hasFocus) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', textDecoration: 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
        {value || '\u00A0'}
      </a>
    );
  }

  return (
    <input
      ref={inputRef}
      value={editValue}
      onChange={(e) => setEditValue(e.target.value)}
      onFocus={() => setHasFocus(true)}
      onBlur={() => { setHasFocus(false); onFieldChange(field, editValue); }}
      onKeyDown={(e) => { if (e.key === 'Enter') { inputRef.current?.blur(); } if (e.key === 'Escape') { setEditValue(value); inputRef.current?.blur(); } }}
      placeholder=" "
      style={{
        fontSize: 12,
        padding: '1px 4px',
        border: hasFocus ? '1px solid var(--accent)' : '1px solid transparent',
        borderRadius: 2,
        outline: 'none',
        width: '100%',
        boxSizing: 'border-box',
        background: hasFocus ? 'var(--panel)' : 'transparent',
        cursor: 'text',
        color: 'var(--text)',
      }}
    />
  );
};

// Info field row
const InfoFieldRow: React.FC<{
  label: string;
  children: React.ReactNode;
  condition?: boolean;
}> = ({ label, children, condition = true }) => {
  if (!condition) return null;
  return (
    <div style={{ display: 'flex', minHeight: 22, borderBottom: '1px solid var(--toolbar-bg)', padding: '2px 0', alignItems: 'flex-start' }}>
      <div style={{ width: 100, paddingRight: 8, textAlign: 'right', fontSize: 11, color: 'var(--text-muted)', flexShrink: 0, paddingTop: 1 }}>
        {label}
      </div>
      <div style={{ flex: 1, fontSize: 12, color: 'var(--text)', wordBreak: 'break-word', minWidth: 0 }}>
        {children}
      </div>
    </div>
  );
};

// Author row with hover controls
const AuthorRow: React.FC<{ author: string; index: number }> = ({ author, index }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 20, position: 'relative' }}
    >
      <span>{author}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 2, opacity: hovered ? 1 : 0, transition: 'opacity 0.15s ease' }}>
        <span style={{ cursor: 'grab', fontSize: 10, color: '#bbb', userSelect: 'none' }}>&#8942;&#8942;</span>
        <span style={{ cursor: 'pointer', fontSize: 9, color: '#bbb', padding: '0 2px' }}>&#9662;</span>
        <span style={{ cursor: 'pointer', fontSize: 11, color: 'var(--text-muted)', padding: '0 2px' }} title="Remove">&#8855;</span>
        <span style={{ cursor: 'pointer', fontSize: 11, color: 'var(--text-muted)', padding: '0 2px' }} title="Add">&#8853;</span>
      </div>
    </div>
  );
};

const ToolbarBtn: React.FC<{ label: string; title: string; onClick: () => void; style?: React.CSSProperties }> =
  ({ label, title, onClick, style }) => (
    <button
      onMouseDown={(e) => e.preventDefault()}  // KEEPS EDITOR FOCUS
      onClick={onClick}
      title={title}
      style={{
        padding: '2px 6px',
        fontSize: 11,
        color: 'var(--text-muted)',
        background: 'transparent',
        border: '1px solid transparent',
        borderRadius: 2,
        cursor: 'pointer',
        ...style,
      }}
      onMouseEnter={e => { e.currentTarget.style.background = 'var(--border)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
    >
      {label}
    </button>
  );

const NoteEditor: React.FC<{
  noteId: string;
  initialContent: string;
  onChange: (content: string) => void;
  onDone?: () => void;
  onDelete?: () => void;
}> = ({ noteId, initialContent, onChange, onDone, onDelete }) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [showStyleDropdown, setShowStyleDropdown] = useState(false);

  // Set initial HTML ONCE when the note changes — NOT on every keystroke
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = initialContent;
    }
  }, [noteId]); // deliberately omit initialContent to avoid re-setting while typing

  const exec = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  return (
    <div key={noteId} style={{ border: '1px solid var(--border)', borderRadius: 3, background: 'var(--panel)' }}>
      {/* Toolbar */}
      <div style={{
        display: 'flex', gap: 2, padding: '4px 6px',
        borderBottom: '1px solid var(--border)', background: 'var(--panel-alt)',
        flexWrap: 'wrap', alignItems: 'center',
      }}>
        {/* Text style dropdown */}
        <div style={{ position: 'relative' }}>
          <ToolbarBtn label="Aa" title="Text style" onClick={() => setShowStyleDropdown(p => !p)} />
          {showStyleDropdown && (
            <div style={{
              position: 'absolute', top: '100%', left: 0, zIndex: 10,
              background: 'var(--panel)', border: '1px solid var(--border)', borderRadius: 3,
              boxShadow: '0 2px 6px rgba(0,0,0,0.15)', minWidth: 120,
            }}>
              {[
                { label: 'Heading 1', cmd: 'h1' },
                { label: 'Heading 2', cmd: 'h2' },
                { label: 'Heading 3', cmd: 'h3' },
                { label: 'Paragraph', cmd: 'p' },
              ].map(s => (
                <div key={s.cmd} onClick={() => { exec('formatBlock', s.cmd); setShowStyleDropdown(false); }}
                  style={{ padding: '4px 10px', fontSize: 12, cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--row-hover)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  {s.label}
                </div>
              ))}
            </div>
          )}
        </div>
        <ToolbarBtn label="B" title="Bold" onClick={() => exec('bold')} style={{ fontWeight: 'bold' }} />
        <ToolbarBtn label="I" title="Italic" onClick={() => exec('italic')} style={{ fontStyle: 'italic' }} />
        <ToolbarBtn label="U" title="Underline" onClick={() => exec('underline')} style={{ textDecoration: 'underline' }} />
        <span style={{ width: 1, height: 16, background: 'var(--border)', margin: '0 4px' }} />
        <ToolbarBtn label="T" title="Text color" onClick={() => exec('foreColor', 'var(--text)')} />
        <ToolbarBtn label="H" title="Highlight" onClick={() => exec('hiliteColor', '#ffeb3b')} />
        <span style={{ width: 1, height: 16, background: 'var(--border)', margin: '0 4px' }} />
        <ToolbarBtn label="•" title="Bullet list" onClick={() => exec('insertUnorderedList')} />
        <ToolbarBtn label="1." title="Numbered list" onClick={() => exec('insertOrderedList')} />
        <span style={{ width: 1, height: 16, background: 'var(--border)', margin: '0 4px' }} />
        <ToolbarBtn label="🔗" title="Link" onClick={() => {
          const url = prompt('Enter URL:');
          if (url) exec('createLink', url);
        }} />
        <ToolbarBtn label="✕" title="Clear formatting" onClick={() => exec('removeFormat')} />
      </div>
      {/* Editable area — UNCONTROLLED: no dangerouslySetInnerHTML on live render */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={() => { if (editorRef.current) onChange(editorRef.current.innerHTML); }}
        onBlur={() => { if (editorRef.current) onChange(editorRef.current.innerHTML); }}
        style={{
          minHeight: 120,
          padding: '8px 10px',
          fontSize: 13,
          lineHeight: 1.5,
          outline: 'none',
          color: 'var(--text)',
        }}
      />
      {/* Save bar */}
      <div style={{
        display: 'flex', justifyContent: 'flex-end', gap: 8,
        padding: '4px 8px', borderTop: '1px solid var(--border)', background: 'var(--panel-alt)',
      }}>
        <span style={{ fontSize: 11, color: '#4caf50', alignSelf: 'center', opacity: 0 }} className="save-indicator">
          Saved
        </span>
        <button
          onClick={() => {
            if (editorRef.current) {
              onChange(editorRef.current.innerHTML);
            }
            // Show "Saved" briefly
            const indicator = document.querySelector('.save-indicator');
            if (indicator) {
              (indicator as HTMLElement).style.opacity = '1';
              setTimeout(() => { (indicator as HTMLElement).style.opacity = '0'; }, 1500);
            }
          }}
          style={{
            padding: '3px 12px', fontSize: 11, background: 'var(--accent)', color: 'var(--panel)',
            border: 'none', borderRadius: 3, cursor: 'pointer',
          }}
        >
          Save
        </button>
        <button
          onClick={() => { onDone?.(); }}
          style={{
            padding: '3px 12px', fontSize: 11, background: 'transparent', color: 'var(--text-muted)',
            border: '1px solid var(--border)', borderRadius: 3, cursor: 'pointer',
          }}
        >
          Done
        </button>
        <button
          onClick={() => { onDelete?.(); }}
          title="Delete note"
          style={{
            padding: '3px 12px', fontSize: 11, background: 'transparent', color: '#c0392b',
            border: '1px solid #e0b4b0', borderRadius: 3, cursor: 'pointer',
          }}
        >
          Delete
        </button>
      </div>
    </div>
  );
};

// ===== Main Component =====

export const RightPane: React.FC<RightPaneProps> = ({
  paper,
  relatedPapers,
  notes = [],
  attachments = [],
  onFieldChange,
  onAddNote,
  onAddTag,
  onOpenPdf,
  onOpenSnapshot,
  editingNoteId,
  onEditNote,
  onUpdateNoteContent,
  onDeleteNote,
}) => {
  const [expandedSections, setExpandedSections] = useState<Record<SectionId, boolean>>({
    info: true,
    abstract: true,
    attachments: true,
    notes: true,
    libraries: true,
    tags: true,
    related: true,
    locate: true,
  });
  const [activeSection, setActiveSection] = useState<SectionId>('info');
  const [showAllAuthors, setShowAllAuthors] = useState(false);
  const [tagInputVisible, setTagInputVisible] = useState(false);
  const [newTagValue, setNewTagValue] = useState('');
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [editorContent, setEditorContent] = useState('');
  const contentRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<SectionId, HTMLDivElement | null>>({
    info: null,
    abstract: null,
    attachments: null,
    notes: null,
    libraries: null,
    tags: null,
    related: null,
    locate: null,
  });

  // Track active section via scroll
  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    const handleScroll = () => {
      const sectionIds: SectionId[] = ['info', 'abstract', 'attachments', 'notes', 'libraries', 'tags', 'related', 'locate'];
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = sectionRefs.current[sectionIds[i]];
        if (el && el.getBoundingClientRect().top <= content.getBoundingClientRect().top + 60) {
          setActiveSection(sectionIds[i]);
          break;
        }
      }
    };

    content.addEventListener('scroll', handleScroll);
    return () => content.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleSection = useCallback((id: SectionId) => {
    setExpandedSections(prev => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const scrollToSection = useCallback((id: SectionId) => {
    setActiveSection(id);
    sectionRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  if (!paper) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', background: 'var(--panel)', fontSize: 13, color: 'var(--text-muted)' }}>
        No item selected
      </div>
    );
  }

  // Filter notes/attachments to THIS paper only (BUG 1 fix)
  const allNotes = notes.filter(n => n.parentId === paper.id);
  if (paper.comment) {
    allNotes.unshift({ id: 'comment', title: 'Comment', content: paper.comment, dateAdded: paper.dateAdded, parentId: paper.id });
  }

  const userAttachments = attachments.filter(a => a.parentId === paper.id);
  const allAttachments = [
    { id: 'pdf', title: 'Preprint PDF', url: pdfUrl(paper), contentType: 'pdf' as const, parentId: paper.id, dateAdded: paper.dateAdded },
    { id: 'snapshot', title: 'Snapshot', url: absUrl(paper), contentType: 'snapshot' as const, parentId: paper.id, dateAdded: paper.dateAdded },
    ...userAttachments,
  ];

  const sections: SectionConfig[] = [
    { id: 'info', label: 'Info', icon: <InfoSectionIcon size={14} /> },
    { id: 'abstract', label: 'Abstract', icon: <PreprintIcon size={14} /> },
    { id: 'attachments', label: 'Attachments', icon: <PaperclipPlusIcon size={14} />, count: allAttachments.length },
    { id: 'notes', label: 'Notes', icon: <NoteIcon size={14} />, count: allNotes.length },
    { id: 'libraries', label: 'Libraries', icon: <LibrariesSectionIcon size={14} /> },
    { id: 'tags', label: 'Tags', icon: <TagIcon size={14} />, count: paper.tags.length },
    { id: 'related', label: 'Related', icon: <LinkIcon size={14} />, count: relatedPapers.length },
    { id: 'locate', label: 'Locate', icon: <LocateSectionIcon size={14} /> },
  ];

  const formattedDateAdded = new Date(paper.dateAdded).toLocaleDateString();

  const extraValue = `${paper.identifier} [${paper.tags[0] ?? ''}]`;

  const visibleAuthorCount = showAllAuthors ? paper.authors.length : Math.min(5, paper.authors.length);
  const hiddenAuthorCount = paper.authors.length - 5;

  return (
    <div style={{ display: 'flex', height: '100%', background: 'var(--panel)', overflow: 'hidden' }}>
      {/* ===== Main scrollable content ===== */}
      <div ref={contentRef} style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {/* Title Section - fixed, not collapsible */}
        <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', padding: '10px 12px', lineHeight: 1.35, borderBottom: '1px solid var(--border)' }}>
          {paper.title}
        </div>

        {/* ===== Info Section ===== */}
        <div ref={el => { sectionRefs.current.info = el; }}>
          <SectionHeader
            id="info"
            label="Info"
            expanded={expandedSections.info}
            onToggle={() => toggleSection('info')}
          />
          {expandedSections.info && (
            <div style={{ padding: '4px 10px' }}>
              <InfoFieldRow label="Item Type">
                <EditableValue value={ITEM_TYPE_LABELS[paper.type] ?? paper.type} field="type" onFieldChange={onFieldChange} />
              </InfoFieldRow>
              <InfoFieldRow label="Title">
                <EditableValue value={paper.title} field="title" onFieldChange={onFieldChange} />
              </InfoFieldRow>
              {/* Author — always visible, editable */}
              <InfoFieldRow label="Author">
                {paper.authors.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {paper.authors.slice(0, visibleAuthorCount).map((author, i) => (
                      <AuthorRow key={i} author={author} index={i} />
                    ))}
                    {hiddenAuthorCount > 0 && !showAllAuthors && (
                      <span onClick={() => setShowAllAuthors(true)} style={{ color: 'var(--text-muted)', fontSize: 11, cursor: 'pointer', padding: '1px 0' }}>
                        + {hiddenAuthorCount} more...
                      </span>
                    )}
                    {/* Click author list to edit all authors */}
                    <span
                      onClick={() => onFieldChange?.('authors', paper.authors.join(', '))}
                      style={{ color: '#bbb', fontSize: 10, cursor: 'text', fontStyle: 'italic' }}
                    >
                      (click to edit)
                    </span>
                  </div>
                ) : (
                  <EditableValue
                    value=""
                    field="authors"
                    onFieldChange={onFieldChange}
                  />
                )}
              </InfoFieldRow>
              <InfoFieldRow label="Publication">
                <EditableValue value={paper.venue} field="venue" onFieldChange={onFieldChange} />
              </InfoFieldRow>
              <InfoFieldRow label="Categories">
                <EditableValue value={paper.tags.join(', ')} field="categories" onFieldChange={onFieldChange} />
              </InfoFieldRow>
              {/* Repository / Library Catalog / Archive ID — show for ALL items */}
              <InfoFieldRow label="Repository">
                <EditableValue value={isArxivPaper(paper) ? 'arXiv' : ''} field="repository" onFieldChange={onFieldChange} />
              </InfoFieldRow>
              <InfoFieldRow label="Library Catalog">
                <EditableValue value={isArxivPaper(paper) ? 'arXiv.org' : ''} field="libraryCatalog" onFieldChange={onFieldChange} />
              </InfoFieldRow>
              <InfoFieldRow label="Archive ID">
                <EditableValue value={paper.identifier} field="identifier" onFieldChange={onFieldChange} />
              </InfoFieldRow>
              <InfoFieldRow label="Date">
                <EditableValue value={paper.year ? String(paper.year) : ''} field="year" onFieldChange={onFieldChange} />
              </InfoFieldRow>
              <InfoFieldRow label="DOI">
                <EditableValue value={isArxivPaper(paper) ? arxivDoi(paper) : paper.identifier} field="doi" onFieldChange={onFieldChange} />
              </InfoFieldRow>
              <InfoFieldRow label="URL">
                <EditableValue value={isArxivPaper(paper) ? absUrl(paper) : paper.url} field="url" onFieldChange={onFieldChange} />
              </InfoFieldRow>
              <InfoFieldRow label="Language">
                <EditableValue value={isArxivPaper(paper) ? 'English' : ''} field="language" onFieldChange={onFieldChange} />
              </InfoFieldRow>
              <InfoFieldRow label="Extra">
                <EditableValue value={extraValue} field="extra" onFieldChange={onFieldChange} />
              </InfoFieldRow>
              <InfoFieldRow label="Date Added">
                <span style={{ color: 'var(--text-muted)' }}>{formattedDateAdded}</span>
              </InfoFieldRow>
              <InfoFieldRow label="Date Modified">
                <span style={{ color: 'var(--text-muted)' }}>{formattedDateAdded}</span>
              </InfoFieldRow>
            </div>
          )}
        </div>

        {/* ===== Abstract Section ===== */}
        <div ref={el => { sectionRefs.current.abstract = el; }}>
          <SectionHeader
            id="abstract"
            label="Abstract"
            expanded={expandedSections.abstract}
            onToggle={() => toggleSection('abstract')}
          />
          {expandedSections.abstract && (
            <div style={{ padding: '10px 12px', fontSize: 13, lineHeight: 1.5, color: 'var(--text)' }}>
              {paper.abstract}
            </div>
          )}
        </div>

        {/* ===== Attachments Section ===== */}
        <div ref={el => { sectionRefs.current.attachments = el; }}>
          <SectionHeader
            id="attachments"
            label={allAttachments.length === 1 ? 'Attachment' : 'Attachments'}
            count={allAttachments.length}
            expanded={expandedSections.attachments}
            onToggle={() => toggleSection('attachments')}
            onAdd={() => setAttachMenuOpen(!attachMenuOpen)}
            addMenu={attachMenuOpen ? (
              <div style={{ position: 'absolute', right: 0, top: 26, background: 'var(--panel)', border: '1px solid var(--border)', borderRadius: 4, boxShadow: '0 2px 8px rgba(0,0,0,0.12)', zIndex: 100, minWidth: 150, fontSize: 12 }}>
                <div onClick={() => { setAttachMenuOpen(false); }} style={{ padding: '6px 12px', cursor: 'pointer' }} onMouseEnter={e => (e.currentTarget.style.background = 'var(--toolbar-bg)')} onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  Add File...
                </div>
                <div onClick={() => { setAttachMenuOpen(false); }} style={{ padding: '6px 12px', cursor: 'pointer' }} onMouseEnter={e => (e.currentTarget.style.background = 'var(--toolbar-bg)')} onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  Attach Web Link...
                </div>
              </div>
            ) : undefined}
          />
          {expandedSections.attachments && (
            <div style={{ padding: '10px 12px' }}>
              {/* PDF Thumbnail */}
              <div
                onClick={() => onOpenPdf?.(paper.id, pdfUrl(paper), paper.title)}
                style={{
                  width: 80,
                  height: 100,
                  background: 'var(--border)',
                  borderRadius: 3,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 600,
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  marginBottom: 10,
                  border: '1px solid #d0d0d0',
                }}
              >
                PDF
              </div>
              {/* Attachment rows */}
              {allAttachments.map(att => (
                <div
                  key={att.id}
                  onClick={() => {
                    if (att.contentType === 'pdf') onOpenPdf?.(paper.id, att.url, att.title);
                    else if (att.contentType === 'snapshot') onOpenSnapshot?.(att.url);
                    else window.open(att.url, '_blank');
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', cursor: 'pointer', fontSize: 12, color: 'var(--text)' }}
                >
                  {att.contentType === 'pdf' ? <PdfIcon size={16} /> : <SnapshotIcon size={16} style={{ color: 'var(--accent)' }} />}
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{att.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ===== Notes Section ===== */}
        <div ref={el => { sectionRefs.current.notes = el; }}>
          <SectionHeader
            id="notes"
            label={allNotes.length === 1 ? 'Note' : 'Notes'}
            count={allNotes.length}
            expanded={expandedSections.notes}
            onToggle={() => toggleSection('notes')}
            onAdd={() => {
              onAddNote?.({ id: `note-${Date.now()}`, title: '', content: '', dateAdded: new Date().toISOString(), parentId: paper.id });
            }}
          />
          {expandedSections.notes && (
            <div style={{ padding: '4px 10px' }}>
              {allNotes.length === 0 ? (
                <div style={{ padding: '12px 0', textAlign: 'center', fontSize: 12, color: 'var(--text-muted)' }}>No notes</div>
              ) : (
                allNotes.map(note => (
                  <div key={note.id} style={{ marginBottom: 8 }}>
                    {editingNoteId === note.id ? (
                      <NoteEditor
                        noteId={note.id}
                        initialContent={note.content}
                        onChange={(html) => onUpdateNoteContent?.(note.id, html)}
                        onDone={() => onEditNote?.('')}
                        onDelete={() => onDeleteNote?.(note.id)}
                      />
                    ) : (
                      <div
                        onClick={() => onEditNote?.(note.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 8,
                          padding: '6px 0',
                          fontSize: 12,
                          color: 'var(--text)',
                          cursor: 'pointer',
                        }}
                      >
                        <NoteIcon size={14} style={{ flexShrink: 0, marginTop: 2, opacity: 0.6 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          {note.title === 'Comment' && paper.comment ? (
                            <span><strong>Comment:</strong> {paper.comment.length > 120 ? paper.comment.slice(0, 120) + '...' : paper.comment}</span>
                          ) : (
                            <div>
                              <div style={{ fontWeight: 500 }}>{note.title || 'New Note'}</div>
                              {note.content && (
                                <div
                                  style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 2 }}
                                  dangerouslySetInnerHTML={{ __html: note.content.length > 100 ? note.content.slice(0, 100) + '...' : note.content }}
                                />
                              )}
                            </div>
                          )}
                        </div>
                        {note.id !== 'comment' && (
                          <button
                            onClick={(e) => { e.stopPropagation(); onDeleteNote?.(note.id); }}
                            title="Delete note"
                            style={{ flexShrink: 0, marginTop: 2, width: 18, height: 18, lineHeight: '16px', textAlign: 'center', border: 'none', background: 'transparent', color: '#bbb', cursor: 'pointer', fontSize: 13, borderRadius: 3 }}
                            onMouseEnter={(e) => { e.currentTarget.style.color = '#c0392b'; e.currentTarget.style.background = '#f3e0de'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = '#bbb'; e.currentTarget.style.background = 'transparent'; }}
                          >
                            🗑
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* ===== Libraries & Collections Section ===== */}
        <div ref={el => { sectionRefs.current.libraries = el; }}>
          <SectionHeader
            id="libraries"
            label="Libraries and Collections"
            expanded={expandedSections.libraries}
            onToggle={() => toggleSection('libraries')}
          />
          {expandedSections.libraries && (
            <div style={{ padding: '6px 10px' }}>
              <div style={{ fontSize: 12, color: 'var(--text)', marginBottom: 6, fontWeight: 500 }}>My Library</div>
              {paper.collections.length > 0 ? (
                paper.collections.map((col, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '3px 0', fontSize: 12, color: 'var(--text-muted)', paddingLeft: 16 }}>
                    <FolderIcon size={13} style={{ opacity: 0.5 }} />
                    <span>{col}</span>
                  </div>
                ))
              ) : (
                <div style={{ fontSize: 12, color: 'var(--text-muted)', paddingLeft: 16 }}>No collections</div>
              )}
            </div>
          )}
        </div>

        {/* ===== Tags Section ===== */}
        <div ref={el => { sectionRefs.current.tags = el; }}>
          <SectionHeader
            id="tags"
            label={paper.tags.length === 1 ? 'Tag' : 'Tags'}
            count={paper.tags.length}
            expanded={expandedSections.tags}
            onToggle={() => toggleSection('tags')}
            onAdd={() => setTagInputVisible(!tagInputVisible)}
          />
          {expandedSections.tags && (
            <div style={{ padding: '10px 12px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {paper.tags.map(tag => (
                  <span
                    key={tag}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '3px 8px',
                      borderRadius: 3,
                      fontSize: 11,
                      color: 'var(--text)',
                      background: getTagColor(tag),
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'rgba(0,0,0,0.2)', display: 'inline-block' }} />
                    {tag}
                  </span>
                ))}
              </div>
              {tagInputVisible && (
                <div style={{ marginTop: 8 }}>
                  <input
                    autoFocus
                    value={newTagValue}
                    onChange={e => setNewTagValue(e.target.value)}
                    onBlur={() => { if (newTagValue.trim()) { onAddTag?.(newTagValue.trim()); } setNewTagValue(''); setTagInputVisible(false); }}
                    onKeyDown={e => { if (e.key === 'Enter') { if (newTagValue.trim()) { onAddTag?.(newTagValue.trim()); } setNewTagValue(''); setTagInputVisible(false); } if (e.key === 'Escape') { setNewTagValue(''); setTagInputVisible(false); } }}
                    placeholder="Add tag..."
                    style={{ fontSize: 12, padding: '3px 6px', border: '1px solid var(--border)', borderRadius: 3, outline: 'none', width: '100%', boxSizing: 'border-box' }}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* ===== Related Section ===== */}
        <div ref={el => { sectionRefs.current.related = el; }}>
          <SectionHeader
            id="related"
            label="Related"
            count={relatedPapers.length}
            expanded={expandedSections.related}
            onToggle={() => toggleSection('related')}
            onAdd={() => {
              const id = prompt('Enter paper ID to add as related:');
              if (id) { /* would add related */ }
            }}
          />
          {expandedSections.related && (
            <div>
              {relatedPapers.length === 0 ? (
                <div style={{ padding: '20px 10px', textAlign: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
                  No related items
                </div>
              ) : (
                relatedPapers.map(rp => (
                  <div key={rp.id} style={{ padding: '8px 10px', borderBottom: '1px solid var(--toolbar-bg)', fontSize: 12 }}>
                    <div style={{ color: 'var(--text)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 2 }}>
                      {rp.title}
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                      {rp.authors[0] ?? ''} &bull; {rp.year}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* ===== Locate Section ===== */}
        <div ref={el => { sectionRefs.current.locate = el; }}>
          <SectionHeader
            id="locate"
            label="Locate"
            expanded={expandedSections.locate}
            onToggle={() => toggleSection('locate')}
          />
          {expandedSections.locate && (
            <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <LocateButton label="View Online" onClick={() => window.open(absUrl(paper), '_blank')} />
              <LocateButton label="View on arXiv" onClick={() => window.open(absUrl(paper), '_blank')} />
              <LocateButton label="Search Google Scholar" onClick={() => window.open(`https://scholar.google.com/scholar?q=${encodeURIComponent(paper.title)}`, '_blank')} />
            </div>
          )}
        </div>
      </div>

      {/* ===== Vertical Icon Rail ===== */}
      <div style={{
        width: 32,
        flexShrink: 0,
        background: 'var(--bg)',
        borderLeft: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: 4,
        gap: 2,
      }}>
        {sections.map(sec => (
          <button
            key={sec.id}
            onClick={() => scrollToSection(sec.id)}
            title={sec.label}
            style={{
              width: 28,
              height: 28,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: 'none',
              borderLeft: activeSection === sec.id ? '2px solid var(--accent)' : '2px solid transparent',
              background: activeSection === sec.id ? 'var(--row-hover)' : 'transparent',
              cursor: 'pointer',
              outline: 'none',
              borderRadius: 0,
              color: activeSection === sec.id ? 'var(--accent)' : 'var(--text-muted)',
              transition: 'background 0.1s, color 0.1s',
              position: 'relative',
              padding: 0,
            }}
            onMouseEnter={e => { if (activeSection !== sec.id) e.currentTarget.style.background = 'var(--border)'; }}
            onMouseLeave={e => { if (activeSection !== sec.id) e.currentTarget.style.background = 'transparent'; }}
          >
            {sec.icon}
          </button>
        ))}
      </div>
    </div>
  );
};

// ===== Section Header =====

const SectionHeader: React.FC<{
  id: SectionId;
  label: string;
  count?: number;
  expanded: boolean;
  onToggle: () => void;
  onAdd?: () => void;
  addMenu?: React.ReactNode;
}> = ({ label, count, expanded, onToggle, onAdd, addMenu }) => {
  const [addMenuOpen, setAddMenuOpen] = useState(false);

  return (
    <div style={{ position: 'relative' }}>
      <div
        onClick={onToggle}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '6px 10px',
          background: 'var(--panel-alt)',
          borderBottom: '1px solid var(--border)',
          borderTop: '1px solid var(--border)',
          cursor: 'pointer',
          userSelect: 'none',
          fontSize: 12,
          fontWeight: 600,
          color: 'var(--text)',
        }}
      >
        <ChevronIcon expanded={expanded} />
        <span style={{ flex: 1 }}>
          {label}
          {count !== undefined && count > 0 ? ` (${count})` : ''}
        </span>
        {onAdd && (
          <span
            onClick={e => { e.stopPropagation(); setAddMenuOpen(!addMenuOpen); onAdd(); }}
            style={{
              width: 16,
              height: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 14,
              color: 'var(--text-muted)',
              cursor: 'pointer',
              borderRadius: 2,
              lineHeight: 1,
            }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
            title="Add"
          >
            +
          </span>
        )}
      </div>
      {/* Add menu rendered by parent, positioned here */}
      {addMenu}
    </div>
  );
};

// ===== Locate Button =====

const LocateButton: React.FC<{ label: string; onClick: () => void }> = ({ label, onClick }) => (
  <button
    onClick={onClick}
    style={{
      padding: '5px 10px',
      fontSize: 11,
      color: 'var(--text-muted)',
      background: 'var(--toolbar-bg)',
      border: '1px solid var(--border)',
      borderRadius: 3,
      cursor: 'pointer',
      textAlign: 'left',
      transition: 'background 0.1s',
    }}
    onMouseEnter={e => (e.currentTarget.style.background = 'var(--row-hover)')}
    onMouseLeave={e => (e.currentTarget.style.background = 'var(--toolbar-bg)')}
  >
    {label}
  </button>
);
