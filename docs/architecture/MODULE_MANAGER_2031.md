# Module Manager 2031

Der Module Manager startet app-basiert. Er zeigt elf App-Karten und erst nach Drill-down die Funktionen einer App. Eine globale Suche kann direkt über Label, ID und Registry-Aliases filtern.

## Sichtbarkeit

- `visible`: in Navigation und Suche.
- `searchOnly`: aus Navigation entfernt, in Suche erreichbar.
- `disabled`: weder in normaler Navigation noch in normaler Suche.

Favoriten sind ein separater Zustand. Core-Features bleiben immer `visible`. Eine Änderung löscht keine fachlichen Daten. Alte boolesche `redOs.moduleFlags` werden idempotent als `searchOnly` übernommen.

Der Manager zeigt lokale Nutzung für 7, 30 und 90 Tage sowie die letzte Verwendung. Diese Metadaten bleiben gerätelokal und werden nie hochgeladen. Die Bulk-Aktion für 30 Tage ungenutzte Module zeigt vor dem Schreiben eine Vorschau, unterstützt Escape, Focus Trap und Focus Restore und setzt nur auf `searchOnly`.

Tests decken Navigation, Suche, Deaktivierung, Reaktivierung, Core-Schutz, Legacy-Migration und Reset ohne Datenberührung ab.
