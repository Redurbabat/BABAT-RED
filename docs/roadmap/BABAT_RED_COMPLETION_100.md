# BABAT RED — 100 umgesetzte Verbesserungen

Stand: 2026-08-09. Diese Liste dokumentiert hundert konkrete, im aktuellen 2031-Programm implementierte und durch Code beziehungsweise Tests belegte Verbesserungen. Sie ist keine Liste zukünftiger Wünsche.

## Registry und Informationsarchitektur

1. Elf getypte Produkt-Apps als zentrale Registry.
2. Werkzeuge als eigenständige App definiert.
3. Tools aus der System-Domäne herausgelöst.
4. Acht verständliche Tools-Sections eingeführt.
5. Exakt fünf mobile Hauptziele zentral abgeleitet.
6. Mehr-Launcher aus der Domain-Registry abgeleitet.
7. Desktop-App-Rail aus derselben Registry abgeleitet.
8. Desktop-App-Grid aus derselben Registry abgeleitet.
9. Desktop-Dock aus derselben Registry abgeleitet.
10. FeatureRegistry als getypte V3-Produktprojektion eingeführt.
11. Jede historische Feature-ID eindeutig erfasst.
12. Jede Feature-ID einer Ziel-App zugeordnet.
13. Jede Feature-ID einer existierenden Section zugeordnet.
14. Core-Status pro Feature zentral ableitbar.
15. Lifecycle-Status pro Feature zentral erfasst.
16. Privacy-Klassen pro Feature zentral erfasst.
17. Suchaliases pro Feature zentral erfasst.
18. Standard-Sichtbarkeit pro Feature zentral erfasst.
19. Physische 221 Module von 263 navigierbaren Fähigkeiten dokumentarisch getrennt.
20. Registry-Tests verhindern Orphans und doppelte IDs.

## Routing und Navigation

21. Getypten `CanonicalRouteContext` eingeführt.
22. Domain-Kontext vom Legacy-Tab entkoppelt.
23. Section-Kontext vom Legacy-Tab entkoppelt.
24. `/time/tasks` als kanonischen Pfad umgesetzt.
25. `/projects/tasks` als getrennten kanonischen Pfad umgesetzt.
26. Zeit bleibt bei gemeinsamem Fokus-Renderer aktiv.
27. Projektkontext bleibt beim gleichen Renderer aktiv.
28. `/time/plan` kanonisch umgesetzt.
29. Wissens-Sections kanonisch umgesetzt.
30. Health-Sections kanonisch umgesetzt.
31. Finance-Sections kanonisch umgesetzt.
32. Files-Sections kanonisch umgesetzt.
33. Universe-Sections kanonisch umgesetzt.
34. AI-Sections kanonisch umgesetzt.
35. Tools-Sections kanonisch umgesetzt.
36. System-Module und Diagnose kanonisch umgesetzt.
37. Detail-IDs für Notizen stabil erhalten.
38. Detail-IDs für Workouts stabil erhalten.
39. Detail-IDs für Projekte stabil erhalten.
40. Alte Hash-Routen weiterhin erreichbar gehalten.
41. Fehlerhafte URL-Segmente sicher abgefangen.
42. Mobile Section-Aktivmarkierung verwendet Product Context.
43. Desktop zeigt global elf statt historisch zwölf Bereiche.
44. Desktop zeigt lokal Sections statt Feature-Massenliste.
45. App-Favoriten bleiben in der lokalen Navigation verfügbar.

## Module Manager 2031

46. Flache 263-Zeilen-Startansicht entfernt.
47. App-first-Übersicht mit elf Karten gebaut.
48. Feature-Drill-down pro App gebaut.
49. Section-Filter im Drill-down gebaut.
50. Globale Modul-Suche eingebaut.
51. Label-Suche normalisiert Umlaute.
52. Alias-Suche eingebaut.
53. `visible` als eigener Zustand eingeführt.
54. `searchOnly` als eigener Zustand eingeführt.
55. `disabled` als eigener Zustand eingeführt.
56. Favoriten unabhängig von Sichtbarkeit gehalten.
57. Core-Features gegen Deaktivierung geschützt.
58. Alte boolesche Modulflags idempotent migriert.
59. Reset löscht nur Gerätepräferenzen.
60. Reset bewahrt alle Fachdaten.
61. Lokale 7-Tage-Nutzung erfasst.
62. Lokale 30-Tage-Nutzung erfasst.
63. Lokale 90-Tage-Nutzung erfasst.
64. Letzte Verwendung pro Feature angezeigt.
65. Nutzungsdaten auf 90 Tage begrenzt.
66. Keine Nutzungsdaten an Cloud oder API übertragen.
67. Bulk-Vorschau für ungenutzte Module gebaut.
68. Bulk-Aktion setzt nur auf „Nur Suche“.
69. Bulk-Dialog mit Escape schliessbar.
70. Bulk-Dialog mit Focus Trap versehen.
71. Fokus nach dem Dialog wiederhergestellt.
72. Mobile Manager-Ansicht ohne horizontales Overflow abgesichert.

## Suche, Privacy und Plattform

73. Globale Feature-Navigation aus Registry V3 gespeist.
74. Search-only-Features bleiben auffindbar.
75. Deaktivierte Features aus normaler Suche ausgeschlossen.
76. Registry-Aliases im Kernel-Suchindex berücksichtigt.
77. Suchergebnisse behalten Domain-Kontext.
78. Private Datensätze aus globalem Inhaltsindex ausgeschlossen.
79. `neverAi`-Datensätze aus globalem Inhaltsindex ausgeschlossen.
80. `neverCloud`-Datensätze aus globalem Inhaltsindex ausgeschlossen.
81. Sensible lokale Datensätze bleiben lokal suchbar.
82. Tools-App im Mehr-Launcher ergänzt.
83. Quick Capture bietet zehn zentrale Erfassungswege.
84. Quick Capture schreibt strukturiert in IndexedDB.
85. Datei-Capture verwendet SHA-256-Deduplizierung.
86. Datei-Capture verwendet OPFS mit IndexedDB-Fallback.
87. Event Bus bleibt typisiert.
88. AI-Zugriff bleibt hinter dem Permission Gateway.
89. DataCutoverRegistry pro Datengruppe eingeführt.
90. Cutover vor abgeschlossener Migration gesperrt.
91. Cutover verlangt Pre-Cutover-Backup.
92. Cutover verlangt Mengen- und kritischen Wertevergleich.
93. Cutover verlangt Idempotenz-, Rollback- und Multi-Tab-Nachweis.
94. Cutover verlangt drei erfolgreiche Starts.
95. Cutover wird atomar und inhaltsfrei auditiert.
96. Diagnose zeigt Kernel-/Legacy-Autorität ohne private Inhalte.

## Shell, Design und Qualität

97. Schwebenden Profil-FAB durch Header-Profil ersetzt.
98. Living-Graphite-Header mit Brand, Profil, Suche und Benachrichtigungen verdichtet.
99. Service-Worker-Cache für die neue Shell auf Version 107 erhöht.
100. 428×926-Gate um Kontext-Routing, Tools-Launcher und app-first Module Manager erweitert.

Die sichere Grenze bleibt ausdrücklich bestehen: Datengruppen mit noch aktiven Legacy-CRUD-Schreibwegen werden nicht durch Dokumentation oder UI automatisch auf Kernel-Autorität umgeschaltet. Der reale Stand steht in `docs/architecture/DATA_CUTOVER_MATRIX.md`.
