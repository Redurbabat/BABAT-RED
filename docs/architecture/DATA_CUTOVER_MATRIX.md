# Data Cutover Matrix

Stand: 2026-08-09. Migration und Source-of-Truth-Cutover sind getrennte Vorgänge. Eine erfolgreiche Kopie in Dexie macht eine Datengruppe noch nicht automatisch Kernel-autoritativ.

`kernel/database/cutover/DataCutoverRegistry.ts` verwaltet die Autorität pro Datengruppe. Standard ist aus Sicherheitsgründen `legacy`. Aktivierung verlangt: erfolgreich abgeschlossene Migration, Pre-Cutover-Backup, gleiche Mengen, Vergleich kritischer Werte, Idempotenztest, Rollbacktest, Multi-Tab-Test und mindestens drei erfolgreiche Starts. Der Wechsel wird atomar gespeichert und ohne Inhaltsdaten auditiert.

| Datengruppe | Dexie-Struktur | Migration | 2031-Schreibweg | Autorität nach diesem Stand |
|---|---:|---:|---:|---|
| Tasks | ja | ja | Quick Capture/Repository | Legacy bis vollständiger CRUD-Cutover |
| Calendar | ja | ja | Quick Capture/Repository | Legacy bis vollständiger CRUD-Cutover |
| Projects | ja | ja | Repository lesbar | Legacy |
| Contacts | ja | ja | Suche lesbar | Legacy |
| Notes | ja | ja | Quick Capture/Repository | Legacy bis Editor-Cutover |
| Documents/File metadata | ja | ja | Quick Capture, SHA-256, OPFS/Blob | Legacy für alten Dokumenteditor |
| Health metrics | ja | ja | Gewicht/Wasser Quick Capture | Legacy bis Health-CRUD-Cutover |
| Workouts/Nutrition | ja | ja | Quick Capture/Repository | Legacy bis vollständiger CRUD-Cutover |
| Finance | ja | ja | Ausgabe Quick Capture | Legacy bis Finance-CRUD-Cutover |
| Learning | ja | ja | Repository lesbar | Legacy |
| Notifications | ja | nativ | Kernel-Service | Kernel-Pfad; formaler Gate-Eintrag noch offen |
| Settings | ja | Profil migriert | teilweise | Legacy |

Es existiert keine automatische permanente Dual-Write-Freigabe. Gruppen werden einzeln und nur nach dem Gate umgeschaltet. Diagnose exportiert die aktuelle Autoritätsverteilung ohne private Inhalte.
