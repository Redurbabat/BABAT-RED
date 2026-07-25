# Bug Fix Plan — 6 bugs

## BUG 1: RightPane shows all notes/attachments on every paper
**File**: RightPane.tsx lines 402-413
**Fix**: Filter by paper.id before prepending derived items

## BUG 2: Note editor caret jumps (controlled → uncontrolled)
**File**: RightPane.tsx NoteEditor component lines 263-318
**Fix**: Remove dangerouslySetInnerHTML from live render, use useEffect for initial content, add key={noteId}

## BUG 3: Attachment child rows missing in MiddlePane
**File**: MiddlePane.tsx renderChildRows
**Fix**: Add paperAttachments filter + render rows after snapshot row

## BUG 4: Local file upload + IndexedDB persistence
**Files**: 
  - NEW src/lib/indexeddb.ts — store/retrieve file blobs
  - Toolbar.tsx — ensure parentId set on all file attachments
  - App.tsx — on mount, read from IndexedDB, recreate object URLs
  - RightPane.tsx — make attachment rows clickable with proper handlers

## BUG 5: PDF viewer iframe too small
**File**: PdfViewer.tsx lines 950-1007
**Fix**: Remove centered padding/scale wrapper, iframe 100%x100%

## BUG 6: Sync banner buttons dead + need Settings modal
**File**: TabBar.tsx
**Fix**: Add onClick handlers, embed Settings modal with Sync tab
