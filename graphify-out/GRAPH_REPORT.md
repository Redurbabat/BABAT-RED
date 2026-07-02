# Graph Report - BABAT RED  (2026-07-02)

## Corpus Check
- 113 files · ~83,691 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1364 nodes · 3295 edges · 65 communities (57 shown, 8 thin omitted)
- Extraction: 77% EXTRACTED · 23% INFERRED · 0% AMBIGUOUS · INFERRED: 742 edges (avg confidence: 0.78)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0065ebb3`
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
- [[_COMMUNITY_Community 43|Community 43]]
- [[_COMMUNITY_Community 44|Community 44]]
- [[_COMMUNITY_Community 45|Community 45]]
- [[_COMMUNITY_Community 46|Community 46]]
- [[_COMMUNITY_Community 47|Community 47]]
- [[_COMMUNITY_Community 48|Community 48]]
- [[_COMMUNITY_Community 51|Community 51]]
- [[_COMMUNITY_Community 52|Community 52]]
- [[_COMMUNITY_Community 54|Community 54]]
- [[_COMMUNITY_Community 55|Community 55]]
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
- `stempelEnde()` --calls--> `showSuccess()`  [INFERRED]
  js/baustelle.js → js/misc.js
- `save()` --calls--> `haptic()`  [INFERRED]
  js/db.js → js/misc.js

## Import Cycles
- None detected.

## Communities (65 total, 8 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (43): allGrades(), applyThemeEx(), AUTO_KATS, autoDarkMode(), autoZielFortschritt(), bestGrade(), CHANGELOG, checkDuplicate() (+35 more)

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
Cohesion: 0.16
Nodes (22): closeModal(), addSite(), saveEditArbeit(), uid(), addSchuld(), addGewohnheit(), saveEvent(), addBuch() (+14 more)

### Community 5 - "Community 5"
Cohesion: 0.10
Nodes (45): buildTagesplan(), getNextGrammName(), GRAMM, NIV_FARBE, NIV_LABEL, NIVEAUS, renderSpDashboard(), renderSpFehler() (+37 more)

### Community 6 - "schema.ts"
Cohesion: 0.05
Nodes (42): AutoTracking, AutoTrackingFahrzeug, BlutdruckEintrag, EinkaufItem, Elektriker, ElFehler, ElPruefungResult, FinanzenExtra (+34 more)

### Community 7 - "Community 7"
Cohesion: 0.11
Nodes (30): addFach(), addHA(), addNote(), addTodo(), cyclePrio(), delFach(), delNote(), neededGrade() (+22 more)

### Community 8 - "useDB"
Cohesion: 0.09
Nodes (35): FinanzEintrag, Berechnungen(), PruefungAktiv(), Simulator(), CsvImport(), FinanzAnalyse(), MONATE, FinanzUebersicht() (+27 more)

### Community 9 - "Community 9"
Cohesion: 0.10
Nodes (35): PasswortEintrag, VaultBox, VaultMeta, hint, authRequest(), AuthResponse, clearSession(), CloudBackupRow (+27 more)

### Community 10 - "Community 10"
Cohesion: 0.11
Nodes (34): Vokabel, Fehlerbuch(), Flashcard(), Grammatik(), GrammThemaDetail(), Mode, Quiz(), SprachDashboard() (+26 more)

### Community 11 - "App.tsx"
Cohesion: 0.09
Nodes (27): App(), TABS, Toast(), ToastProps, Rezept, BaustelleViewProps, ElektrikerView(), FinanzenView() (+19 more)

### Community 12 - "Community 12"
Cohesion: 0.09
Nodes (30): renderStatistik(), finKontoUpdate(), finVermoegenChartHtml(), calcStreak(), delGewohnheit(), renderGewohnheiten(), toggleGewohnheit(), addDays() (+22 more)

### Community 13 - "esc"
Cohesion: 0.08
Nodes (31): eventModal(), buchCard(), deleteAccount(), delFlashcard(), einkaufItem(), eventQR(), exportSemesterPDF(), generatePassword() (+23 more)

### Community 14 - "iso"
Cohesion: 0.12
Nodes (29): Gewohnheit, BaustelleView(), updateStreak(), GesundheitView(), addBlutdruck(), addGewicht(), addSchlaf(), addWasser() (+21 more)

### Community 15 - "Community 15"
Cohesion: 0.08
Nodes (38): Fach, Bericht(), FachDetail(), Mode, STUNDEN, TAGE, addFach(), addHausaufgabe() (+30 more)

### Community 16 - "Community 16"
Cohesion: 0.08
Nodes (19): ACHIEVEMENTS, _aiHist, _buildAICtx(), listBackups(), performAutoBackup(), renderXPBar(), _saveWidgetOrder(), sendAIMessage() (+11 more)

### Community 17 - "useDB.ts"
Cohesion: 0.11
Nodes (17): createDefaultDB(), DB, Schuld, DBStore, deepMerge(), Listener, uid(), addSchuld() (+9 more)

### Community 18 - "Community 18"
Cohesion: 0.12
Nodes (24): EL_SIM_COMPS, EL_THEMEN, EL_VORSCHRIFTEN, EL_WERKZEUGE, elCalcHtml(), elGo(), _elPruefungAntworten, _elSimCells (+16 more)

### Community 19 - "Community 19"
Cohesion: 0.11
Nodes (28): bEntries(), bRange(), bRefDate, delArbeit(), delFoto(), delSite(), editArbeit(), entryHours() (+20 more)

### Community 20 - "Community 20"
Cohesion: 0.14
Nodes (21): Theme, CloudSync(), EinstellungenView(), addKat(), applyFontSize(), applyPresetTheme(), delKat(), FONT_SIZES (+13 more)

### Community 21 - "Community 21"
Cohesion: 0.08
Nodes (23): dependencies, motion, react, react-dom, tailwindcss, @tailwindcss/vite, devDependencies, oxlint (+15 more)

### Community 22 - "Community 22"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+11 more)

### Community 23 - "kalender.js"
Cohesion: 0.15
Nodes (19): backupBanner(), baselFerien(), berichtTable(), calRef, countdownBox(), dayEvents(), easter(), eventsOnDay() (+11 more)

### Community 24 - "Community 24"
Cohesion: 0.18
Nodes (16): addBlutdruck(), addGewicht(), addKalorie(), addKalorieCustom(), addMedikament(), addSchlaf(), addWasser(), delMedikament() (+8 more)

### Community 25 - "Community 25"
Cohesion: 0.07
Nodes (43): MotionCard(), MotionNavButton(), MotionPage(), SpaceSwitchPulse(), cardHover, circuitPulseVariants, navHover, pageVariants (+35 more)

### Community 26 - "date.ts"
Cohesion: 0.19
Nodes (12): MOODS, TagebuchView(), TagebuchViewProps, saveTagebuch(), ZielCard(), addZiel(), deleteZiel(), markZielDone() (+4 more)

### Community 27 - "Community 27"
Cohesion: 0.10
Nodes (23): ALL_VIEWS, checkBackupReminder(), closeInlineSearch(), forgotPassword(), forgotPasswordSB(), gateLang(), gateSubmit(), globalSearch() (+15 more)

### Community 28 - "Community 28"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 29 - "fmtDate"
Cohesion: 0.14
Nodes (17): unlock(), renderWoche(), checkPendingListToken(), saveTodayQuote(), seedInitialData(), showOnboarding(), showOnboardingTour(), showTagesZitat() (+9 more)

### Community 30 - "Community 30"
Cohesion: 0.26
Nodes (14): DokumentMeta, DokumenteView(), addDokument(), alleTags(), deleteDokument(), deleteFile(), filterDokumente(), formatSize() (+6 more)

### Community 31 - "Community 31"
Cohesion: 0.17
Nodes (13): addToSparziel(), delBuch(), delZiel(), easterEggCheck(), emptyState(), haProgress(), konfetti(), markZielDone() (+5 more)

### Community 32 - "Community 32"
Cohesion: 0.28
Nodes (14): copyVaultPw(), delPw(), lockVault(), migrateVaultEntries(), renderPasswort(), revealPw(), setupVault(), unlockVault() (+6 more)

### Community 33 - "Community 33"
Cohesion: 0.10
Nodes (34): addArbeit(), resizeImage(), save(), uploadProfilFoto(), delEvent(), addFlashcard(), addProfile(), addPruefung() (+26 more)

### Community 34 - "Community 34"
Cohesion: 0.13
Nodes (14): background_color, categories, description, dir, display, icons, lang, name (+6 more)

### Community 35 - "BaustelleView.tsx"
Cohesion: 0.25
Nodes (11): BaustelleEintrag, TYP_ICONS, addEintrag(), addSite(), deleteEintrag(), deleteSite(), entryHours(), NeuerEintrag (+3 more)

### Community 36 - "Community 36"
Cohesion: 0.18
Nodes (11): geburtstagHeuteKontakte(), hausaufgabenHomeWidget(), homeBanner(), notenHomeWidget(), notenVergleich(), pruefungsCountdownWidget(), renderHome(), schuljahrCountdownWidget() (+3 more)

### Community 37 - "Community 37"
Cohesion: 0.40
Nodes (6): elQuizAntwort(), addXP(), checkAchievements(), _levelFromXP(), _showXPPop(), _xpData()

### Community 38 - "Community 38"
Cohesion: 0.17
Nodes (11): name, private, scripts, dev, graph, graph:callflow, graph:check, graph:tree (+3 more)

### Community 39 - "Community 39"
Cohesion: 0.15
Nodes (20): applyTheme(), toggleDark(), renderEinstellungen(), addKat(), applyPresetTheme(), deactivatePin(), resetTheme(), savePin() (+12 more)

### Community 40 - "Community 40"
Cohesion: 0.31
Nodes (8): AutoEintrag, AutoView(), AutoViewProps, TYP_ICONS, addAutoEintrag(), deleteAutoEintrag(), NeuerAutoEintrag, updateFahrzeug()

### Community 41 - "Community 41"
Cohesion: 0.33
Nodes (8): Kontakt, KontakteView(), KontakteViewProps, addKontakt(), deleteKontakt(), filterKontakte(), groupKontakte(), NeuerKontakt

### Community 43 - "Community 43"
Cohesion: 0.36
Nodes (7): Buch, BuecherView(), BuecherViewProps, addBuch(), deleteBuch(), NeuesBuch, updateBuchStatus()

### Community 44 - "Community 44"
Cohesion: 0.18
Nodes (10): _fetchLoc(), fetchWetter(), renderKatList(), saveProfil(), sbAccountInfo(), scheduleHANotifications(), updateAvatar(), _wetterCache (+2 more)

### Community 45 - "Community 45"
Cohesion: 0.21
Nodes (15): elBack(), elCalcKabel(), elCalcLeistung(), elCalcOhm(), elCalcReihe(), elCalcSicherung(), elCalcSpfall(), elDB() (+7 more)

### Community 46 - "Community 46"
Cohesion: 0.33
Nodes (6): exportICS(), exportCSV(), exportDataWithHistory(), exportICSWithToast(), dl(), exportData()

### Community 47 - "Community 47"
Cohesion: 0.39
Nodes (6): Erinnerung, ErinnerungenView(), ErinnerungenViewProps, addErinnerung(), deleteErinnerung(), erledigtErinnerung()

### Community 48 - "Community 48"
Cohesion: 0.29
Nodes (7): safeRender(), showView(), applyViewColor(), openFlashcardsForFach(), trackAktion(), trackNutzung(), updateNavBadges()

### Community 51 - "Community 51"
Cohesion: 0.52
Nodes (6): addErinnerung(), delErinnerung(), erledigtErinnerung(), initErinnerungen(), renderErinnerungen(), scheduleErinnerung()

### Community 52 - "Community 52"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 54 - "Community 54"
Cohesion: 0.70
Nodes (4): delKontakt(), kontaktListe(), renderKontakte(), renderKontakteListe()

### Community 55 - "Community 55"
Cohesion: 0.24
Nodes (8): renderAll(), unlockSync(), DB, deepMerge(), load(), importEncrypted(), restoreTrash(), setLang()

### Community 57 - "Community 57"
Cohesion: 0.60
Nodes (4): addRezept(), delRezept(), renderRezepte(), rezeptDetail()

### Community 58 - "Community 58"
Cohesion: 0.83
Nodes (3): addNotfall(), delNotfall(), renderNotfall()

## Knowledge Gaps
- **222 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+217 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `save()` connect `Community 33` to `Community 0`, `Community 1`, `Community 2`, `Community 4`, `Community 5`, `Community 7`, `Community 12`, `esc`, `Community 16`, `Community 19`, `kalender.js`, `Community 24`, `Community 27`, `fmtDate`, `Community 31`, `Community 32`, `Community 37`, `Community 39`, `Community 44`, `Community 45`, `Community 46`, `Community 48`, `Community 51`, `Community 54`, `Community 55`, `Community 57`, `Community 58`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **Why does `iso()` connect `Community 12` to `Community 0`, `Community 1`, `Community 2`, `Community 4`, `Community 5`, `Community 7`, `esc`, `Community 18`, `Community 19`, `kalender.js`, `Community 24`, `fmtDate`, `Community 33`, `Community 36`, `Community 37`, `Community 44`, `Community 45`, `Community 46`, `Community 51`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Why does `esc()` connect `esc` to `Community 0`, `Community 1`, `Community 33`, `Community 2`, `Community 36`, `Community 5`, `Community 39`, `Community 7`, `Community 44`, `Community 12`, `Community 16`, `Community 18`, `Community 19`, `kalender.js`, `Community 57`, `Community 27`, `fmtDate`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Are the 185 inferred relationships involving `save()` (e.g. with `checkBackupReminder()` and `gateLang()`) actually correct?**
  _`save()` has 185 INFERRED edges - model-reasoned connections that need verification._
- **Are the 91 inferred relationships involving `iso()` (e.g. with `unlock()` and `bRange()`) actually correct?**
  _`iso()` has 91 INFERRED edges - model-reasoned connections that need verification._
- **Are the 50 inferred relationships involving `uid()` (e.g. with `addArbeit()` and `addSite()`) actually correct?**
  _`uid()` has 50 INFERRED edges - model-reasoned connections that need verification._
- **Are the 50 inferred relationships involving `esc()` (e.g. with `openMenu()` and `runGlobalSearch()`) actually correct?**
  _`esc()` has 50 INFERRED edges - model-reasoned connections that need verification._