# Graph Report - BABAT RED  (2026-07-02)

## Corpus Check
- 111 files · ~82,872 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1349 nodes · 3263 edges · 73 communities (65 shown, 8 thin omitted)
- Extraction: 77% EXTRACTED · 23% INFERRED · 0% AMBIGUOUS · INFERRED: 742 edges (avg confidence: 0.78)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `124d92c8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 23|Community 23]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 33|Community 33]]
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_Community 35|Community 35]]
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 37|Community 37]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 39|Community 39]]
- [[_COMMUNITY_Community 40|Community 40]]
- [[_COMMUNITY_Community 41|Community 41]]
- [[_COMMUNITY_Community 42|Community 42]]
- [[_COMMUNITY_Community 43|Community 43]]
- [[_COMMUNITY_Community 44|Community 44]]
- [[_COMMUNITY_Community 45|Community 45]]
- [[_COMMUNITY_Community 46|Community 46]]
- [[_COMMUNITY_Community 47|Community 47]]
- [[_COMMUNITY_Community 48|Community 48]]
- [[_COMMUNITY_Community 49|Community 49]]
- [[_COMMUNITY_Community 50|Community 50]]
- [[_COMMUNITY_Community 51|Community 51]]
- [[_COMMUNITY_Community 52|Community 52]]
- [[_COMMUNITY_Community 53|Community 53]]
- [[_COMMUNITY_Community 54|Community 54]]
- [[_COMMUNITY_Community 55|Community 55]]
- [[_COMMUNITY_Community 56|Community 56]]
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
- [[_COMMUNITY_EinkaufslisteView.tsx|EinkaufslisteView.tsx]]

## God Nodes (most connected - your core abstractions)
1. `save()` - 186 edges
2. `iso()` - 100 edges
3. `useDB()` - 80 edges
4. `uid()` - 51 edges
5. `esc()` - 51 edges
6. `iso()` - 47 edges
7. `showToast()` - 43 edges
8. `useToast()` - 42 edges
9. `val()` - 42 edges
10. `showBackupToast()` - 35 edges

## Surprising Connections (you probably didn't know these)
- `openMenu()` --calls--> `esc()`  [INFERRED]
  js/auth.js → js/utils.js
- `editArbeit()` --calls--> `esc()`  [INFERRED]
  js/baustelle.js → js/utils.js
- `toggleArbeitTyp()` --calls--> `val()`  [INFERRED]
  js/baustelle.js → js/utils.js
- `save()` --calls--> `haptic()`  [INFERRED]
  js/db.js → js/misc.js
- `finAktieKursUpdate()` --calls--> `save()`  [INFERRED]
  js/finanzen-pro.js → js/db.js

## Import Cycles
- None detected.

## Communities (73 total, 8 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (44): addToSparziel(), allGrades(), applyThemeEx(), AUTO_KATS, autoDarkMode(), autoZielFortschritt(), bestGrade(), CHANGELOG (+36 more)

### Community 1 - "Community 1"
Cohesion: 0.06
Nodes (61): showBackupToast(), addFinanz(), bezahltSchuld(), delFinanz(), delSchuld(), finanzStatsHtml(), renderFinanceSpacePage(), renderFinanzen() (+53 more)

### Community 2 - "Community 2"
Cohesion: 0.06
Nodes (62): closeMenu(), lock(), ELECTRIC_NIV_CARDS, ELECTRIC_PART_LIBRARY, ELECTRIC_SCHEMAS, ELECTRIC_SUBJECTS, electricAddPart(), electricClearBuilder() (+54 more)

### Community 3 - "Community 3"
Cohesion: 0.07
Nodes (41): CalcMode, Dashboard(), Mode, Pruefungen(), Statistiken(), ThemaDetail(), Theorie(), EL_SIM_COMPS (+33 more)

### Community 4 - "Community 4"
Cohesion: 0.11
Nodes (46): closeModal(), save(), uid(), addSchuld(), addGewohnheit(), saveEvent(), addBuch(), addEinkauf() (+38 more)

### Community 5 - "Community 5"
Cohesion: 0.10
Nodes (45): buildTagesplan(), getNextGrammName(), GRAMM, NIV_FARBE, NIV_LABEL, NIVEAUS, renderSpDashboard(), renderSpFehler() (+37 more)

### Community 6 - "Community 6"
Cohesion: 0.05
Nodes (41): AutoTracking, AutoTrackingFahrzeug, BlutdruckEintrag, Elektriker, ElFehler, ElPruefungResult, FinanzenExtra, FinanzenState (+33 more)

### Community 7 - "Community 7"
Cohesion: 0.08
Nodes (39): delEvent(), addToTrash(), delPruefung(), todoDrop(), addFach(), addHA(), addNote(), addTodo() (+31 more)

### Community 8 - "Community 8"
Cohesion: 0.09
Nodes (36): FinanzEintrag, Berechnungen(), PruefungAktiv(), Simulator(), CsvImport(), FinanzAnalyse(), MONATE, FinanzUebersicht() (+28 more)

### Community 9 - "Community 9"
Cohesion: 0.10
Nodes (35): PasswortEintrag, VaultBox, VaultMeta, hint, authRequest(), AuthResponse, clearSession(), CloudBackupRow (+27 more)

### Community 10 - "Community 10"
Cohesion: 0.11
Nodes (34): Vokabel, Fehlerbuch(), Flashcard(), Grammatik(), GrammThemaDetail(), Mode, Quiz(), SprachDashboard() (+26 more)

### Community 11 - "Community 11"
Cohesion: 0.12
Nodes (21): App(), TABS, Toast(), ToastProps, ElektrikerView(), FinanzenView(), SparzielTracker(), SparzielTrackerProps (+13 more)

### Community 12 - "Community 12"
Cohesion: 0.10
Nodes (36): renderStatistik(), finKontoUpdate(), finVermoegenChartHtml(), addDays(), countdownBox(), expandEvents(), iso(), checkAutoBackup() (+28 more)

### Community 13 - "Community 13"
Cohesion: 0.08
Nodes (34): buchCard(), deleteAccount(), einkaufItem(), eventQR(), exportSemesterPDF(), jahresberichtPDF(), kiLernplan(), monatsReportPDF() (+26 more)

### Community 14 - "Community 14"
Cohesion: 0.19
Nodes (17): Gewohnheit, BaustelleView(), updateStreak(), GewohnheitenView(), GewohnheitenViewProps, addGewohnheit(), bestStreak(), calcStreak() (+9 more)

### Community 15 - "Community 15"
Cohesion: 0.12
Nodes (28): Fach, FachDetail(), Mode, STUNDEN, TAGE, addFach(), addHausaufgabe(), addNote() (+20 more)

### Community 16 - "Community 16"
Cohesion: 0.08
Nodes (18): ACHIEVEMENTS, _aiHist, _buildAICtx(), listBackups(), performAutoBackup(), renderXPBar(), _saveWidgetOrder(), sendAIMessage() (+10 more)

### Community 17 - "Community 17"
Cohesion: 0.12
Nodes (15): createDefaultDB(), DB, Schuld, DBStore, deepMerge(), Listener, uid(), addSchuld() (+7 more)

### Community 18 - "Community 18"
Cohesion: 0.12
Nodes (24): EL_SIM_COMPS, EL_THEMEN, EL_VORSCHRIFTEN, EL_WERKZEUGE, elCalcHtml(), elGo(), _elPruefungAntworten, _elSimCells (+16 more)

### Community 19 - "Community 19"
Cohesion: 0.13
Nodes (23): addSite(), bRefDate, delArbeit(), delFoto(), delSite(), editArbeit(), entryHours(), manageSites() (+15 more)

### Community 20 - "Community 20"
Cohesion: 0.14
Nodes (21): Theme, CloudSync(), EinstellungenView(), addKat(), applyFontSize(), applyPresetTheme(), delKat(), FONT_SIZES (+13 more)

### Community 21 - "Community 21"
Cohesion: 0.09
Nodes (22): dependencies, react, react-dom, tailwindcss, @tailwindcss/vite, devDependencies, oxlint, @types/node (+14 more)

### Community 22 - "Community 22"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+11 more)

### Community 23 - "Community 23"
Cohesion: 0.16
Nodes (16): backupBanner(), baselFerien(), berichtTable(), calRef, easter(), eventModal(), eventsOnDay(), filterEv() (+8 more)

### Community 24 - "Community 24"
Cohesion: 0.18
Nodes (16): addBlutdruck(), addGewicht(), addKalorie(), addKalorieCustom(), addMedikament(), addSchlaf(), addWasser(), delMedikament() (+8 more)

### Community 25 - "Community 25"
Cohesion: 0.21
Nodes (16): KalenderEvent, EMPTY, KalenderView(), KalenderViewProps, RECUR_LABELS, addDays(), addEvent(), deleteEvent() (+8 more)

### Community 26 - "Community 26"
Cohesion: 0.12
Nodes (24): GesundheitView(), GesundheitViewProps, addBlutdruck(), addGewicht(), addSchlaf(), addWasser(), calcBMI(), deleteBlutdruck() (+16 more)

### Community 27 - "Community 27"
Cohesion: 0.14
Nodes (14): ALL_VIEWS, checkBackupReminder(), closeInlineSearch(), forgotPassword(), forgotPasswordSB(), gateSubmit(), globalSearch(), openMenu() (+6 more)

### Community 28 - "Community 28"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 29 - "Community 29"
Cohesion: 0.15
Nodes (16): bEntries(), bRange(), printStunden(), siteName(), dayEvents(), printStundenPro(), shareStundenzettel(), shareTermin() (+8 more)

### Community 30 - "Community 30"
Cohesion: 0.26
Nodes (14): DokumentMeta, DokumenteView(), addDokument(), alleTags(), deleteDokument(), deleteFile(), filterDokumente(), formatSize() (+6 more)

### Community 31 - "Community 31"
Cohesion: 0.22
Nodes (14): HausaufgabeEintrag, PruefungEintrag, HomeView(), addDays(), AnstehendePruefung, computeHome(), greeting(), HomeData (+6 more)

### Community 32 - "Community 32"
Cohesion: 0.28
Nodes (14): copyVaultPw(), delPw(), lockVault(), migrateVaultEntries(), renderPasswort(), revealPw(), setupVault(), unlockVault() (+6 more)

### Community 33 - "Community 33"
Cohesion: 0.17
Nodes (15): renderAll(), unlockSync(), addArbeit(), resizeImage(), stempelEnde(), stempelStart(), saveProfil(), updateAvatar() (+7 more)

### Community 34 - "Community 34"
Cohesion: 0.13
Nodes (14): background_color, categories, description, dir, display, icons, lang, name (+6 more)

### Community 35 - "Community 35"
Cohesion: 0.23
Nodes (12): BaustelleEintrag, BaustelleViewProps, TYP_ICONS, addEintrag(), addSite(), deleteEintrag(), deleteSite(), entryHours() (+4 more)

### Community 36 - "Community 36"
Cohesion: 0.21
Nodes (10): Bericht(), gradeColor(), StatistikView(), addDays(), computeStatistik(), FachZeile, MON, MonatsStunden (+2 more)

### Community 37 - "Community 37"
Cohesion: 0.21
Nodes (12): elBack(), elPruefungAbschliessen(), elQuizAntwort(), elThemaDone(), elUpdateStreak(), addXP(), checkAchievements(), launchKonfetti() (+4 more)

### Community 38 - "Community 38"
Cohesion: 0.17
Nodes (11): name, private, scripts, dev, graph, graph:callflow, graph:check, graph:tree (+3 more)

### Community 39 - "Community 39"
Cohesion: 0.36
Nodes (9): fileToB64(), storageBar(), syncAuto(), syncHeaders(), syncPull(), syncPush(), syncReady(), syncStatus() (+1 more)

### Community 40 - "Community 40"
Cohesion: 0.31
Nodes (8): AutoEintrag, AutoView(), AutoViewProps, TYP_ICONS, addAutoEintrag(), deleteAutoEintrag(), NeuerAutoEintrag, updateFahrzeug()

### Community 41 - "Community 41"
Cohesion: 0.33
Nodes (8): Kontakt, KontakteView(), KontakteViewProps, addKontakt(), deleteKontakt(), filterKontakte(), groupKontakte(), NeuerKontakt

### Community 42 - "Community 42"
Cohesion: 0.24
Nodes (10): applyTheme(), toggleDark(), renderEinstellungen(), renderKatList(), applyPresetTheme(), deactivatePin(), resetTheme(), savePin() (+2 more)

### Community 43 - "Community 43"
Cohesion: 0.36
Nodes (7): Buch, BuecherView(), BuecherViewProps, addBuch(), deleteBuch(), NeuesBuch, updateBuchStatus()

### Community 44 - "Community 44"
Cohesion: 0.25
Nodes (6): _fetchLoc(), fetchWetter(), sbAccountInfo(), scheduleHANotifications(), _wetterCache, fetchWetter5Tage()

### Community 45 - "Community 45"
Cohesion: 0.36
Nodes (9): elCalcKabel(), elCalcLeistung(), elCalcOhm(), elCalcReihe(), elCalcSicherung(), elCalcSpfall(), elDB(), elRes() (+1 more)

### Community 46 - "Community 46"
Cohesion: 0.22
Nodes (9): exportICS(), checkVersionAndBackup(), exportCSV(), exportDataWithHistory(), exportICSWithToast(), showInfo(), toggleGlobalTimer(), dl() (+1 more)

### Community 47 - "Community 47"
Cohesion: 0.39
Nodes (6): Erinnerung, ErinnerungenView(), ErinnerungenViewProps, addErinnerung(), deleteErinnerung(), erledigtErinnerung()

### Community 48 - "Community 48"
Cohesion: 0.25
Nodes (8): safeRender(), showView(), applyViewColor(), checkPendingListToken(), openFlashcardsForFach(), trackAktion(), trackNutzung(), updateNavBadges()

### Community 49 - "Community 49"
Cohesion: 0.32
Nodes (7): calcStreak(), delGewohnheit(), renderGewohnheiten(), toggleGewohnheit(), habitRing(), monthStreakCalendar(), renderHabitHeatmap()

### Community 50 - "Community 50"
Cohesion: 0.29
Nodes (7): gateLang(), hideSplash(), initGate(), renderGateLangBtns(), applyLang(), setFontSize(), splashProgress()

### Community 51 - "Community 51"
Cohesion: 0.52
Nodes (6): addErinnerung(), delErinnerung(), erledigtErinnerung(), initErinnerungen(), renderErinnerungen(), scheduleErinnerung()

### Community 52 - "Community 52"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 53 - "Community 53"
Cohesion: 0.33
Nodes (6): renderFAB(), startAutoLock(), unlock(), seedInitialData(), showOnboarding(), showOnboardingTour()

### Community 54 - "Community 54"
Cohesion: 0.60
Nodes (5): addKontakt(), delKontakt(), kontaktListe(), renderKontakte(), renderKontakteListe()

### Community 55 - "Community 55"
Cohesion: 0.50
Nodes (3): DB, deepMerge(), load()

### Community 56 - "Community 56"
Cohesion: 0.70
Nodes (4): addAutoEintrag(), delAutoEintrag(), editFahrzeug(), renderAuto()

### Community 57 - "Community 57"
Cohesion: 0.60
Nodes (4): addRezept(), delRezept(), renderRezepte(), rezeptDetail()

### Community 58 - "Community 58"
Cohesion: 0.83
Nodes (3): addNotfall(), delNotfall(), renderNotfall()

### Community 72 - "EinkaufslisteView.tsx"
Cohesion: 0.33
Nodes (7): EinkaufItem, EinkaufslisteView(), EinkaufslisteViewProps, addEinkauf(), clearEinkauf(), deleteEinkauf(), toggleEinkauf()

## Knowledge Gaps
- **219 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+214 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `save()` connect `Community 4` to `Community 0`, `Community 1`, `Community 2`, `Community 5`, `Community 7`, `Community 12`, `Community 13`, `Community 16`, `Community 19`, `Community 23`, `Community 24`, `Community 27`, `Community 32`, `Community 33`, `Community 37`, `Community 39`, `Community 42`, `Community 45`, `Community 46`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Why does `iso()` connect `Community 12` to `Community 0`, `Community 1`, `Community 2`, `Community 4`, `Community 5`, `Community 7`, `Community 13`, `Community 18`, `Community 19`, `Community 23`, `Community 24`, `Community 29`, `Community 33`, `Community 37`, `Community 44`, `Community 46`, `Community 49`, `Community 51`, `Community 53`, `Community 56`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Why does `esc()` connect `Community 13` to `Community 0`, `Community 1`, `Community 2`, `Community 5`, `Community 7`, `Community 39`, `Community 42`, `Community 44`, `Community 12`, `Community 16`, `Community 18`, `Community 19`, `Community 23`, `Community 56`, `Community 57`, `Community 27`, `Community 29`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Are the 185 inferred relationships involving `save()` (e.g. with `checkBackupReminder()` and `gateLang()`) actually correct?**
  _`save()` has 185 INFERRED edges - model-reasoned connections that need verification._
- **Are the 91 inferred relationships involving `iso()` (e.g. with `unlock()` and `bRange()`) actually correct?**
  _`iso()` has 91 INFERRED edges - model-reasoned connections that need verification._
- **Are the 50 inferred relationships involving `uid()` (e.g. with `addArbeit()` and `addSite()`) actually correct?**
  _`uid()` has 50 INFERRED edges - model-reasoned connections that need verification._
- **Are the 50 inferred relationships involving `esc()` (e.g. with `openMenu()` and `runGlobalSearch()`) actually correct?**
  _`esc()` has 50 INFERRED edges - model-reasoned connections that need verification._