# Graph Report - BABAT-RED  (2026-07-03)

## Corpus Check
- 153 files · ~110,530 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1723 nodes · 4145 edges · 83 communities (73 shown, 10 thin omitted)
- Extraction: 81% EXTRACTED · 19% INFERRED · 0% AMBIGUOUS · INFERRED: 778 edges (avg confidence: 0.77)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8733cd57`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_schema.ts|schema.ts]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_useDB|useDB]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_App.tsx|App.tsx]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_esc|esc]]
- [[_COMMUNITY_iso|iso]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_useDB.ts|useDB.ts]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_kalender.js|kalender.js]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_date.ts|date.ts]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_fmtDate|fmtDate]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 33|Community 33]]
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_BaustelleView.tsx|BaustelleView.tsx]]
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 37|Community 37]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 39|Community 39]]
- [[_COMMUNITY_Community 40|Community 40]]
- [[_COMMUNITY_Community 41|Community 41]]
- [[_COMMUNITY_MemoryService|MemoryService]]
- [[_COMMUNITY_Community 43|Community 43]]
- [[_COMMUNITY_Community 44|Community 44]]
- [[_COMMUNITY_Community 45|Community 45]]
- [[_COMMUNITY_Community 46|Community 46]]
- [[_COMMUNITY_Community 47|Community 47]]
- [[_COMMUNITY_Community 48|Community 48]]
- [[_COMMUNITY_GesundheitView.tsx|GesundheitView.tsx]]
- [[_COMMUNITY_InsightsDashboard.tsx|InsightsDashboard.tsx]]
- [[_COMMUNITY_Community 51|Community 51]]
- [[_COMMUNITY_Community 52|Community 52]]
- [[_COMMUNITY_renderKnowledgeDashboard|renderKnowledgeDashboard]]
- [[_COMMUNITY_Community 54|Community 54]]
- [[_COMMUNITY_Community 55|Community 55]]
- [[_COMMUNITY_ai.types.ts|ai.types.ts]]
- [[_COMMUNITY_Community 57|Community 57]]
- [[_COMMUNITY_Community 58|Community 58]]
- [[_COMMUNITY_Community 59|Community 59]]
- [[_COMMUNITY_Community 60|Community 60]]
- [[_COMMUNITY_Community 61|Community 61]]
- [[_COMMUNITY_Community 62|Community 62]]
- [[_COMMUNITY_Community 64|Community 64]]
- [[_COMMUNITY_Community 65|Community 65]]
- [[_COMMUNITY_Community 66|Community 66]]
- [[_COMMUNITY_Community 67|Community 67]]
- [[_COMMUNITY_showWorkspace|showWorkspace]]
- [[_COMMUNITY_MotionShell.tsx|MotionShell.tsx]]
- [[_COMMUNITY_EinkaufslisteView.tsx|EinkaufslisteView.tsx]]
- [[_COMMUNITY_renderLearningPage|renderLearningPage]]
- [[_COMMUNITY_RezepteView.tsx|RezepteView.tsx]]
- [[_COMMUNITY_InsightsService|InsightsService]]
- [[_COMMUNITY_renderWsDashboard|renderWsDashboard]]
- [[_COMMUNITY_ai.config.ts|ai.config.ts]]
- [[_COMMUNITY_NotfallView.tsx|NotfallView.tsx]]
- [[_COMMUNITY_similarity.ts|similarity.ts]]
- [[_COMMUNITY_elThemaDone|elThemaDone]]
- [[_COMMUNITY_addAutoEintrag|addAutoEintrag]]

## God Nodes (most connected - your core abstractions)
1. `save()` - 197 edges
2. `useDB()` - 108 edges
3. `iso()` - 100 edges
4. `iso()` - 62 edges
5. `esc()` - 56 edges
6. `uid()` - 54 edges
7. `showToast()` - 44 edges
8. `val()` - 43 edges
9. `useToast()` - 42 edges
10. `DB` - 37 edges

## Surprising Connections (you probably didn't know these)
- `Wiederholen()` --calls--> `fachName()`  [INFERRED]
  app/src/features/lernen/components/LernenView.tsx → js/schule.js
- `openMenu()` --calls--> `esc()`  [INFERRED]
  js/auth.js → js/utils.js
- `editArbeit()` --calls--> `esc()`  [INFERRED]
  js/baustelle.js → js/utils.js
- `toggleArbeitTyp()` --calls--> `val()`  [INFERRED]
  js/baustelle.js → js/utils.js
- `save()` --calls--> `haptic()`  [INFERRED]
  js/db.js → js/misc.js

## Import Cycles
- None detected.

## Communities (83 total, 10 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (53): addToSparziel(), allGrades(), applyThemeEx(), AUTO_KATS, autoDarkMode(), autoZielFortschritt(), bestGrade(), CHANGELOG (+45 more)

### Community 1 - "Community 1"
Cohesion: 0.06
Nodes (61): showBackupToast(), addFinanz(), bezahltSchuld(), delFinanz(), delSchuld(), finanzStatsHtml(), renderFinanceSpacePage(), renderFinanzen() (+53 more)

### Community 2 - "Community 2"
Cohesion: 0.10
Nodes (21): ELECTRIC_NIV_CARDS, ELECTRIC_PART_LIBRARY, ELECTRIC_SCHEMAS, ELECTRIC_SUBJECTS, electricGetPart(), electricPartTerminalType(), electricSelectTerminal(), electricSimState (+13 more)

### Community 3 - "Community 3"
Cohesion: 0.06
Nodes (39): Elektriker, Berechnungen(), CalcMode, ElektrikerView(), Mode, PruefungAktiv(), Simulator(), EL_SIM_COMPS (+31 more)

### Community 4 - "Community 4"
Cohesion: 0.08
Nodes (33): Command, CommandPaletteProps, RedOsCommandPalette(), isSpaceId(), isTabId(), parseRedRoute(), RedRoute, routeForSpace() (+25 more)

### Community 5 - "Community 5"
Cohesion: 0.10
Nodes (42): buildTagesplan(), getNextGrammName(), GRAMM, NIV_FARBE, NIV_LABEL, NIVEAUS, renderSpDashboard(), renderSpFehler() (+34 more)

### Community 6 - "schema.ts"
Cohesion: 0.05
Nodes (39): AgentChat, AgentNachricht, AutomationEintrag, AutoTracking, AutoTrackingFahrzeug, BlutdruckEintrag, ElFehler, ElPruefungResult (+31 more)

### Community 7 - "Community 7"
Cohesion: 0.08
Nodes (40): addToTrash(), delPruefung(), todoDrop(), addFach(), addHA(), addNote(), addSemester(), addTodo() (+32 more)

### Community 8 - "useDB"
Cohesion: 0.16
Nodes (16): FinanzEintrag, FinanzUebersicht(), FinanzUebersichtProps, addEintrag(), computeTotals(), CsvZeile, deleteEintrag(), FinanzenTotals (+8 more)

### Community 9 - "Community 9"
Cohesion: 0.10
Nodes (35): PasswortEintrag, VaultBox, VaultMeta, hint, authRequest(), AuthResponse, clearSession(), CloudBackupRow (+27 more)

### Community 10 - "Community 10"
Cohesion: 0.10
Nodes (36): SprachLernstand, Vokabel, Fehlerbuch(), Flashcard(), Grammatik(), GrammThemaDetail(), Mode, Quiz() (+28 more)

### Community 11 - "App.tsx"
Cohesion: 0.13
Nodes (18): Toast(), ToastProps, Schuld, CsvImport(), FinanzenView(), SchuldenTracker(), SchuldenTrackerProps, SparzielTracker() (+10 more)

### Community 12 - "Community 12"
Cohesion: 0.07
Nodes (45): renderStatistik(), finKontoUpdate(), finVermoegenChartHtml(), calcStreak(), delGewohnheit(), renderGewohnheiten(), toggleGewohnheit(), addDays() (+37 more)

### Community 13 - "esc"
Cohesion: 0.09
Nodes (31): bEntries(), bRange(), printStunden(), siteName(), buchCard(), deleteAccount(), einkaufItem(), eventQR() (+23 more)

### Community 14 - "iso"
Cohesion: 0.17
Nodes (17): Gewohnheit, GewohnheitenView(), GewohnheitenViewProps, addGewohnheit(), bestStreak(), calcStreak(), deleteGewohnheit(), rate30() (+9 more)

### Community 15 - "Community 15"
Cohesion: 0.10
Nodes (34): Fach, NoteEintrag, FachDetail(), FaecherListe(), Hausaufgaben(), Mode, Pruefungen(), STUNDEN (+26 more)

### Community 16 - "Community 16"
Cohesion: 0.08
Nodes (20): ACHIEVEMENTS, _aiHist, _buildAICtx(), calcTrend(), listBackups(), _patch3DFlashcard(), performAutoBackup(), renderNoteTrendSVG() (+12 more)

### Community 17 - "useDB.ts"
Cohesion: 0.05
Nodes (73): createDefaultDB(), createDefaultRedOs(), DB, WissenNotiz, WissenOrdner, DBStore, deepMerge(), Listener (+65 more)

### Community 18 - "Community 18"
Cohesion: 0.12
Nodes (24): EL_SIM_COMPS, EL_THEMEN, EL_VORSCHRIFTEN, EL_WERKZEUGE, elCalcHtml(), elGo(), _elPruefungAntworten, _elSimCells (+16 more)

### Community 19 - "Community 19"
Cohesion: 0.09
Nodes (30): backupBanner(), closeModal(), addSite(), bRefDate, delArbeit(), delFoto(), delSite(), editArbeit() (+22 more)

### Community 20 - "Community 20"
Cohesion: 0.15
Nodes (19): Theme, CloudSync(), EinstellungenView(), addKat(), applyFontSize(), applyPresetTheme(), delKat(), FONT_SIZES (+11 more)

### Community 21 - "Community 21"
Cohesion: 0.08
Nodes (23): dependencies, motion, react, react-dom, tailwindcss, @tailwindcss/vite, devDependencies, oxlint (+15 more)

### Community 22 - "Community 22"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+11 more)

### Community 23 - "kalender.js"
Cohesion: 0.09
Nodes (29): DashboardProps, DEFAULT_FAVORITES, DEFAULT_WIDGETS, LearningOsOverview(), WidgetId, FinanceCommandCenter(), KnowledgeBrainCenter(), LearningMissionControl() (+21 more)

### Community 24 - "Community 24"
Cohesion: 0.18
Nodes (16): addBlutdruck(), addGewicht(), addKalorie(), addKalorieCustom(), addMedikament(), addSchlaf(), addWasser(), delMedikament() (+8 more)

### Community 25 - "Community 25"
Cohesion: 0.14
Nodes (22): FinanceOsOverview(), RedOsDashboard(), circuitPulseVariants, FinanceMotionMockup(), LearningMotionMockup(), MockupProps, HausaufgabeEintrag, HomeView() (+14 more)

### Community 26 - "date.ts"
Cohesion: 0.14
Nodes (18): HealthSpaceDashboard(), FinanzAnalyse(), MONATE, MonatsVerlauf(), kategorienAnalyse(), monatsBericht, monatsTrend(), verfuegbareMonate() (+10 more)

### Community 27 - "Community 27"
Cohesion: 0.07
Nodes (37): ALL_VIEWS, checkBackupReminder(), closeInlineSearch(), forgotPassword(), forgotPasswordSB(), gateLang(), gateSubmit(), globalSearch() (+29 more)

### Community 28 - "Community 28"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 29 - "fmtDate"
Cohesion: 0.10
Nodes (25): renderWoche(), geburtstagHeuteKontakte(), hausaufgabenHomeWidget(), homeBanner(), notenHomeWidget(), notenVergleich(), pruefungsCountdownWidget(), renderHome() (+17 more)

### Community 30 - "Community 30"
Cohesion: 0.26
Nodes (14): DokumentMeta, DokumenteView(), addDokument(), alleTags(), deleteDokument(), deleteFile(), filterDokumente(), formatSize() (+6 more)

### Community 31 - "Community 31"
Cohesion: 0.08
Nodes (9): CachedEmbedding, EmbeddingService, SearchMode, SearchOptions, SearchResult, SemanticSearchService, EmbeddingCache, EmbeddingResult (+1 more)

### Community 32 - "Community 32"
Cohesion: 0.28
Nodes (14): copyVaultPw(), delPw(), lockVault(), migrateVaultEntries(), renderPasswort(), revealPw(), setupVault(), unlockVault() (+6 more)

### Community 33 - "Community 33"
Cohesion: 0.11
Nodes (44): save(), uid(), addSchuld(), addGewohnheit(), saveEvent(), addBuch(), addEinkauf(), addFlashcard() (+36 more)

### Community 34 - "Community 34"
Cohesion: 0.13
Nodes (14): background_color, categories, description, dir, display, icons, lang, name (+6 more)

### Community 35 - "BaustelleView.tsx"
Cohesion: 0.25
Nodes (11): BaustelleEintrag, TYP_ICONS, addEintrag(), addSite(), deleteEintrag(), deleteSite(), entryHours(), NeuerEintrag (+3 more)

### Community 36 - "Community 36"
Cohesion: 0.11
Nodes (31): Flashcard, LernplanEintrag, PruefungEintrag, QuizErgebnis, AnstehendePruefung, LernenView(), Modus, panel (+23 more)

### Community 37 - "Community 37"
Cohesion: 0.29
Nodes (8): elQuizAntwort(), addXP(), checkAchievements(), _levelFromXP(), renderXPBar(), _showXPPop(), _xpData(), _xpForLevel()

### Community 38 - "Community 38"
Cohesion: 0.17
Nodes (11): name, private, scripts, dev, graph, graph:callflow, graph:check, graph:tree (+3 more)

### Community 39 - "Community 39"
Cohesion: 0.16
Nodes (17): renderAll(), unlockSync(), DB, deepMerge(), load(), importEncrypted(), restoreTrash(), setLang() (+9 more)

### Community 40 - "Community 40"
Cohesion: 0.15
Nodes (16): App(), AutoEintrag, AutoViewProps, TYP_ICONS, addAutoEintrag(), deleteAutoEintrag(), NeuerAutoEintrag, updateFahrzeug() (+8 more)

### Community 41 - "Community 41"
Cohesion: 0.33
Nodes (8): Kontakt, KontakteView(), KontakteViewProps, addKontakt(), deleteKontakt(), filterKontakte(), groupKontakte(), NeuerKontakt

### Community 42 - "MemoryService"
Cohesion: 0.18
Nodes (5): MemoryService, MemoryStore, AiMemory, MemoryItem, MemoryOperation

### Community 43 - "Community 43"
Cohesion: 0.36
Nodes (7): Buch, BuecherView(), BuecherViewProps, addBuch(), deleteBuch(), NeuesBuch, updateBuchStatus()

### Community 44 - "Community 44"
Cohesion: 0.09
Nodes (27): applyTheme(), toggleDark(), addArbeit(), resizeImage(), stempelEnde(), stempelStart(), _fetchLoc(), fetchWetter() (+19 more)

### Community 45 - "Community 45"
Cohesion: 0.36
Nodes (9): elCalcKabel(), elCalcLeistung(), elCalcOhm(), elCalcReihe(), elCalcSicherung(), elCalcSpfall(), elDB(), elRes() (+1 more)

### Community 46 - "Community 46"
Cohesion: 0.22
Nodes (9): exportICS(), checkVersionAndBackup(), exportCSV(), exportDataWithHistory(), exportICSWithToast(), showInfo(), toggleGlobalTimer(), dl() (+1 more)

### Community 47 - "Community 47"
Cohesion: 0.48
Nodes (5): Erinnerung, ErinnerungenViewProps, addErinnerung(), deleteErinnerung(), erledigtErinnerung()

### Community 48 - "Community 48"
Cohesion: 0.20
Nodes (16): KalenderEvent, HomeData, EMPTY, KalenderView(), KalenderViewProps, RECUR_LABELS, addDays(), addEvent() (+8 more)

### Community 49 - "GesundheitView.tsx"
Cohesion: 0.24
Nodes (14): GesundheitView(), GesundheitViewProps, addBlutdruck(), addGewicht(), addSchlaf(), addWasser(), calcBMI(), deleteBlutdruck() (+6 more)

### Community 50 - "InsightsDashboard.tsx"
Cohesion: 0.14
Nodes (7): useInsights(), UseInsightsOptions, UseInsightsState, AnalysisPanel(), getMostUsedTag(), InsightsDashboard(), InsightsDashboardProps

### Community 51 - "Community 51"
Cohesion: 0.24
Nodes (12): emptyState(), addErinnerung(), delErinnerung(), erledigtErinnerung(), initErinnerungen(), renderErinnerungen(), scheduleErinnerung(), addKontakt() (+4 more)

### Community 52 - "Community 52"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 53 - "renderKnowledgeDashboard"
Cohesion: 0.13
Nodes (16): deleteKnowledgeNote(), knowledgeBacklinks(), knowledgeEditor(), knowledgeLinks(), knowledgeNotes(), knowledgeReader(), markdownLite(), openKnowledgeEditor() (+8 more)

### Community 54 - "Community 54"
Cohesion: 0.16
Nodes (15): electricAddPart(), electricClearBuilder(), electricIsClosed(), electricLoadBuilderExample(), electricPowerFlags(), electricSimPlay(), electricSimStop(), electricSimZoom() (+7 more)

### Community 55 - "Community 55"
Cohesion: 0.20
Nodes (11): expandEvents(), Bericht(), gradeColor(), StatistikView(), addDays(), computeStatistik(), FachZeile, MON (+3 more)

### Community 56 - "ai.types.ts"
Cohesion: 0.15
Nodes (11): AICallOptions, AIMessage, DuplicatePair, AIConfig, EmbeddingConfig, InsightResult, SearchMode, SearchResult (+3 more)

### Community 58 - "Community 58"
Cohesion: 0.22
Nodes (7): InsightCard(), InsightCardProps, severityConfig, typeConfig, InsightList(), InsightListProps, InsightPanelProps

### Community 59 - "Community 59"
Cohesion: 0.33
Nodes (3): checks, html, scriptPaths

### Community 70 - "showWorkspace"
Cohesion: 0.27
Nodes (11): closeMenu(), lock(), getWs(), openProfileMoreMenu(), renderProfilePage(), renderSubNav(), showProfilePage(), showWorkspace() (+3 more)

### Community 72 - "MotionShell.tsx"
Cohesion: 0.29
Nodes (6): MotionPage(), cardHover, navHover, pageVariants, premiumEase, spaceSwitchVariants

### Community 73 - "EinkaufslisteView.tsx"
Cohesion: 0.33
Nodes (7): EinkaufItem, EinkaufslisteView(), EinkaufslisteViewProps, addEinkauf(), clearEinkauf(), deleteEinkauf(), toggleEinkauf()

### Community 74 - "renderLearningPage"
Cohesion: 0.25
Nodes (9): learningCircuitMock(), learningMetric(), learningModules(), renderLearningElectrician(), renderLearningExam(), renderLearningGrades(), renderLearningOverview(), renderLearningPage() (+1 more)

### Community 75 - "RezepteView.tsx"
Cohesion: 0.32
Nodes (6): Rezept, RezepteView(), RezepteViewProps, addRezept(), deleteRezept(), NeuesRezept

### Community 77 - "renderWsDashboard"
Cohesion: 0.25
Nodes (8): learningStats(), renderArbeitDashboard(), renderFinanzenDashboard(), renderLernenDashboard(), renderPreparedSpaceDashboard(), renderSchuleDashboard(), renderWsDashboard(), toggleGewohnheitDash()

### Community 78 - "ai.config.ts"
Cohesion: 0.48
Nodes (4): aiConfig, embeddingConfig, isValidAIConfig(), isValidEmbeddingConfig()

### Community 79 - "NotfallView.tsx"
Cohesion: 0.47
Nodes (4): NotfallView(), NotfallViewProps, addNotfall(), deleteNotfall()

### Community 81 - "elThemaDone"
Cohesion: 0.40
Nodes (6): elBack(), elPruefungAbschliessen(), elThemaDone(), elUpdateStreak(), launchKonfetti(), _showLevelUp()

### Community 82 - "addAutoEintrag"
Cohesion: 0.70
Nodes (4): addAutoEintrag(), delAutoEintrag(), editFahrzeug(), renderAuto()

## Knowledge Gaps
- **289 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+284 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Wiederholen()` connect `Community 36` to `Community 7`, `kalender.js`?**
  _High betweenness centrality (0.421) - this node is a cross-community bridge._
- **Why does `fachName()` connect `Community 7` to `Community 33`, `Community 36`?**
  _High betweenness centrality (0.421) - this node is a cross-community bridge._
- **Why does `pruefungZuKalender()` connect `Community 33` to `Community 0`, `Community 1`, `Community 44`, `Community 7`?**
  _High betweenness centrality (0.349) - this node is a cross-community bridge._
- **Are the 196 inferred relationships involving `save()` (e.g. with `checkBackupReminder()` and `gateLang()`) actually correct?**
  _`save()` has 196 INFERRED edges - model-reasoned connections that need verification._
- **Are the 91 inferred relationships involving `iso()` (e.g. with `unlock()` and `bRange()`) actually correct?**
  _`iso()` has 91 INFERRED edges - model-reasoned connections that need verification._
- **Are the 55 inferred relationships involving `esc()` (e.g. with `openMenu()` and `runGlobalSearch()`) actually correct?**
  _`esc()` has 55 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _289 weakly-connected nodes found - possible documentation gaps or missing edges._