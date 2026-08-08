# BABAT RED — Verzeichnis der Speicher-Schlüssel

Alle `localStorage`- und `sessionStorage`-Schlüssel der App: **wofür sie da sind
und ob ihr Inhalt in einer Sicherung landet.**

> **Stand 2026-08-04.** Maschinell aus `app/src/` erhoben (direkte Aufrufe **und**
> über Konstanten definierte Schlüssel): **163 Schlüssel**.
> Master-Audit Nr. 7. Eingangsgrösse für Nr. 44 (Nutzerdaten einsammeln).

---

## Der zentrale Befund

Das Auto-Backup sichert **ausschliesslich** den Schlüssel `meinOrganizer_v4`
(`autoBackup.ts`: `localStorage.getItem(STORAGE_KEY)`). Alles andere ist in
**keiner** Sicherung — weder im Auto-Backup, noch im Cloud-Abgleich, noch im
Datenpaket-Export.

**51 Schlüssel enthalten echte Nutzerinhalte** und liegen damit ausserhalb
jeder Sicherung. Bei einem Gerätewechsel, einem geleerten Browser-Speicher oder
einer Wiederherstellung aus dem Backup sind sie weg — ohne Warnung.

**Wichtig zur Einordnung:** Das ist im Code als *bewusste* Entscheidung vermerkt
(z. B. `CountdownService.ts`: „bewusst NICHT in der Haupt-DB, kein Schema-Eingriff“;
`PapierkorbService.ts`: „EIGENER localStorage-Key (Cap 30, nie DB/Backup)“).
Die Absicht war, das Schema nicht anzufassen. Die **Folge** — Datenverlust beim
Gerätewechsel — ist davon unabhängig und dürfte so nicht gewollt sein.
Die Entscheidung, was davon in die Sicherung gehört, trifft der Nutzer
(Master-Audit Nr. 44).

Besonders schmerzhaft wären:

| Schlüssel | Was verloren geht |
|---|---|
| `redOs.papierkorb` | der Papierkorb selbst — die Rettungsleine für versehentlich Gelöschtes |
| `redOs.notizVersionen` | alle früheren Fassungen von Notizen |
| `redOs.arbeitszeit`, `babatred_stempel_start` | Arbeitszeiten und eine laufende Stempeluhr |
| `redOs.sprachpakete*` (9 Schlüssel) | der gesamte Sprachlern-Fortschritt inkl. Leitner-Fächer |
| `red-gym-routine-v1` | der zusammengestellte Trainings-Zirkel |
| `redOs.offerte`, `redOs.checklisten` | Offerten und Checklisten aus dem Arbeitsbereich |
| `redOs.zweitgehirn*` (4 Schlüssel) | Antworten, Pins und Verlauf des Zweitgehirns |

---

## A — Echte Nutzerdaten (51)

Inhalte, die der Nutzer selbst erzeugt hat. **Kandidaten für Nr. 44.**

| Schlüssel | Fundstelle |
|---|---|
| `babatred_stempel_start` | `apps/projects/baustelle/services/BaustelleService.ts` |
| `red-gym-routine-v1` | `apps/health/gym/RedGym.tsx` |
| `redOs.arbeitszeit` | `apps/projects/arbeitszeit/services/ArbeitszeitService.ts` |
| `redOs.arenaVerlauf` | `apps/learning/voltarena/services/ArenaVerlauf.ts` |
| `redOs.calendarVorlagen` | `apps/projects/kalender/services/VorlagenService.ts` |
| `redOs.checklisten` | `apps/projects/checklisten/services/ChecklistService.ts` |
| `redOs.countdowns` | `apps/home/countdowns/services/CountdownService.ts` |
| `redOs.dart` | `apps/tools/dart/services/DartService.ts` |
| `redOs.duellHistorie` | `apps/learning/lexis/components/LexisSpiele.tsx` |
| `redOs.ernaehrungEinkauf` | `apps/health/ernaehrung/services/ErnaehrungService.ts` |
| `redOs.fxKurse` | `apps/finance/finanzen/services/WechselkursService.ts` |
| `redOs.geschenke` | `apps/home/geschenke/services/GeschenkService.ts` |
| `redOs.graphWorkspaces.v1` | `apps/brain/wissensgraph/GraphWorkspaceService.ts` |
| `redOs.jass` | `apps/tools/jass/services/JassService.ts` |
| `redOs.kino` | `apps/home/kino/services/KinoService.ts` |
| `redOs.leseWoerter` | `apps/learning/reader/services/LeseStatService.ts` |
| `redOs.lesezeichen` | `apps/home/lesezeichen/services/LesezeichenService.ts` |
| `redOs.metronomPresets` | `apps/home/music/services/Metronom.ts` |
| `redOs.musikFavoriten` | `apps/home/music/services/MusikFavoriten.ts` |
| `redOs.musikYtQueue` | `apps/home/music/components/YouTubePanel.tsx` |
| `redOs.notizBesuche` | `apps/brain/wissen/services/NotizBesuche.ts` |
| `redOs.notizVersionen` | `apps/brain/versionen/services/NotizVersionenService.ts` |
| `redOs.offerte` | `apps/projects/offerte/services/OfferteService.ts` |
| `redOs.papierkorb` | `apps/settings/papierkorb/services/PapierkorbService.ts` |
| `redOs.pomodoroHeute` | `apps/projects/fokus/services/PomodoroService.ts` |
| `redOs.readerText` | `apps/learning/reader/RedReader.tsx` |
| `redOs.reaktionBest` | `apps/learning/voltarena/services/ArenaVerlauf.ts` |
| `redOs.settingsProfile` | `apps/settings/control/services/SettingsProfilService.ts` |
| `redOs.spaceApps` | `apps/settings/ecosystem/SpaceAppService.ts` |
| `redOs.spaceKV` | `apps/settings/ecosystem/RecordsService.ts` |
| `redOs.spaceRecords` | `apps/settings/ecosystem/RecordsService.ts` |
| `redOs.sprachpaketeEigen` | `apps/learning/sprachpakete/services/LernwerkzeugService.ts` |
| `redOs.sprachpaketeGelernt` | `apps/learning/sprachpakete/services/LernwerkzeugService.ts` |
| `redOs.sprachpaketeHeute` | `apps/learning/sprachpakete/services/LernwerkzeugService.ts` |
| `redOs.sprachpaketeLeitner` | `apps/learning/sprachpakete/services/LernwerkzeugService.ts` |
| `redOs.sprachpaketeMerk` | `apps/learning/sprachpakete/services/LernwerkzeugService.ts` |
| `redOs.sprachpaketeQuizBest` | `apps/learning/sprachpakete/services/LernwerkzeugService.ts` |
| `redOs.sprachpaketeSchwer` | `apps/learning/sprachpakete/services/LernwerkzeugService.ts` |
| `redOs.sprachpaketeTagesziel` | `apps/learning/sprachpakete/services/LernwerkzeugService.ts` |
| `redOs.sprachpaketeVerlauf` | `apps/learning/sprachpakete/services/LernwerkzeugService.ts` |
| `redOs.survivalChecks` | `apps/health/survival/SurvivalChecklisten.tsx` |
| `redOs.tagesZiele` | `app/RedOsDashboard.tsx` |
| `redOs.textbausteine` | `apps/tools/textbausteine/services/TextbausteinService.ts` |
| `redOs.watchlist` | `apps/home/watchlist/services/WatchlistService.ts` |
| `redOs.weltkarteLesezeichen` | `apps/universe/weltkarte/services/OrteService.ts` |
| `redOs.zahlenBestserie` | `apps/learning/lexis/components/ZahlenTrainer.tsx` |
| `redOs.zeitzonen` | `apps/tools/zeitzonen/services/ZeitzonenService.ts` |
| `redOs.zweitgehirnAntworten` | `apps/brain/zweitgehirn/services/ZweitgehirnVerlaufService.ts` |
| `redOs.zweitgehirnPins` | `apps/brain/zweitgehirn/services/ZweitgehirnVerlaufService.ts` |
| `redOs.zweitgehirnSuchen` | `apps/brain/zweitgehirn/services/ZweitgehirnVerlaufService.ts` |
| `redOs.zweitgehirnVerlauf` | `apps/brain/zweitgehirn/services/ZweitgehirnVerlaufService.ts` |

## B — Zugangsdaten und Sitzungen (5)

Nicht in die Sicherung aufnehmen — sie gehören zum Gerät, nicht zu den Daten.

| Schlüssel | Fundstelle |
|---|---|
| `babatred_cloud_applied_v1` | `apps/settings/cloud/services/CloudService.ts` |
| `babatred_cloud_applied_v2` | `apps/settings/cloud/services/CloudService.ts` |
| `babatred_cloud_session_v1` | `apps/settings/cloud/services/CloudService.ts` |
| `babatred_cloud_upload_lease_v1` | `apps/settings/cloud/services/CloudService.ts` |
| `red-cloud-key-changed` | `apps/settings/cloud/services/cloudSchluessel.ts` |

## C — Technische Protokolle (14)

Verzichtbar. Mehrere davon wachsen unbegrenzt → Master-Audit Nr. 51.

| Schlüssel | Fundstelle |
|---|---|
| `redOs.appVerlauf` | `settings/appVerlauf.ts` |
| `redOs.besuchteTabs` | `app/zuletztTabs.ts` |
| `redOs.bootZeiten` | `main.tsx` |
| `redOs.exportVerlauf` | `app/DashboardBackup.tsx` |
| `redOs.fehlerLog` | `apps/settings/fehlerlog/services/FehlerLogService.ts` |
| `redOs.fehlerLogKonsole` | `apps/settings/fehlerlog/services/FehlerLogService.ts` |
| `redOs.intima.zugriffe` | `apps/health/intima/RedIntima.tsx` |
| `redOs.lexisAdaptivStand` | `apps/learning/lexis/services/AdaptiveRateService.ts` |
| `redOs.settingsLog` | `apps/settings/control/services/SettingsLogService.ts` |
| `redOs.speicherVerlauf` | `apps/settings/system/services/SystemDiagnose.ts` |
| `redOs.systemCheckVerlauf` | `apps/settings/system/services/SystemDiagnose.ts` |
| `redOs.tabNutzung` | `app/zuletztTabs.ts` |
| `redOs.tabPerf` | `app/tabPerf.ts` |
| `redOs.webVitals` | `settings/webVitals.ts` |

## D — Oberflächen-Vorlieben (72)

Ansicht, Sortierung, Filter, Farben, eingeklappte Bereiche. **Bleiben, wo sie
sind** — sie gehören zum Gerät und nicht ins Backup.

| Schlüssel | Fundstelle |
|---|---|
| `autopilot.denktMit.dismiss` | `apps/ai/autopilot/RedAutopilot.tsx` |
| `redAi.wissenKontext` | `apps/ai/agenten/components/RedAiView.tsx` |
| `redCode.gitignore` | `apps/tools/redcode/RedCode.tsx` |
| `redCode.suche` | `apps/tools/redcode/RedCode.tsx` |
| `redCode.zuletzt` | `apps/tools/redcode/RedCode.tsx` |
| `redOs.activeSpace` | `app/App.tsx` |
| `redOs.activeTab` | `app/App.tsx` |
| `redOs.adaptiveUi` | `settings/adaptiveUi.ts` |
| `redOs.appFavoriten` | `settings/appFavoriten.ts` |
| `redOs.appLetzteSeite` | `settings/appLetzteSeite.ts` |
| `redOs.appModus` | `settings/appModus.ts` |
| `redOs.atmosphaere` | `settings/atmosphaere.ts` |
| `redOs.booted` | `components/red-os/RedBoot.tsx` |
| `redOs.businessAnsicht` | `apps/projects/business/RedBusiness.tsx` |
| `redOs.calendarAgendaGroup` | `apps/projects/kalender/components/views/AgendaView.tsx` |
| `redOs.calendarAgendaSort` | `apps/projects/kalender/components/views/AgendaView.tsx` |
| `redOs.calendarAnchor` | `apps/projects/kalender/components/KalenderView.tsx` |
| `redOs.calendarCategoryFilter` | `apps/projects/kalender/services/kategorieFilter.ts` |
| `redOs.dashDichte` | `app/WowDashboard.tsx` |
| `redOs.datumKu` | `app/WowDashboard.tsx` |
| `redOs.discoverVerworfen` | `apps/home/discover/services/discoverVerworfen.ts` |
| `redOs.domainMixColors` | `apps/settings/palette/PaletteService.ts` |
| `redOs.favoriteSpaces` | `app/RedOsDashboard.tsx` |
| `redOs.favoriten` | `settings/favoriten.ts` |
| `redOs.fitnessAnsicht` | `apps/health/fitness/fitnessNavigation.ts` |
| `redOs.fokusHeute` | `app/DashboardHeute.tsx` |
| `redOs.fpsOverlay` | `apps/settings/system/services/fpsOverlay.ts` |
| `redOs.gewohnheitenAnsicht` | `apps/projects/gewohnheiten/components/GewohnheitenView.tsx` |
| `redOs.graph3d` | `apps/brain/wissensgraph/RedWissensGraph.tsx` |
| `redOs.graphHeatmap` | `apps/brain/wissensgraph/RedWissensGraph.tsx` |
| `redOs.graphKappe` | `apps/brain/wissensgraph/RedWissensGraph.tsx` |
| `redOs.graphLegende` | `apps/brain/wissensgraph/RedWissensGraph.tsx` |
| `redOs.graphMinimap` | `apps/brain/wissensgraph/RedWissensGraph.tsx` |
| `redOs.graphMotion` | `apps/brain/wissensgraph/RedWissensGraph.tsx` |
| `redOs.graphPalette` | `apps/brain/wissensgraph/RedWissensGraph.tsx` |
| `redOs.graphPaletteJeStil` | `apps/brain/wissensgraph/RedWissensGraph.tsx` |
| `redOs.graphStil` | `apps/brain/wissensgraph/RedWissensGraph.tsx` |
| `redOs.graphUltra` | `apps/brain/wissensgraph/RedWissensGraph.tsx` |
| `redOs.immersion` | `settings/immersion.ts` |
| `redOs.kalenderWochenstart` | `apps/projects/kalender/services/KalenderGridService.ts` |
| `redOs.leseTagesziel` | `apps/learning/reader/services/LeseZiel.ts` |
| `redOs.lexisAdaptivRate` | `apps/learning/lexis/services/AdaptiveRateService.ts` |
| `redOs.lexisgraph.fokus` | `apps/brain/wissensgraph/RedWissensGraph.tsx` |
| `redOs.moduleFlags` | `apps/settings/module/services/ModulFlagService.ts` |
| `redOs.musikMinimal` | `apps/home/music/RedMusic.tsx` |
| `redOs.nexusBlockOrder` | `apps/home/nexus/NexusDashboard.tsx` |
| `redOs.nexusDensity` | `apps/home/nexus/NexusDashboard.tsx` |
| `redOs.nexusSektionZu` | `apps/home/nexus/NexusDashboard.tsx` |
| `redOs.paletteMix` | `settings/redLook.ts` |
| `redOs.paletteSuchen` | `app/RedOsCommandPalette.tsx` |
| `redOs.readerLook` | `apps/learning/lexis/components/LexisReader.tsx` |
| `redOs.realmMinimap` | `apps/universe/realm/RedRealm.tsx` |
| `redOs.realmZeit` | `apps/universe/realm/RedRealm.tsx` |
| `redOs.recallMix` | `apps/learning/recall/RedRecall.tsx` |
| `redOs.redLook` | `settings/redLook.ts` |
| `redOs.sektionZu` | `app/RedOsShell.tsx` |
| `redOs.settingsFav` | `apps/settings/control/services/SettingsPrefsService.ts` |
| `redOs.settingsKatOrder` | `apps/settings/control/services/SettingsPrefsService.ts` |
| `redOs.sidebarCollapsed` | `app/RedOsShell.tsx` |
| `redOs.soundStil` | `settings/redSound.ts` |
| `redOs.systemHilfe` | `apps/settings/system/RedSystem.tsx` |
| `redOs.toastPosition` | `settings/toastPosition.ts` |
| `redOs.tools.merken` | `apps/universe/explorer3d/TeilPanel.tsx` |
| `redOs.ttsConfig` | `apps/ai/voice/VoiceService.ts` |
| `redOs.wartungWeg` | `apps/settings/system/RedSystem.tsx` |
| `redOs.wasNeuGesehen` | `app/WasNeuKarte.tsx` |
| `redOs.weltkarteEbenen` | `apps/universe/weltkarte/services/OrteService.ts` |
| `redOs.weltkarteLetzte` | `apps/universe/weltkarte/services/OrteService.ts` |
| `redOs.whisperSprache` | `apps/tools/sidecars/RedAudioNotiz.tsx` |
| `redOs.zieleAnsicht` | `apps/projects/ziele/components/ZieleView.tsx` |
| `redOs.zuletztTabs` | `app/zuletztTabs.ts` |
| `redSettings.jumpKat` | `apps/settings/control/RedSettings.tsx` |

## E — Die Datenbank selbst (2)

| Schlüssel | Fundstelle |
|---|---|
| `meinOrganizer_demo_v1` | `database/demoModus.ts` |
| `meinOrganizer_v4` | `database/store.ts` |

## F — Noch einzuordnen (19)

Diese liessen sich nicht eindeutig automatisch zuordnen und brauchen einen Blick.

| Schlüssel | Fundstelle |
|---|---|
| `babatred_db_last_write_v1` | `database/store.ts` |
| `redOs.arenaTagesBonus` | `apps/learning/voltarena/services/ArenaVerlauf.ts` |
| `redOs.brainVault.autoSync` | `apps/brain/overview/BrainVaultConnection.tsx` |
| `redOs.calendarAgendaNurOffen` | `apps/projects/kalender/components/views/AgendaView.tsx` |
| `redOs.dashboardWidgets` | `app/RedOsDashboard.tsx` |
| `redOs.datenbank.aktiv` | `apps/projects/datenbank/RedDatenbank.tsx` |
| `redOs.geraetName` | `app/DashboardBackup.tsx` |
| `redOs.gesten` | `apps/home/music/services/GestenService.ts` |
| `redOs.graph.markiere` | `apps/brain/wissen/services/GraphPflegeService.ts` |
| `redOs.graphKanten` | `apps/brain/wissensgraph/RedWissensGraph.tsx` |
| `redOs.graphKantenGewicht` | `apps/brain/wissensgraph/RedWissensGraph.tsx` |
| `redOs.intima.unlocked` | `settings/panik.ts` |
| `redOs.leseTage` | `apps/learning/reader/services/LeseZiel.ts` |
| `redOs.lexisGraphVersionen` | `apps/learning/lexisgraph/services/LexisGraphService.ts` |
| `redOs.lexisSession` | `apps/learning/lexis/components/LexisTraining.tsx` |
| `redOs.music` | `apps/settings/ecosystem/MusicService.ts` |
| `redOs.musikPlayer` | `apps/home/music/services/PlayerEngine.ts` |
| `redOs.pflegeAbgelehnt` | `apps/brain/wissen/services/GraphPflegeService.ts` |
| `redOs.recallFach` | `apps/learning/recall/RedRecall.tsx` |

---

## Was daraus folgt

1. **Nr. 44 wird konkret:** 51 Schlüssel sind zu prüfen. Nicht jeder muss in die
   Datenbank — aber jeder braucht eine bewusste Entscheidung statt eines
   stillschweigenden Verlusts.
2. **Der Papierkorb ist der dringlichste Fall.** Eine Rettungsleine, die selbst
   nicht gesichert ist, hilft genau dann nicht, wenn man sie braucht.
3. **Das Backup verspricht mehr, als es hält.** Solange 51 Schlüssel
   aussen vor bleiben, ist „Sicherung wiederhergestellt“ eine unvollständige
   Aussage — der Nutzer sollte das im Wiederherstellungs-Dialog erfahren
   (Master-Audit Nr. 90).

---

*Erneut erheben mit dem Suchmuster aus dieser Aufgabe, wenn Module hinzukommen.*
