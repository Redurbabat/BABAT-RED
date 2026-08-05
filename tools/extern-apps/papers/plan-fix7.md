# 7-Fix Plan

## Group A: FIX 2 (Toolbar Icons) + FIX 4 (Note Editor)
- Agent: zotero_icons_editor
- Files: Icons.tsx, RightPane.tsx

## Group B: FIX 5 (Full Settings) + FIX 6 (Menu Bar)  
- Agent: zotero_settings_menu
- Files: TabBar.tsx, new MenuBar.tsx

## Group C: FIX 1 (Multi-select) + FIX 7 (Virtualize)
- Agent: zotero_select_virtualize
- Files: App.tsx, MiddlePane.tsx

## Group D: FIX 3 (PDF.js)
- Agent: zotero_pdfjs
- Files: PdfViewer.tsx

All groups run in parallel. Each agent reads files, makes edits, returns confirmation.
