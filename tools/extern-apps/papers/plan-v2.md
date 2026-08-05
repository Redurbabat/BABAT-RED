# Zotero Clone v2 — Modification Plan

## Architecture Overview
Single-page React app. data.json = 502 real arXiv papers. All modifications preserve existing search/sort/tag/collection/splitter functionality.

## Batch 1: Independent Components (parallel)
- **types/paper.ts**: Extend types (PaperWithChildren, Note, Attachment, Tab, etc.)
- **Icons.tsx**: Add ~25 new SVG icons
- **LeftPane.tsx**: Recently Read, category tags, filter input
- **Toolbar.tsx**: 4 icon-only buttons with working dropdowns
- **TabBar.tsx**: Top tab bar + yellow sync banner (new file)
- **PdfViewer.tsx**: PDF viewer component with toolbar (new file)

## Batch 2: Dependent on Batch 1
- **MiddlePane.tsx**: Expandable rows with disclosure triangles + child rows
- **RightPane.tsx**: Vertical icon rail, collapsible sections, inline editing

## Batch 3: Integration
- **App.tsx**: Wire everything together, state management for tabs/children/notes
- Build + Deploy

## Key Technical Decisions
- Children derived at runtime from paper.identifier (arXiv ID)
- PDF viewer uses iframe of arxiv.org/pdf/<id> (CORS-safe fallback)
- State for new items/notes/attachments stored in React state (not persisted)
- Add-by-Identifier fetches real arXiv API
- All existing functionality preserved
