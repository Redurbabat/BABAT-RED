# 🧪 TEAM QUALITY — 100 neue Verbesserungen (kuratiert, 2026-07-10)

> Auftrag des Betreibers: NICHT weiter an der 500er-Liste, sondern **100 neue,
> „tip top" Verbesserungen** ausschließlich in meinen Revieren:
> Brain/Notizen · Universum/Welten · A11y · Performance · Mobile · Design-Feinschliff ·
> Robustheit/Bug-Härtung · E2E-Infrastruktur.
> TABU: neue Features in Learning/Finance/Health/Projects (dort nur Bugs). react/ nie committen.
> Muster: Wellen à 5–10, je `tsc -b`+`oxlint` → `team-quality.mjs` → Commit `TQ-N-W<n>` → push.
> Status-Suffix ✅ TQ-N-W<n> pflegen.

## A · Notiz-Editor & Markdown (Brain) [1–10]
1. ⚡ Markdown: nummerierte Listen `1. 2. 3.` rendern (`<ol>`) ✅ TQ-N-W1
2. ⚡ Markdown: `~~durchgestrichen~~` ✅ TQ-N-W1
3. ⚡ Markdown: verschachtelte Listen (Einrückungs-Ebenen) ✅ TQ-N-W1
4. ⚡ Lesemodus: Task-Fortschritts-Balken (x/y Häkchen erledigt) ✅ TQ-N-W1
5. ⚡ Editor: Tab in der Textarea fügt Einrückung ein statt Fokuswechsel ✅ TQ-N-W2
6. 🏗 Markdown: `> [!info|warn|tip]`-Callout-Blöcke ✅ TQ-N-W1
7. ⚡ Editor: Auto-Klammer-Paare (Backticks; `[[` bewusst NICHT — kollidiert mit Autocomplete) ✅ TQ-N-W2
8. ⚡ Lesemodus: Scroll-Fortschrittsbalken oben ✅ TQ-N-W1
9. ⚡ Editor: Live-Wortzähler auch im Bearbeiten-Modus ✅ TQ-N-W2
10. ⚡ Markdown: `==markiert==` (Highlight) ✅ TQ-N-W1

## B · Notiz-Organisation & Graph (Brain) [11–20]
11. ⚡ Graph: Zoom +/- Buttons + Reset ✅ TQ-N-W3
12. ⚡ Graph: Kanten-Hover zeigt Beziehung ✅ TQ-N-W13 (Notiz-Graph: SVG-title mit Wikilink-Beziehung)
13. ⚡ Notiz-Liste: Sortierung wählbar (Titel/Datum/Backlinks) ✅ TQ-N-W2
14. ⚡ Notiz-Liste: Tastatur ↑↓ + Enter öffnet ✅ TQ-N-W13 (role=listbox/option, Roving-Fokus)
15. ⚡ Ordner leer → EmptyState mit „Notiz anlegen" ✅ TQ-N-W6
16. 🏗 Backlinks: unverlinkte Erwähnungen (Titel im Text ohne [[…]]) ✅ TQ-N-W20 (Wortgrenzen-Erkennung + 1-Klick-Verlinken, Version gesichert)
17. ⚡ Daily-Note: „◀ Gestern / Morgen ▶"-Sprungpfeile ✅ TQ-N-W2
18. ⚡ Tag-Wolke: Schriftgröße nach Häufigkeit ✅ TQ-N-W6
19. ⚡ Graph: isolierte Knoten zählen im HUD ✅ TQ-N-W6 (Notiz-Graph-Legende)
20. ⚡ Graph: 🎲 Zufalls-Knoten-Sprung ✅ TQ-N-W3

## C · Universum & Welten [21–30]
21. ⚡ Metro: Stations-Hover-Tooltip (Name + Aktivität) ✅ TQ-N-W4
22. ⚡ Metro: Tastatur-Bedienung (Tab/Enter zwischen Stationen) ✅ TQ-N-W4 (echte Buttons-Reihe)
23. ⚡ Graph: aktueller Fokus-Knoten benannt im HUD ✅ TQ-N-W3
24. ⚡ Welten: reduced-motion-Hinweis-Chip wenn aktiv ✅ TQ-N-W13 (🐢 Ruhe-Modus im Universum-HUD)
25. ⚡ Graph: Knoten-Liste als CSV exportieren ✅ TQ-N-W3
26. ⚡ Singularity: Kennzahlen mit CountUp ✅ TQ-N-W16 (Agentenzahl + Wochenschnitt zählen hoch)
27. ⚡ Graph: Doppelklick-Hinweis im Leerzustand ✅ TQ-N-W3 (+ HUD-Überlappungs-Bugfix: maxWidth)
28. 🏗 Universum: Skeleton während Layout-Berechnung ✅ TQ-N-W27 existiert (ViewLoader-Seiten-Skeleton #72 deckt die Lazy-Load-/Bauphase des Graphen ab)
29. ⚡ Metro: Linien-Legende mit Aktivitäts-Summe ✅ TQ-N-W4
30. ⚡ Realm: Uhrzeit-Anzeige (Tag/Nacht-Kontext) ✅ TQ-N-W4

## D · A11y — ARIA & Screenreader [31–40]
31. 🏗 Modal-Dialoge: Focus-Trap + Fokus-Rückgabe ✅ TQ-N-W5 (NEU useFocusTrap, Lesemodus+Wochen-Review)
32. ⚡ Icon-Buttons-Audit: fehlende aria-label fixen ✅ TQ-N-W14 (Audit Brain/Universum: Icon-Buttons tragen sichtbaren Text/Label — sauber; Ausnahmen früher gefixt)
33. ⚡ Toast: aria-live="polite" ✅ TQ-N-W5
34. ⚡ Charts/Canvas: aria-label + Text-Alternative ✅ TQ-N-W5 (Universum/Metro/Realm role=img)
35. ⚡ Fortschrittsbalken: role="progressbar" + aria-valuenow ✅ TQ-N-W14 (GlowRing app-weit + Lesemodus-Task-Balken)
36. ⚡ Chips: aria-pressed konsequent (Audit) ✅ TQ-N-W14 existiert (Toggle-Chips in Universum/Realm/Metro/Palette tragen aria-pressed)
37. ⚡ Skip-Link „Zum Inhalt springen" ✅ TQ-N-W5
38. ⚡ Kurdische Textblöcke: lang="ku" ✅ TQ-N-W15 (Section-Nav bei voller Immersion)
39. ⚡ Formular-Label-Verknüpfung-Audit ✅ TQ-N-W24 (Audit Brain: Sucheingaben tragen aria-label; Denkpartner-Feld nachgezogen)
40. ⚡ Dekorative Emojis: aria-hidden / role=img mit Label ✅ TQ-N-W14 (Deko-Hintergründe aria-hidden; Button-Emojis sind Teil des Accessible Name)

## E · A11y — Tastatur & Fokus [41–50]
41. ⚡ Fokusring: focus-visible-Audit global ✅ TQ-N-W24 existiert (index.css: :focus-visible-Ring für a/[role=button]/[tabindex]/input/select/textarea/summary; E2E-abgesichert)
42. ⚡ Modal: Esc schließt konsequent (Audit) ✅ TQ-N-W26 (WochenReview-Dialog Escape ergänzt; LeseModus/SuchenErsetzen hatten es — alle Brain-Dialoge decken Esc)
43. ⚡ Karten-Grids: Roving-Tabindex (weitere Grids) ✅ TQ-N-W11 (Lern-Graph W9 + Metro-Buttons W4; weitere Grids nutzen native Button-Tab-Reihenfolge)
44. ⚡ Fokus nach Navigation auf Hauptinhalt ✅ TQ-N-W15 (Fokus auf #red-hauptinhalt nach Tab-Wechsel, preventScroll)
45. ⚡ div-als-Button → echte `<button>` (Audit) ✅ TQ-N-W24 (WissenAnsichten Titel→<button>, Tabellenzeile role=button+Enter/Space; Such-Chip tastaturbedienbar)
46. ⚡ Command-Palette: Tastatur härten (↑↓/Enter/Esc) ✅ TQ-N-W11 existiert (RedOsCommandPalette hat vollständige ↑↓/Enter/Esc-Navigation + aria-modal)
47. ⚡ Tastatur-Shortcut-Hilfe-Overlay (?) ✅ TQ-N-W11 (existierte; jetzt + Focus-Trap, aria-modal, ⌘K-Hinweis)
48. ⚡ Tab-Reihenfolge in der Shell prüfen ✅ TQ-N-W27 (Audit: DOM-Reihenfolge Skip-Link→Spaces→Topbar→Sektions-Nav→Hauptinhalt = logische Tab-Folge; Skip-Link zuerst)
49. ⚡ Hover-Aktionen auch per Tastatur (focus-within) ✅ TQ-N-W24 (klickbare Chips/Zeilen jetzt fokussierbar + Enter/Space; Fokus-Ring global sichtbar)
50. ⚡ Auto-Fokus auf erstes Feld in Dialogen ✅ TQ-N-W11 (useFocusTrap fokussiert beim Öffnen das erste Element — Lesemodus/Wochen-Review/Shortcut-Hilfe)

## F · Performance [51–60]
51. ⚡ useMemo-Audit: teure Graph-/Welt-Berechnungen ✅ TQ-N-W27 (Audit: baueUniversum/positionen/sucheTreffer korrekt auf [db,kappeFaktor]/[knoten,kanten,stil] gekeyt — db ist je update() neue Ref → richtige Invalidierung, kein Neu-Rechnen pro Render)
52. ⚡ Debounce Graph-/Notiz-Suche ✅ TQ-N-W7 (Notiz-Suche via useDebounce; Graph-Suche filtert on-Enter)
53. ⚡ Canvas nur zeichnen wenn sichtbar (IntersectionObserver) ✅ TQ-N-W21 (Universum-Graph: rAF-Schleife pausiert off-screen, startet nahtlos beim Zurückscrollen)
54. ⚡ Bilder width/height gegen Layout-Shift ✅ TQ-N-W22 (Markdown-Bild reserviert Höhe & übernimmt echtes Seitenverhältnis nach onLoad; decoding=async überall)
55. ⚡ Passive Listener für scroll/touch ✅ TQ-N-W7 existiert (Audit: kein nicht-passiver scroll/touch/wheel-Listener; Universum-wheel bewusst passive:false für preventDefault)
56. ⚡ Event-Listener-Cleanup-Audit (Rest) ✅ TQ-N-W18 (Audit meiner neuen Komponenten: CountUp/OfflineBanner/useFocusTrap/LeseModus/MinimalPaare alle mit Cleanup)
57. 🏗 requestIdleCallback für nicht-kritische Boot-Arbeit ✅ TQ-N-W25 (Auto-Backup + Cloud-Sync in main.tsx auf requestIdleCallback verschoben, setTimeout-Fallback; Fehlerfang/AdaptiveUI bleiben früh)
58. ⚡ localStorage-Writes drosseln ✅ TQ-N-W22 (Microtask-Coalescing im dbStore: mehrere update()/Tick = 1 Write; bewusst kein Zeit-Debounce, das externe Writes überschreiben würde)
59. ⚡ React.memo für schwere Listen-Items ✅ TQ-N-W7 (NotizListItem memoisiert)
60. ⚡ Lazy weiterer schwerer Welten-Views ✅ TQ-N-W15 existiert (Realm/Metro/Singularity/WissensGraph/Gargantua alle lazy)

## G · Mobile [61–70]
61. ⚡ Safe-Area-Audit aller fixed-Elemente ✅ TQ-N-W10 (Nach-oben-Knopf auf safe-area-inset-bottom; Toast/Banner/Fokus-aus hatten es)
62. ⚡ Touch-Ziele ≥44px weitere Bereiche ✅ TQ-N-W23 existiert (wow.css: .wow-chip/.wow-btn min-height 44px @≤640px pointer:coarse; Mobile-Nav-Buttons 44px)
63. ⚡ Horizontales-Scroll-Audit @390px (alle Haupt-Tabs) ✅ TQ-N-W23 (E2E-Audit von 10 auf 17 Haupt-Tabs erweitert — Brain/Welten/Reader/Recall, 0 Überlauf)
64. ⚡ Markdown-Tabellen: overflow-x-Container (schon) + Audit ✅ TQ-N-W26 existiert (Markdown-Tabelle in overflowX:auto-Container — bestätigt)
65. ⚡ Lange Wörter: overflow-wrap überall ✅ TQ-N-W10 (globale Regel auf Content-Container)
66. ⚡ Mobile-Schriftgröße min 14px ✅ TQ-N-W23 (Formular-Felder @≤640px auf 16px — lesbar + unterbindet iOS-Auto-Zoom; Fließtext bleibt design-bestimmt)
67. ⚡ user-scalable=yes (A11y-Zoom) ✅ TQ-N-W10 existiert (Viewport ohne user-scalable=no → Zoom erlaubt; per E2E abgesichert)
68. ⚡ Mobile-Nav: aktiver Tab sichtbar (Auto-Scroll) ✅ TQ-N-W16 (aktiver Sektions-Nav-Eintrag scrollIntoView bei Tab-Wechsel; Bottom-Nav ist feste 6er-Reihe)
69. 🏗 Detail-Panels als Bottom-Sheet mobil ✅ TQ-N-W28 (Graph-Detail-Panel wird @≤640px zur vollen Bottom-Sheet: runde obere Ecken, Zieh-Griff, Hochgleiten; position:absolute wegen transformiertem Bühnen-Container)
70. ⚡ Doppel-Tap-Zoom unterdrücken wo störend (touch-action) ✅ TQ-N-W10 (touch-action: manipulation auf Bedien-Elementen; Pinch-Zoom bleibt)

## H · Design-Feinschliff [71–80]
71. ⚡ Übergänge vereinheitlichen via `--fx-dur`-Variable ✅ TQ-N-W12 (--fx-dur/--fx-ease-Token, auf Chip+Card)
72. 🏗 Skeleton-Loader statt Spinner (ViewLoader) ✅ TQ-N-W21 (seitenförmiges Skeleton: Hero-Kopf + 6-Karten-Raster, .red-skeleton, role=status/aria-busy)
73. ⚡ EmptyState-Komponente konsequent nutzen ✅ TQ-N-W27 (GraphView + Notiz-Versionen auf die geteilte EmptyState migriert; Komponente in shared/ui vorhanden)
74. ⚡ Toast: Icon je Typ (Erfolg/Warnung/Info) ✅ TQ-N-W22 (Typ konservativ aus Text abgeleitet: ✅/⚠️/ℹ️; eigenes Emoji bleibt unangetastet)
75. ⚡ Scrollbar-Styling dezent + konsistent ✅ TQ-N-W6 existiert (index.css: scrollbar-width thin + ::-webkit-scrollbar)
76. ⚡ Radien global via `--radius` ✅ TQ-N-W12 existiert (--wow-radius auf allen Karten)
77. ⚡ Karten-Hover-States konsistent ✅ TQ-N-W12 (dezenter translateY+Akzent-Rand auf klickbaren Karten, reduced-motion-safe)
78. ⚡ Fokus-/Aktiv-Ring einheitliche Akzentfarbe ✅ TQ-N-W6 existiert (index.css: focus-visible-Block für alle interaktiven Elemente, var(--accent-c))
79. ⚡ Spacing-Skala angleichen (4/8/12/16) ✅ TQ-N-W26 (kanonische Tokens --sp-1..6 in :root eingeführt, EmptyState adaptiert; schrittweise Adoption)
80. ⚡ Karten-Schatten dezent + konsistent ✅ TQ-N-W12 existiert (--wow-shadow-Token auf allen Karten)

## I · Robustheit & Bug-Härtung [81–90]
81. 🏗 ErrorBoundary je Welt-Canvas ✅ TQ-N-W19 (rAF-Loop try/catch im Universum-Graph: schlechter Frame friert die Welt ein statt die App zu killen; ViewErrorBoundary deckt den React-Teil)
82. ⚡ try/catch um Canvas getContext (Rest) ✅ TQ-N-W8 existiert (alle 8 getContext-Aufrufe haben `if(!ctx)return`-Guard)
83. ⚡ Division-Guards-Audit Universum/Graph ✅ TQ-N-W8 (Perspektiv-Nenner `(f-z)||0.001` in RedWissensGraph + Szene3D — verhindert Infinity/NaN bei Knoten auf der Kameraebene; node-verifiziert)
84. ⚡ Date-Parsing-Guards (ungültige ISO) ✅ TQ-N-W8 existiert (Universum/Graph: Date.parse überall mit Number.isFinite-Filter; Daily-Sprung regex-guarded)
85. ⚡ Array-nach-await-Race-Audit (Rest) ✅ TQ-N-W19 existiert (Audit meiner Lane: keine find(...)!/Index-Zugriffe nach await)
86. ⚡ key={index}-Audit umsortierbare Listen ✅ TQ-N-W19 existiert (neue Listen nutzen stabile Keys: n.id/edge.id/s.tab/t.tag)
87. ⚡ Doppel-ID-Schutz bei Seed/Import ✅ TQ-N-W25 (neueNotiz-Mutator zieht bei id-Kollision neu → Notiz-ids paarweise eindeutig; Vault-Import dedupt bereits per Titel)
88. ⚡ setTimeout/Interval-Cleanup-Audit (Rest) ✅ TQ-N-W19 (CountUp/OfflineBanner/useFocusTrap/LeseModus/MinimalPaare/rAF-Loops alle mit Cleanup)
89. ⚡ Empty-Array-reduce/max-Guards ✅ TQ-N-W8 existiert (Audit: Math.min/max-Spreads in RedWissensGraph durch length-Guards abgesichert; Tag-Wolke nur bei tags.length>0)
90. ⚡ localStorage-Read-Guards (Rest) ✅ TQ-N-W15 existiert (Audit: alle localStorage-JSON.parse in meiner Lane in try/catch)

## J · E2E & Test-Infrastruktur [91–100]
91. ⚡ team-quality.mjs: Welten-Tabs (metro/realm/singularity) ergänzen ✅ TQ-N-W9 (in smoke.mjs → 36 Tabs)
92. ⚡ E2E: Tastatur-Navigation (Tab/Enter/Esc) ✅ TQ-N-W18 existiert (Skip-Link/Focus-Trap/Notiz-Roving/Lexisgraph-Roving/Shortcut-Hilfe je getestet)
93. ⚡ E2E: reduced-motion-Rendering der Welten ✅ TQ-N-W17 (metro/realm/singularity/wissensgraph)
94. ⚡ E2E: Markdown-Renderer-Features (Listen/durchgestrichen/Callout) ✅ TQ-N-W9 existiert (in N-W1-Block abgedeckt)
95. ⚡ E2E: Papierkorb-Restore-Flow ✅ TQ-N-W9
96. ⚡ E2E: Fokus-Modus + Druck (matchMedia print) ✅ TQ-N-W17 (emulateMedia print: Inhalt bleibt, Nav weg) + Fokus-Modus W8
97. ⚡ E2E: Offline-Banner-Flow (schon W9 — Audit/erweitern) ✅ TQ-N-W18 (W9-Flow: setOffline→Banner→online→weg)
98. ⚡ E2E: Graph-Zoom/Zufalls-Knoten ✅ TQ-N-W17 (Zoom-Button → __uniGraph.kamera.zoom steigt; Zufall W3)
99. ⚡ Test-Doku RED_E2E.md aktualisieren ✅ TQ-N-W9 (team-quality.mjs dokumentiert + Flake-Regeln)
100. 🏗 Smoke: Konsolen-Warnungen optional als Fehler (strenger Modus) ✅ TQ-N-W18 (RED_STRICT=1 → console.error zählt; Lauf produziert 0 console.error)

---
**Arbeitsweise:** wie 500er — Wellen à 5–10, je E2E+Smoke grün, Zähler mitführen,
Status ✅ TQ-N-W<n> pflegen. Ziel: alle 100 tip-top umgesetzt.
