import { lazy, type ReactNode } from "react";
import type { SpaceId, TabId } from "../app/redOsSpaces";

/* ============================================================
 * 🗂 Module-Registry — die EINE Quelle dafür, welche Komponente ein Tab rendert.
 * Ersetzt die früher ~115-zeilige `{tab === "…" && <X/>}`-Kette in App.tsx.
 * Jeder Eintrag ist ein Render-Thunk `(ctx) => JSX`, damit die exakten Props
 * je Modul erhalten bleiben (manche brauchen nur showToast, andere onNavigate,
 * einige Sonderfälle wie onSpace/onClose/Cast). Neue Module hier eintragen.
 * ============================================================ */

export interface ModuleCtx {
  navigate: (tab: TabId) => void;
  changeSpace: (space: SpaceId) => void;
  showToast: (msg: string) => void;
}

// — Space-/Dashboard-Übersichten (liegen unter app/) —
const NexusDashboard = lazy(() => import("../apps/home/home/components/RedHome2031"));
const CouncilOverview = lazy(() => import("../apps/ai/overview/CouncilOverview").then((m) => ({ default: m.CouncilOverview })));
const FinanceOsOverview = lazy(() => import("../apps/finance/overview/FinanceOsOverview").then((m) => ({ default: m.FinanceOsOverview })));
const LearningOsOverview = lazy(() => import("../apps/learning/overview/LearningOsOverview").then((m) => ({ default: m.LearningOsOverview })));
const AlltagSpaceDashboard = lazy(() => import("../app/RedOsSpaceDashboards").then((m) => ({ default: m.AlltagSpaceDashboard })));
const DocumentsSpaceDashboard = lazy(() => import("../app/RedOsSpaceDashboards").then((m) => ({ default: m.DocumentsSpaceDashboard })));
const HealthSpaceDashboard = lazy(() => import("../app/RedOsSpaceDashboards").then((m) => ({ default: m.HealthSpaceDashboard })));
const ProjectsSpaceDashboard = lazy(() => import("../app/RedOsSpaceDashboards").then((m) => ({ default: m.ProjectsSpaceDashboard })));
const SettingsSpaceDashboard = lazy(() => import("../app/RedOsSpaceDashboards").then((m) => ({ default: m.SettingsSpaceDashboard })));
const ToolsSpaceDashboard = lazy(() => import("../app/RedOsSpaceDashboards").then((m) => ({ default: m.ToolsSpaceDashboard })));
const UniverseSpaceDashboard = lazy(() => import("../app/RedOsSpaceDashboards").then((m) => ({ default: m.UniverseSpaceDashboard })));
const BrainOsOverview = lazy(() => import("../apps/brain/overview/BrainOsOverview").then((m) => ({ default: m.BrainOsOverview })));
const RedStudio = lazy(() => import("../app/RedStudio").then((m) => ({ default: m.RedStudio })));

// — Feature-Views —
// 🗂 ModulGruppe (Phase 2, REGEL 36): DIE App-Shell-Gruppe — Domänen zeigen
// App-Home + max. 4 Gruppen, alle alten Ansichten rendern darin weiter.
const LernGruppe = lazy(() => import("../components/standard/ModulGruppe").then((m) => ({ default: m.ModulGruppe })));
const RedGym = lazy(() => import("../apps/health/gym/RedGym").then((m) => ({ default: m.RedGym })));
const RedErnaehrung = lazy(() => import("../apps/health/ernaehrung/RedErnaehrung").then((m) => ({ default: m.RedErnaehrung })));
const RedFitness = lazy(() => import("../apps/health/fitness/RedFitness").then((m) => ({ default: m.RedFitness })));
const HomeView = lazy(() => import("../apps/home/home/components/HomeView").then((m) => ({ default: m.HomeView })));
const FinanzenView = lazy(() => import("../apps/finance/finanzen/components/FinanzenView").then((m) => ({ default: m.FinanzenView })));
const GewohnheitenView = lazy(() => import("../apps/projects/gewohnheiten/components/GewohnheitenView").then((m) => ({ default: m.GewohnheitenView })));
const ZieleView = lazy(() => import("../apps/projects/ziele/components/ZieleView").then((m) => ({ default: m.ZieleView })));
const BuecherView = lazy(() => import("../apps/projects/buecher/components/BuecherView").then((m) => ({ default: m.BuecherView })));
const EinkaufslisteView = lazy(() => import("../apps/projects/einkaufsliste/components/EinkaufslisteView").then((m) => ({ default: m.EinkaufslisteView })));
const KontakteView = lazy(() => import("../apps/projects/kontakte/components/KontakteView").then((m) => ({ default: m.KontakteView })));
const NotfallView = lazy(() => import("../apps/health/notfall/components/NotfallView").then((m) => ({ default: m.NotfallView })));
const TagebuchView = lazy(() => import("../apps/projects/tagebuch/components/TagebuchView").then((m) => ({ default: m.TagebuchView })));
const DokumenteView = lazy(() => import("../apps/documents/dokumente/components/DokumenteView").then((m) => ({ default: m.DokumenteView })));
// 500er #458: Import-Faktoren der schwersten Chunks separat — für Route-Preload
// (Hover über die Nav lädt den Chunk vor). import() ist idempotent/gecacht.
const ladeFlashcards = () => import("../apps/learning/flashcards/components/FlashcardsView");
const FlashcardsView = lazy(() => ladeFlashcards().then((m) => ({ default: m.FlashcardsView })));
const RezepteView = lazy(() => import("../apps/projects/rezepte/components/RezepteView").then((m) => ({ default: m.RezepteView })));
const AutoView = lazy(() => import("../apps/projects/auto/components/AutoView").then((m) => ({ default: m.AutoView })));
const ErinnerungenView = lazy(() => import("../apps/projects/erinnerungen/components/ErinnerungenView").then((m) => ({ default: m.ErinnerungenView })));
const ladeKalender = () => import("../apps/projects/kalender/components/KalenderView");
const KalenderView = lazy(() => ladeKalender().then((m) => ({ default: m.KalenderView })));
const BaustelleView = lazy(() => import("../apps/projects/baustelle/components/BaustelleView").then((m) => ({ default: m.BaustelleView })));
const GesundheitView = lazy(() => import("../apps/health/gesundheit/components/GesundheitView").then((m) => ({ default: m.GesundheitView })));
const SchuleView = lazy(() => import("../apps/learning/schule/components/SchuleView").then((m) => ({ default: m.SchuleView })));
const ElektrikerView = lazy(() => import("../apps/learning/elektriker/components/ElektrikerView").then((m) => ({ default: m.ElektrikerView })));
const PasswortView = lazy(() => import("../apps/settings/passwort/components/PasswortView").then((m) => ({ default: m.PasswortView })));
const StatistikView = lazy(() => import("../apps/home/statistik/components/StatistikView").then((m) => ({ default: m.StatistikView })));
const WissenView = lazy(() => import("../apps/brain/wissen/components/WissenView").then((m) => ({ default: m.WissenView })));
const LernenView = lazy(() => import("../apps/learning/lernen/components/LernenView").then((m) => ({ default: m.LernenView })));
const RedAiView = lazy(() => import("../apps/ai/agenten/components/RedAiView").then((m) => ({ default: m.RedAiView })));
const ladeAtlas = () => import("../apps/home/atlas/components/AtlasPage");
const AtlasPage = lazy(() => ladeAtlas().then((m) => ({ default: m.AtlasPage })));
const InvestAiView = lazy(() => import("../apps/finance/investai/components/InvestAiView").then((m) => ({ default: m.InvestAiView })));
const WowEinstellungen = lazy(() => import("../apps/settings/einstellungen/components/WowEinstellungen").then((m) => ({ default: m.WowEinstellungen })));
// Team Control (integriert 2026-07-11): RED Settings + RED System Live-Diagnose
const RedSettings = lazy(() => import("../apps/settings/control/RedSettings").then((m) => ({ default: m.RedSettings })));
const RedSystemDiag = lazy(() => import("../apps/settings/system/RedSystem").then((m) => ({ default: m.RedSystem })));
const RedGeraete = lazy(() => import("../apps/settings/geraete/RedGeraete").then((m) => ({ default: m.RedGeraete })));
const RedUniverse = lazy(() => import("../apps/universe/universe/RedUniverse").then((m) => ({ default: m.RedUniverse })));
const RedSingularity = lazy(() => import("../apps/universe/singularity/RedSingularity").then((m) => ({ default: m.RedSingularity })));
const RedSimulator = lazy(() => import("../apps/ai/simulator/RedSimulator").then((m) => ({ default: m.RedSimulator })));
const RedCreatorStudio = lazy(() => import("../apps/ai/creator/RedCreatorStudio").then((m) => ({ default: m.RedCreatorStudio })));
const RedMissionen = lazy(() => import("../apps/home/missionen/RedMissionen").then((m) => ({ default: m.RedMissionen })));
const RedRat = lazy(() => import("../apps/ai/rat/RedRat").then((m) => ({ default: m.RedRat })));
const RedAutopilot = lazy(() => import("../apps/ai/autopilot/RedAutopilot").then((m) => ({ default: m.RedAutopilot })));
const RedWissensGraph = lazy(() => import("../apps/brain/wissensgraph/RedWissensGraph").then((m) => ({ default: m.RedWissensGraph })));
const RedGraphPflege = lazy(() => import("../apps/brain/wissen/components/RedGraphPflege").then((m) => ({ default: m.RedGraphPflege })));
const RedGargantua = lazy(() => import("../apps/brain/wissensgraph/RedGargantua").then((m) => ({ default: m.RedGargantua })));
const RedAutoKarten = lazy(() => import("../apps/learning/autokarten/RedAutoKarten").then((m) => ({ default: m.RedAutoKarten })));
const RedZeitkapsel = lazy(() => import("../apps/home/zeitkapsel/RedZeitkapsel").then((m) => ({ default: m.RedZeitkapsel })));
const RedPruefungsCoach = lazy(() => import("../apps/learning/pruefungscoach/RedPruefungsCoach").then((m) => ({ default: m.RedPruefungsCoach })));
const RedWochenfilm = lazy(() => import("../apps/home/wochenfilm/RedWochenfilm").then((m) => ({ default: m.RedWochenfilm })));
const RedEcosystem = lazy(() => import("../apps/settings/ecosystem/components/RedEcosystem").then((m) => ({ default: m.RedEcosystem })));
const ladeLexis = () => import("../apps/learning/lexis/components/LexisView");
const LexisView = lazy(() => ladeLexis().then((m) => ({ default: m.LexisView })));
const RedRecall = lazy(() => import("../apps/learning/recall/RedRecall").then((m) => ({ default: m.RedRecall })));
const RedExam = lazy(() => import("../apps/learning/exam/RedExam").then((m) => ({ default: m.RedExam })));
const RedPath = lazy(() => import("../apps/learning/path/RedPath").then((m) => ({ default: m.RedPath })));
const RedLernstoff = lazy(() => import("../apps/learning/lernstoff/RedLernstoff").then((m) => ({ default: m.RedLernstoff })));
const RedIntima = lazy(() => import("../apps/health/intima/RedIntima").then((m) => ({ default: m.RedIntima })));
const RedDiscover = lazy(() => import("../apps/home/discover/RedDiscover").then((m) => ({ default: m.RedDiscover })));
const RedMemory = lazy(() => import("../apps/brain/memory/RedMemory").then((m) => ({ default: m.RedMemory })));
const RedMetro = lazy(() => import("../apps/universe/metro/RedMetro").then((m) => ({ default: m.RedMetro })));
const RedMuseum = lazy(() => import("../apps/universe/museum/RedMuseum").then((m) => ({ default: m.RedMuseum })));
const RedPersona = lazy(() => import("../apps/ai/persona/RedPersona").then((m) => ({ default: m.RedPersona })));
const RedDatenschutz = lazy(() => import("../apps/documents/datenschutz/RedDatenschutz").then((m) => ({ default: m.RedDatenschutz })));
const RedExplorer = lazy(() => import("../apps/brain/explorer/RedExplorer").then((m) => ({ default: m.RedExplorer })));
const RedPuzzle = lazy(() => import("../apps/learning/puzzle/RedPuzzle").then((m) => ({ default: m.RedPuzzle })));
const RedTutor = lazy(() => import("../apps/learning/tutor/RedTutor").then((m) => ({ default: m.RedTutor })));
const RedAutomationen = lazy(() => import("../apps/ai/automationen/RedAutomationen").then((m) => ({ default: m.RedAutomationen })));
const RedArena = lazy(() => import("../apps/learning/arena/RedArena").then((m) => ({ default: m.RedArena })));
const RedLernlabor = lazy(() => import("../apps/learning/lernlabor/RedLernlabor").then((m) => ({ default: m.RedLernlabor })));
const RedKartenwerkstatt = lazy(() => import("../apps/learning/kartenwerkstatt/RedKartenwerkstatt").then((m) => ({ default: m.RedKartenwerkstatt })));
const RedSprachlabor = lazy(() => import("../apps/learning/sprachlabor/RedSprachlabor").then((m) => ({ default: m.RedSprachlabor })));
const RedBudget = lazy(() => import("../apps/finance/budget/RedBudget").then((m) => ({ default: m.RedBudget })));
const RedFokus = lazy(() => import("../apps/projects/fokus/RedFokus").then((m) => ({ default: m.RedFokus })));
const RedWohl = lazy(() => import("../apps/health/wohl/RedWohl").then((m) => ({ default: m.RedWohl })));
const RedAlltag = lazy(() => import("../apps/projects/alltaghelfer/RedAlltag").then((m) => ({ default: m.RedAlltag })));
const RedSuche = lazy(() => import("../apps/brain/suche/RedSuche").then((m) => ({ default: m.RedSuche })));
const RedWrapped = lazy(() => import("../apps/home/wrapped/RedWrapped").then((m) => ({ default: m.RedWrapped })));
const RedErfolge = lazy(() => import("../apps/home/erfolge/RedErfolge").then((m) => ({ default: m.RedErfolge })));
const RedPings = lazy(() => import("../apps/home/pings/RedPings").then((m) => ({ default: m.RedPings })));
const RedNeu = lazy(() => import("../apps/home/neu/RedNeu").then((m) => ({ default: m.RedNeu })));
const RedPalette = lazy(() => import("../apps/settings/palette/RedPalette").then((m) => ({ default: m.RedPalette })));
const RedKonjugation = lazy(() => import("../apps/learning/konjugation/RedKonjugation").then((m) => ({ default: m.RedKonjugation })));
const RedSprachreport = lazy(() => import("../apps/learning/sprachreport/RedSprachreport").then((m) => ({ default: m.RedSprachreport })));
const RedWochenplan = lazy(() => import("../apps/projects/wochenplan/RedWochenplan").then((m) => ({ default: m.RedWochenplan })));
const RedHuman = lazy(() => import("../apps/health/anatomy/RedHuman").then((m) => ({ default: m.RedHuman })));
const RedSpace = lazy(() => import("../apps/universe/space/RedSpace").then((m) => ({ default: m.RedSpace })));
const RedEarth = lazy(() => import("../apps/universe/earth/RedEarth").then((m) => ({ default: m.RedEarth })));
const RedWeltkarte = lazy(() => import("../apps/universe/weltkarte/RedWeltkarte").then((m) => ({ default: m.RedWeltkarte })));
const RedZweitgehirn = lazy(() => import("../apps/brain/zweitgehirn/RedZweitgehirn").then((m) => ({ default: m.RedZweitgehirn })));
const RedOcean = lazy(() => import("../apps/universe/ocean/RedOcean").then((m) => ({ default: m.RedOcean })));
const RedGalerie = lazy(() => import("../apps/universe/galerie/RedGalerie").then((m) => ({ default: m.RedGalerie })));
const RedCity = lazy(() => import("../apps/universe/city/RedCity").then((m) => ({ default: m.RedCity })));
const RedWorkshop = lazy(() => import("../apps/tools/werkzeug/RedWorkshop").then((m) => ({ default: m.RedWorkshop })));
const RedGarage = lazy(() => import("../apps/tools/garage/RedGarage").then((m) => ({ default: m.RedGarage })));
const RedEngineer = lazy(() => import("../apps/tools/engineer/RedEngineer").then((m) => ({ default: m.RedEngineer })));
const RedElectric = lazy(() => import("../apps/tools/electric/RedElectric").then((m) => ({ default: m.RedElectric })));
const RedLabor = lazy(() => import("../apps/tools/lab/RedLabor").then((m) => ({ default: m.RedLabor })));
const RedRobotics = lazy(() => import("../apps/tools/robotics/RedRobotics").then((m) => ({ default: m.RedRobotics })));
const RedDrone = lazy(() => import("../apps/tools/drone/RedDrone").then((m) => ({ default: m.RedDrone })));
const RedBuilder = lazy(() => import("../apps/tools/builder/RedBuilder").then((m) => ({ default: m.RedBuilder })));
const RedHome = lazy(() => import("../apps/tools/home3d/RedHome").then((m) => ({ default: m.RedHome })));
const RedSurvival = lazy(() => import("../apps/health/survival/RedSurvival").then((m) => ({ default: m.RedSurvival })));
const RedVerbunden = lazy(() => import("../apps/universe/verbunden/RedVerbunden").then((m) => ({ default: m.RedVerbunden })));
const RedDigitalTwin = lazy(() => import("../apps/universe/digitaltwin/RedDigitalTwin").then((m) => ({ default: m.RedDigitalTwin })));
const RedRealm = lazy(() => import("../apps/universe/realm/RedRealm").then((m) => ({ default: m.RedRealm })));
const RedReasoning = lazy(() => import("../apps/brain/reasoning/RedReasoning").then((m) => ({ default: m.RedReasoning })));
const RedMemoryRank = lazy(() => import("../apps/brain/memoryrank/RedMemoryRank").then((m) => ({ default: m.RedMemoryRank })));
const RedKnowledgeDna = lazy(() => import("../apps/brain/dna/RedKnowledgeDna").then((m) => ({ default: m.RedKnowledgeDna })));
const RedConnectionFinder = lazy(() => import("../apps/brain/verbindungen/RedConnectionFinder").then((m) => ({ default: m.RedConnectionFinder })));
const RedMissingKnowledge = lazy(() => import("../apps/brain/luecken/RedMissingKnowledge").then((m) => ({ default: m.RedMissingKnowledge })));
const RedContradiction = lazy(() => import("../apps/brain/widerspruch/RedContradiction").then((m) => ({ default: m.RedContradiction })));
const RedOpportunity = lazy(() => import("../apps/brain/chancen/RedOpportunity").then((m) => ({ default: m.RedOpportunity })));
const RedCompound = lazy(() => import("../apps/brain/zins/RedCompound").then((m) => ({ default: m.RedCompound })));
const RedWiki = lazy(() => import("../apps/brain/wiki/RedWiki").then((m) => ({ default: m.RedWiki })));
const RedManual = lazy(() => import("../apps/brain/handbuch/RedManual").then((m) => ({ default: m.RedManual })));
const RedSidecars = lazy(() => import("../apps/tools/sidecars/RedSidecars").then((m) => ({ default: m.RedSidecars })));
const RedCrawl = lazy(() => import("../apps/tools/sidecars/RedCrawl").then((m) => ({ default: m.RedCrawl })));
const RedPdfTools = lazy(() => import("../apps/documents/pdftools/RedPdfTools").then((m) => ({ default: m.RedPdfTools })));
const RedWebAgent = lazy(() => import("../apps/tools/sidecars/RedWebAgent").then((m) => ({ default: m.RedWebAgent })));
const RedCode = lazy(() => import("../apps/tools/redcode/RedCode").then((m) => ({ default: m.RedCode })));
const RedMediaStudio = lazy(() => import("../apps/ai/mediastudio/RedMediaStudio").then((m) => ({ default: m.RedMediaStudio })));
const RedRechner = lazy(() => import("../apps/tools/rechner/RedRechner").then((m) => ({ default: m.RedRechner })));
const RedZufall = lazy(() => import("../apps/tools/zufall/RedZufall").then((m) => ({ default: m.RedZufall })));
const RedText = lazy(() => import("../apps/tools/text/RedText").then((m) => ({ default: m.RedText })));
const RedFarben = lazy(() => import("../apps/tools/farben/RedFarben").then((m) => ({ default: m.RedFarben })));
const RedTimer = lazy(() => import("../apps/tools/timer/RedTimer").then((m) => ({ default: m.RedTimer })));
const RedTeiler = lazy(() => import("../apps/tools/teiler/RedTeiler").then((m) => ({ default: m.RedTeiler })));
const RedAtem = lazy(() => import("../apps/health/atem/RedAtem").then((m) => ({ default: m.RedAtem })));
const RedZahlen = lazy(() => import("../apps/tools/zahlen/RedZahlen").then((m) => ({ default: m.RedZahlen })));
const RedUmrechner = lazy(() => import("../apps/tools/umrechner/RedUmrechner").then((m) => ({ default: m.RedUmrechner })));
const RedCountdowns = lazy(() => import("../apps/home/countdowns/RedCountdowns").then((m) => ({ default: m.RedCountdowns })));
const RedArbeitszeit = lazy(() => import("../apps/projects/arbeitszeit/RedArbeitszeit").then((m) => ({ default: m.RedArbeitszeit })));
const RedKopfrechnen = lazy(() => import("../apps/tools/kopfrechnen/RedKopfrechnen").then((m) => ({ default: m.RedKopfrechnen })));
const RedZeitzonen = lazy(() => import("../apps/tools/zeitzonen/RedZeitzonen").then((m) => ({ default: m.RedZeitzonen })));
const RedChecklisten = lazy(() => import("../apps/projects/checklisten/RedChecklisten").then((m) => ({ default: m.RedChecklisten })));
const RedSparziel = lazy(() => import("../apps/finance/sparziel/RedSparziel").then((m) => ({ default: m.RedSparziel })));
const RedGeometrie = lazy(() => import("../apps/tools/geometrie/RedGeometrie").then((m) => ({ default: m.RedGeometrie })));
const RedStatRechner = lazy(() => import("../apps/tools/statrechner/RedStatRechner").then((m) => ({ default: m.RedStatRechner })));
const RedBruch = lazy(() => import("../apps/tools/bruch/RedBruch").then((m) => ({ default: m.RedBruch })));
const RedDatum = lazy(() => import("../apps/tools/datum/RedDatum").then((m) => ({ default: m.RedDatum })));
const RedCodierer = lazy(() => import("../apps/tools/codierer/RedCodierer").then((m) => ({ default: m.RedCodierer })));
const RedMassstab = lazy(() => import("../apps/tools/massstab/RedMassstab").then((m) => ({ default: m.RedMassstab })));
const RedMetronom = lazy(() => import("../apps/tools/metronom/RedMetronom").then((m) => ({ default: m.RedMetronom })));
const RedBuchstabieren = lazy(() => import("../apps/tools/buchstabieren/RedBuchstabieren").then((m) => ({ default: m.RedBuchstabieren })));
const RedKoordinaten = lazy(() => import("../apps/tools/koordinaten/RedKoordinaten").then((m) => ({ default: m.RedKoordinaten })));
const RedPasswortPruefer = lazy(() => import("../apps/tools/passwortpruefer/RedPasswortPruefer").then((m) => ({ default: m.RedPasswortPruefer })));
const RedNoten = lazy(() => import("../apps/tools/noten/RedNoten").then((m) => ({ default: m.RedNoten })));
const RedLesezeichen = lazy(() => import("../apps/home/lesezeichen/RedLesezeichen").then((m) => ({ default: m.RedLesezeichen })));
const RedTextbausteine = lazy(() => import("../apps/tools/textbausteine/RedTextbausteine").then((m) => ({ default: m.RedTextbausteine })));
const RedOfferte = lazy(() => import("../apps/projects/offerte/RedOfferte").then((m) => ({ default: m.RedOfferte })));
const RedJass = lazy(() => import("../apps/tools/jass/RedJass").then((m) => ({ default: m.RedJass })));
const RedKraftrechner = lazy(() => import("../apps/health/kraftrechner/RedKraftrechner").then((m) => ({ default: m.RedKraftrechner })));
const RedGeschenke = lazy(() => import("../apps/home/geschenke/RedGeschenke").then((m) => ({ default: m.RedGeschenke })));
const RedWatchlist = lazy(() => import("../apps/home/watchlist/RedWatchlist").then((m) => ({ default: m.RedWatchlist })));
const RedKino = lazy(() => import("../apps/home/kino/RedKino").then((m) => ({ default: m.RedKino })));
const RedRadio = lazy(() => import("../apps/home/radio/RedRadio").then((m) => ({ default: m.RedRadio })));
const RedPapers = lazy(() => import("../apps/documents/papers/RedPapers").then((m) => ({ default: m.RedPapers })));
const RedCodeStudio = lazy(() => import("../apps/tools/codestudio/RedCodeStudio").then((m) => ({ default: m.RedCodeStudio })));
const RedOpenSea = lazy(() => import("../apps/universe/opensea/RedOpenSea").then((m) => ({ default: m.RedOpenSea })));
const RedSatelliten = lazy(() => import("../apps/universe/satelliten/RedSatelliten").then((m) => ({ default: m.RedSatelliten })));
const RedLitMap = lazy(() => import("../apps/documents/litmap/RedLitMap").then((m) => ({ default: m.RedLitMap })));
const RedBlackhole = lazy(() => import("../apps/universe/blackhole/RedBlackhole").then((m) => ({ default: m.RedBlackhole })));
const RedWerkzeugkasten = lazy(() => import("../apps/tools/werkzeugkasten/RedWerkzeugkasten").then((m) => ({ default: m.RedWerkzeugkasten })));
const RedIban = lazy(() => import("../apps/tools/iban/RedIban").then((m) => ({ default: m.RedIban })));
const RedDart = lazy(() => import("../apps/tools/dart/RedDart").then((m) => ({ default: m.RedDart })));
const RedPromille = lazy(() => import("../apps/health/promille/RedPromille").then((m) => ({ default: m.RedPromille })));
const RedSchlafrechner = lazy(() => import("../apps/health/schlafrechner/RedSchlafrechner").then((m) => ({ default: m.RedSchlafrechner })));
const RedFeiertage = lazy(() => import("../apps/home/feiertage/RedFeiertage").then((m) => ({ default: m.RedFeiertage })));
const RedMitarbeiter = lazy(() => import("../apps/home/mitarbeiter/RedMitarbeiter").then((m) => ({ default: m.RedMitarbeiter })));
const RedFutureMemory = lazy(() => import("../apps/home/zukunft/RedFutureMemory").then((m) => ({ default: m.RedFutureMemory })));
const RedInventar = lazy(() => import("../apps/projects/inventar/RedInventar").then((m) => ({ default: m.RedInventar })));
const RedBoard = lazy(() => import("../apps/projects/board/RedBoard").then((m) => ({ default: m.RedBoard })));
const RedDatenbank = lazy(() => import("../apps/projects/datenbank/RedDatenbank").then((m) => ({ default: m.RedDatenbank })));
const RedChallenges = lazy(() => import("../apps/learning/challenges/RedChallenges").then((m) => ({ default: m.RedChallenges })));
const RedLifeGps = lazy(() => import("../apps/home/lifegps/RedLifeGps").then((m) => ({ default: m.RedLifeGps })));
const RedLexisStatistik = lazy(() => import("../apps/learning/lexisstats/RedLexisStatistik").then((m) => ({ default: m.RedLexisStatistik })));
const RedLexisGraph = lazy(() => import("../apps/learning/lexisgraph/RedLexisGraph").then((m) => ({ default: m.RedLexisGraph })));
const SchaltSimView = lazy(() => import("../apps/learning/schaltsim/SchaltSimView").then((m) => ({ default: m.SchaltSimView })));
const VoltArena = lazy(() => import("../apps/learning/voltarena/VoltArena").then((m) => ({ default: m.VoltArena })));
const RedFehlerLog = lazy(() => import("../apps/settings/fehlerlog/RedFehlerLog").then((m) => ({ default: m.RedFehlerLog })));
const RedPrompts = lazy(() => import("../apps/ai/prompts/RedPrompts").then((m) => ({ default: m.RedPrompts })));
const RedNotizVersionen = lazy(() => import("../apps/brain/versionen/RedNotizVersionen").then((m) => ({ default: m.RedNotizVersionen })));
const RedModulManager = lazy(() => import("../apps/settings/module/RedModulManager").then((m) => ({ default: m.RedModulManager })));
const RedReisen = lazy(() => import("../apps/home/reisen/RedReisen").then((m) => ({ default: m.RedReisen })));
const RedBusiness = lazy(() => import("../apps/projects/business/RedBusiness").then((m) => ({ default: m.RedBusiness })));
const RedWordGalaxy = lazy(() => import("../apps/learning/wordgalaxy/RedWordGalaxy").then((m) => ({ default: m.RedWordGalaxy })));
const RedMealplan = lazy(() => import("../apps/projects/mealplan/RedMealplan").then((m) => ({ default: m.RedMealplan })));
const RedCreator = lazy(() => import("../apps/projects/creator/RedCreator").then((m) => ({ default: m.RedCreator })));
const RedLeistung = lazy(() => import("../apps/settings/leistung/RedLeistung").then((m) => ({ default: m.RedLeistung })));
const RedTradingJournal = lazy(() => import("../apps/finance/journal/RedTradingJournal").then((m) => ({ default: m.RedTradingJournal })));
const RedPapierkorb = lazy(() => import("../apps/settings/papierkorb/RedPapierkorb").then((m) => ({ default: m.RedPapierkorb })));
const RedReader = lazy(() => import("../apps/learning/reader/RedReader").then((m) => ({ default: m.RedReader })));
const RedSprachpakete = lazy(() => import("../apps/learning/sprachpakete/RedSprachpakete").then((m) => ({ default: m.RedSprachpakete })));
const RedFotoVokabeln = lazy(() => import("../apps/learning/fotovokabeln/RedFotoVokabeln").then((m) => ({ default: m.RedFotoVokabeln })));
const RedAudioNotiz = lazy(() => import("../apps/tools/sidecars/RedAudioNotiz").then((m) => ({ default: m.RedAudioNotiz })));
const RedMentor = lazy(() => import("../apps/brain/mentor/RedMentor").then((m) => ({ default: m.RedMentor })));
const RedShadow = lazy(() => import("../apps/brain/muster/RedShadow").then((m) => ({ default: m.RedShadow })));
const RedBookLink = lazy(() => import("../apps/brain/lesestoff/RedBookLink").then((m) => ({ default: m.RedBookLink })));
const RedThinkingGraph = lazy(() => import("../apps/brain/gedankenkette/RedThinkingGraph").then((m) => ({ default: m.RedThinkingGraph })));
const RedDecisionSim = lazy(() => import("../apps/ai/entscheidung/RedDecisionSim").then((m) => ({ default: m.RedDecisionSim })));
const RedMemoryCompression = lazy(() => import("../apps/brain/essenz/RedMemoryCompression").then((m) => ({ default: m.RedMemoryCompression })));
const RedTwin = lazy(() => import("../apps/brain/twin/RedTwin").then((m) => ({ default: m.RedTwin })));
const RedZeitmaschine = lazy(() => import("../apps/home/zeitmaschine/RedZeitmaschine").then((m) => ({ default: m.RedZeitmaschine })));
const RedEnergy = lazy(() => import("../apps/home/energie/RedEnergy").then((m) => ({ default: m.RedEnergy })));
const RedMusic = lazy(() => import("../apps/home/music/RedMusic").then((m) => ({ default: m.RedMusic })));
const RedOps = lazy(() => import("../apps/ai/ops/RedOps").then((m) => ({ default: m.RedOps })));
const RedMax = lazy(() => import("../apps/ai/redmax/RedMax").then((m) => ({ default: m.RedMax })));
const RedTrust = lazy(() => import("../apps/ai/trust/RedTrust").then((m) => ({ default: m.RedTrust })));
const RedConductor = lazy(() => import("../apps/ai/conductor/RedConductor").then((m) => ({ default: m.RedConductor })));
const RedLoopOs = lazy(() => import("../apps/ai/loop/RedLoopOs").then((m) => ({ default: m.RedLoopOs })));
const RedOsCockpit = lazy(() => import("../apps/ai/cockpit/RedOsCockpit").then((m) => ({ default: m.RedOsCockpit })));
const RedSkills = lazy(() => import("../apps/ai/skills/RedSkills").then((m) => ({ default: m.RedSkills })));
const RedWerkzeuge = lazy(() => import("../apps/ai/toolcall/RedWerkzeuge").then((m) => ({ default: m.RedWerkzeuge })));

/** tab → Render-Thunk. Props je Modul exakt wie zuvor in App.tsx. */
export const MODULES: Partial<Record<TabId, (c: ModuleCtx) => ReactNode>> = {
  dashboard: (c) => <NexusDashboard onNavigate={c.navigate} onSpace={c.changeSpace} />,
  universe: (c) => <RedUniverse onNavigate={c.navigate} onClose={() => c.navigate("dashboard")} />,
  singularity: (c) => <RedSingularity onNavigate={c.navigate} />,
  simulator: (c) => <RedSimulator showToast={c.showToast} onNavigate={c.navigate} />,
  creator: (c) => <RedCreatorStudio showToast={c.showToast} />,
  missionen: (c) => <RedMissionen showToast={c.showToast} />,
  rat: (c) => <RedRat showToast={c.showToast} />,
  autopilot: (c) => <RedAutopilot showToast={c.showToast} onNavigate={c.navigate} />,
  wissensgraph: (c) => <RedWissensGraph showToast={c.showToast} onNavigate={c.navigate} />,
  pflege: (c) => <RedGraphPflege showToast={c.showToast} onNavigate={c.navigate} />,
  gargantua: (c) => <RedGargantua showToast={c.showToast} onNavigate={c.navigate} />,
  autokarten: (c) => <RedAutoKarten showToast={c.showToast} onNavigate={c.navigate} />,
  zeitkapsel: (c) => <RedZeitkapsel showToast={c.showToast} />,
  pruefungscoach: (c) => <RedPruefungsCoach showToast={c.showToast} onNavigate={c.navigate} />,
  wochenfilm: () => <RedWochenfilm />,
  ecosystem: (c) => <RedEcosystem onNavigate={c.navigate} />,
  home: (c) => <HomeView onNavigate={(target) => c.navigate(target as TabId)} />,

  learning: (c) => <LearningOsOverview onNavigate={c.navigate} />,
  lernen: (c) => <LernenView showToast={c.showToast} onNavigate={(t) => c.navigate(t as TabId)} />,
  schule: (c) => <SchuleView showToast={c.showToast} />,
  elektriker: (c) => <ElektrikerView showToast={c.showToast} onNavigate={c.navigate} />,
  flashcards: (c) => <FlashcardsView showToast={c.showToast} />,
  recall: (c) => <RedRecall showToast={c.showToast} onNavigate={c.navigate} />,
  exam: (c) => <RedExam showToast={c.showToast} onNavigate={c.navigate} />,
  path: (c) => <RedPath showToast={c.showToast} onNavigate={c.navigate} />,
  lernstoff: (c) => <RedLernstoff showToast={c.showToast} onNavigate={c.navigate} />,
  intima: (c) => <RedIntima showToast={c.showToast} onNavigate={c.navigate} />,
  discover: (c) => <RedDiscover showToast={c.showToast} onNavigate={c.navigate} />,
  memory: (c) => <RedMemory showToast={c.showToast} onNavigate={c.navigate} />,
  metro: (c) => <RedMetro showToast={c.showToast} onNavigate={c.navigate} />,
  museum: (c) => <RedMuseum showToast={c.showToast} onNavigate={c.navigate} />,
  persona: (c) => <RedPersona showToast={c.showToast} onNavigate={c.navigate} />,
  datenschutz: (c) => <RedDatenschutz showToast={c.showToast} onNavigate={c.navigate} />,
  explorer: (c) => <RedExplorer showToast={c.showToast} onNavigate={c.navigate} />,
  puzzle: (c) => <RedPuzzle showToast={c.showToast} onNavigate={c.navigate} />,
  tutor: (c) => <RedTutor showToast={c.showToast} onNavigate={c.navigate} />,
  automationen: (c) => <RedAutomationen showToast={c.showToast} onNavigate={c.navigate} />,
  arena: (c) => <RedArena showToast={c.showToast} onNavigate={c.navigate} />,
  lernlabor: (c) => <RedLernlabor showToast={c.showToast} onNavigate={c.navigate} />,
  werkstatt: (c) => <RedKartenwerkstatt showToast={c.showToast} onNavigate={c.navigate} />,
  sprachlabor: (c) => <RedSprachlabor showToast={c.showToast} onNavigate={c.navigate} />,
  budget: (c) => <RedBudget showToast={c.showToast} onNavigate={c.navigate} />,
  fokus: (c) => <RedFokus showToast={c.showToast} onNavigate={c.navigate} />,
  wohl: (c) => <RedWohl showToast={c.showToast} onNavigate={c.navigate} />,
  alltaghelfer: (c) => <RedAlltag showToast={c.showToast} onNavigate={c.navigate} />,
  suche: (c) => <RedSuche showToast={c.showToast} onNavigate={c.navigate} />,
  wrapped: (c) => <RedWrapped showToast={c.showToast} onNavigate={c.navigate} />,
  erfolge: (c) => <RedErfolge showToast={c.showToast} onNavigate={c.navigate} />,
  pings: (c) => <RedPings showToast={c.showToast} onNavigate={c.navigate} />,
  neu: (c) => <RedNeu showToast={c.showToast} onNavigate={c.navigate} />,
  palette: (c) => <RedPalette showToast={c.showToast} onNavigate={c.navigate} />,
  konjugation: (c) => <RedKonjugation showToast={c.showToast} onNavigate={c.navigate} />,
  sprachreport: (c) => <RedSprachreport showToast={c.showToast} onNavigate={c.navigate} />,
  wochenplan: (c) => <RedWochenplan showToast={c.showToast} onNavigate={c.navigate} />,
  anatomy: (c) => <RedHuman showToast={c.showToast} onNavigate={c.navigate} />,
  space: (c) => <RedSpace showToast={c.showToast} onNavigate={c.navigate} />,
  earth: (c) => <RedEarth showToast={c.showToast} onNavigate={c.navigate} />,
  weltkarte: (c) => <RedWeltkarte showToast={c.showToast} onNavigate={c.navigate} />,
  zweitgehirn: (c) => <RedZweitgehirn showToast={c.showToast} onNavigate={c.navigate} />,
  ocean: (c) => <RedOcean showToast={c.showToast} onNavigate={c.navigate} />,
  galerie: (c) => <RedGalerie showToast={c.showToast} onNavigate={c.navigate} />,
  city: (c) => <RedCity showToast={c.showToast} onNavigate={c.navigate} />,
  workshop: (c) => <RedWorkshop showToast={c.showToast} onNavigate={c.navigate} />,
  garage: (c) => <RedGarage showToast={c.showToast} onNavigate={c.navigate} />,
  engineer: (c) => <RedEngineer showToast={c.showToast} onNavigate={c.navigate} />,
  electric: (c) => <RedElectric showToast={c.showToast} onNavigate={c.navigate} />,
  labor: (c) => <RedLabor showToast={c.showToast} onNavigate={c.navigate} />,
  robotics: (c) => <RedRobotics showToast={c.showToast} onNavigate={c.navigate} />,
  drone: (c) => <RedDrone showToast={c.showToast} onNavigate={c.navigate} />,
  builder: (c) => <RedBuilder showToast={c.showToast} onNavigate={c.navigate} />,
  home3d: (c) => <RedHome showToast={c.showToast} onNavigate={c.navigate} />,
  survival: (c) => <RedSurvival showToast={c.showToast} onNavigate={c.navigate} />,
  verbunden: (c) => <RedVerbunden showToast={c.showToast} onNavigate={c.navigate} />,
  digitaltwin: (c) => <RedDigitalTwin showToast={c.showToast} onNavigate={c.navigate} />,

  finance: (c) => <FinanceOsOverview onNavigate={c.navigate} />,
  finanzen: () => <FinanzenView />,
  investai: (c) => <InvestAiView showToast={c.showToast} />,

  knowledge: (c) => <BrainOsOverview showToast={c.showToast} onNavigate={c.navigate} />,
  wissen: (c) => <WissenView showToast={c.showToast} onNavigate={c.navigate} />,
  reasoning: (c) => <RedReasoning showToast={c.showToast} onNavigate={c.navigate} />,
  memoryrank: (c) => <RedMemoryRank showToast={c.showToast} onNavigate={c.navigate} />,
  dna: (c) => <RedKnowledgeDna showToast={c.showToast} onNavigate={c.navigate} />,
  verbindungen: (c) => <RedConnectionFinder showToast={c.showToast} onNavigate={c.navigate} />,
  luecken: (c) => <RedMissingKnowledge showToast={c.showToast} onNavigate={c.navigate} />,
  widerspruch: (c) => <RedContradiction showToast={c.showToast} onNavigate={c.navigate} />,
  chancen: (c) => <RedOpportunity showToast={c.showToast} onNavigate={c.navigate} />,
  zins: (c) => <RedCompound showToast={c.showToast} onNavigate={c.navigate} />,
  wiki: (c) => <RedWiki showToast={c.showToast} onNavigate={c.navigate} />,
  handbuch: (c) => <RedManual showToast={c.showToast} onNavigate={c.navigate} />,
  sidecars: (c) => <RedSidecars showToast={c.showToast} onNavigate={c.navigate} />,
  crawl: (c) => <RedCrawl showToast={c.showToast} onNavigate={c.navigate} />,
  pdftools: (c) => <RedPdfTools showToast={c.showToast} onNavigate={c.navigate} />,
  webagent: (c) => <RedWebAgent showToast={c.showToast} onNavigate={c.navigate} />,
  redcode: (c) => <RedCode showToast={c.showToast} onNavigate={c.navigate} />,
  mediastudio: (c) => <RedMediaStudio showToast={c.showToast} onNavigate={c.navigate} />,
  rechner: () => <RedRechner />,
  zufall: () => <RedZufall />,
  texttools: () => <RedText />,
  farben: () => <RedFarben />,
  timer: () => <RedTimer />,
  teiler: () => <RedTeiler />,
  atem: () => <RedAtem />,
  zahlen: () => <RedZahlen />,
  umrechner: () => <RedUmrechner />,
  countdowns: () => <RedCountdowns />,
  arbeitszeit: () => <RedArbeitszeit />,
  kopfrechnen: () => <RedKopfrechnen />,
  zeitzonen: () => <RedZeitzonen />,
  checklisten: () => <RedChecklisten />,
  sparziel: () => <RedSparziel />,
  geometrie: () => <RedGeometrie />,
  statrechner: () => <RedStatRechner />,
  bruch: () => <RedBruch />,
  datum: () => <RedDatum />,
  codierer: () => <RedCodierer />,
  massstab: () => <RedMassstab />,
  metronom: () => <RedMetronom />,
  buchstabieren: () => <RedBuchstabieren />,
  koordinaten: () => <RedKoordinaten />,
  passwortpruefer: () => <RedPasswortPruefer />,
  noten: () => <RedNoten />,
  lesezeichen: () => <RedLesezeichen />,
  textbausteine: () => <RedTextbausteine />,
  offerte: () => <RedOfferte />,
  jass: () => <RedJass />,
  kraftrechner: () => <RedKraftrechner />,
  healthrechner: (c) => (
    <LernGruppe titel="Rechner & Werte" icon="🧮" ctx={c} merkKey="healthrechner" tabs={[
      { tab: "kraftrechner", label: "Kraft-Rechner", icon: "🏋️" },
      { tab: "schlafrechner", label: "Schlafrechner", icon: "🌙" },
      { tab: "promille", label: "Promille-Rechner", icon: "🍺" },
    ]} />
  ),
  geschenke: () => <RedGeschenke />,
  watchlist: () => <RedWatchlist />,
  kino: () => <RedKino />,
  radio: () => <RedRadio />,
  papers: () => <RedPapers />,
  codestudio: () => <RedCodeStudio />,
  opensea: () => <RedOpenSea />,
  satelliten: () => <RedSatelliten />,
  litmap: () => <RedLitMap />,
  blackhole: () => <RedBlackhole />,
  welten3d: (c) => (
    <LernGruppe titel="3D-Welten" icon="🪐" ctx={c} merkKey="welten3d" tabs={[
      { tab: "blackhole", label: "Gargantua 3D", icon: "🕳" },
      { tab: "weltkarte", label: "Welt-Karte 3D", icon: "🗺" },
      { tab: "satelliten", label: "Satelliten", icon: "🛰" },
      { tab: "opensea", label: "Open Sea", icon: "🌊" },
    ]} />
  ),
  werkzeugkasten: (c) => <RedWerkzeugkasten onNavigate={c.navigate} />,
  toolrechner: (c) => (
    <LernGruppe titel="Rechner" icon="🧮" ctx={c} merkKey="toolrechner" tabs={[
      { tab: "rechner", label: "Rechner", icon: "🧮" },
      { tab: "kopfrechnen", label: "Kopfrechnen", icon: "🧮" },
      { tab: "bruch", label: "Bruchrechner", icon: "➗" },
      { tab: "geometrie", label: "Geometrie", icon: "📐" },
      { tab: "statrechner", label: "Statistik", icon: "📊" },
      { tab: "umrechner", label: "Umrechner", icon: "📐" },
      { tab: "zahlen", label: "Zahlen", icon: "🔢" },
      { tab: "datum", label: "Datum", icon: "📆" },
      { tab: "koordinaten", label: "Koordinaten", icon: "🗺" },
      { tab: "massstab", label: "Maßstab & Gefälle", icon: "📏" },
      { tab: "iban", label: "IBAN-Prüfer", icon: "🔢" },
    ]} />
  ),
  tooltext: (c) => (
    <LernGruppe titel="Text & Code" icon="🔤" ctx={c} merkKey="tooltext" tabs={[
      { tab: "texttools", label: "Text-Werkzeuge", icon: "🔤" },
      { tab: "textbausteine", label: "Textbausteine", icon: "📝" },
      { tab: "buchstabieren", label: "Buchstabieren", icon: "🔤" },
      { tab: "codierer", label: "Codierer", icon: "🔡" },
      { tab: "passwortpruefer", label: "Passwort-Prüfer", icon: "🔐" },
      { tab: "farben", label: "Farben", icon: "🎨" },
      { tab: "redcode", label: "RED Code", icon: "🧰" },
      { tab: "codestudio", label: "Code Studio", icon: "💻" },
    ]} />
  ),
  toolspiele: (c) => (
    <LernGruppe titel="Helfer & Spiele" icon="🎲" ctx={c} merkKey="toolspiele" tabs={[
      { tab: "timer", label: "Timer", icon: "⏱" },
      { tab: "teiler", label: "Kosten-Teiler", icon: "🧾" },
      { tab: "zufall", label: "Zufall", icon: "🎲" },
      { tab: "zeitzonen", label: "Zeitzonen", icon: "🌐" },
      { tab: "metronom", label: "Metronom", icon: "🎼" },
      { tab: "noten", label: "Noten & Frequenz", icon: "🎵" },
      { tab: "jass", label: "Jass-Zähler", icon: "🃏" },
      { tab: "dart", label: "Dart-Zähler", icon: "🎯" },
    ]} />
  ),
  iban: () => <RedIban />,
  dart: () => <RedDart />,
  promille: () => <RedPromille />,
  schlafrechner: () => <RedSchlafrechner />,
  feiertage: () => <RedFeiertage />,
  mitarbeiter: (c) => <RedMitarbeiter onNavigate={c.navigate} />,
  zukunft: (c) => <RedFutureMemory showToast={c.showToast} onNavigate={c.navigate} />,
  inventar: (c) => <RedInventar showToast={c.showToast} />,
  board: (c) => <RedBoard showToast={c.showToast} />,
  datenbank: (c) => <RedDatenbank showToast={c.showToast} onNavigate={c.navigate} />,
  challenges: (c) => <RedChallenges showToast={c.showToast} />,
  lifegps: (c) => <RedLifeGps onNavigate={c.navigate} />,
  lexisstats: (c) => <RedLexisStatistik onNavigate={c.navigate} showToast={c.showToast} />,
  lexisgraph: (c) => <RedLexisGraph onNavigate={c.navigate} showToast={c.showToast} />,
  schaltsim: (c) => <SchaltSimView showToast={c.showToast} />,
  voltarena: (c) => <VoltArena showToast={c.showToast} />,
  fehlerlog: (c) => <RedFehlerLog showToast={c.showToast} />,
  prompts: (c) => <RedPrompts showToast={c.showToast} />,
  versionen: (c) => <RedNotizVersionen showToast={c.showToast} />,
  module: (c) => <RedModulManager showToast={c.showToast} />,
  reisen: (c) => <RedReisen showToast={c.showToast} />,
  business: (c) => <RedBusiness showToast={c.showToast} />,
  wordgalaxy: (c) => <RedWordGalaxy onNavigate={c.navigate} />,
  mealplan: (c) => <RedMealplan showToast={c.showToast} onNavigate={c.navigate} />,
  contentplan: (c) => <RedCreator showToast={c.showToast} />,
  leistung: () => <RedLeistung />,
  tradingjournal: (c) => <RedTradingJournal showToast={c.showToast} />,
  papierkorb: (c) => <RedPapierkorb showToast={c.showToast} />,
  reader: (c) => <RedReader showToast={c.showToast} />,
  sprachpakete: (c) => <RedSprachpakete showToast={c.showToast} onNavigate={c.navigate} />,
  fotovokabeln: (c) => <RedFotoVokabeln showToast={c.showToast} />,
  audionotiz: (c) => <RedAudioNotiz showToast={c.showToast} onNavigate={c.navigate} />,
  mentor: (c) => <RedMentor showToast={c.showToast} onNavigate={c.navigate} />,
  muster: (c) => <RedShadow showToast={c.showToast} onNavigate={c.navigate} />,
  lesestoff: (c) => <RedBookLink showToast={c.showToast} onNavigate={c.navigate} />,
  gedankenkette: (c) => <RedThinkingGraph showToast={c.showToast} onNavigate={c.navigate} />,
  entscheidung: (c) => <RedDecisionSim showToast={c.showToast} onNavigate={c.navigate} />,
  ops: (c) => <RedOps showToast={c.showToast} onNavigate={c.navigate} />,
  redmax: (c) => <RedMax showToast={c.showToast} onNavigate={c.navigate} />,
  trust: (c) => <RedTrust showToast={c.showToast} onNavigate={c.navigate} />,
  conductor: (c) => <RedConductor showToast={c.showToast} onNavigate={c.navigate} />,
  loop: (c) => <RedLoopOs showToast={c.showToast} onNavigate={c.navigate} />,
  redos: (c) => <RedOsCockpit showToast={c.showToast} onNavigate={c.navigate} />,
  skills: (c) => <RedSkills showToast={c.showToast} onNavigate={c.navigate} />,
  toolcall: (c) => <RedWerkzeuge showToast={c.showToast} onNavigate={c.navigate} />,
  essenz: (c) => <RedMemoryCompression showToast={c.showToast} onNavigate={c.navigate} />,
  zwilling: (c) => <RedTwin showToast={c.showToast} onNavigate={c.navigate} />,
  zeitmaschine: (c) => <RedZeitmaschine showToast={c.showToast} onNavigate={c.navigate} />,
  energie: (c) => <RedEnergy showToast={c.showToast} onNavigate={c.navigate} />,
  music: (c) => <RedMusic showToast={c.showToast} onNavigate={c.navigate} />,

  documents: (c) => <DocumentsSpaceDashboard onNavigate={c.navigate} />,
  dokumente: (c) => <DokumenteView showToast={c.showToast} />,

  projects: (c) => <ProjectsSpaceDashboard onNavigate={c.navigate} />,
  ziele: (c) => <ZieleView showToast={c.showToast} />,
  kalender: (c) => <KalenderView showToast={c.showToast} initialView="cockpit" onNavigate={c.navigate} />,
  kalenderheute: (c) => <KalenderView showToast={c.showToast} initialView="tag" onNavigate={c.navigate} />,
  kalenderwoche: (c) => <KalenderView showToast={c.showToast} initialView="woche" onNavigate={c.navigate} />,
  kalendermonat: (c) => <KalenderView showToast={c.showToast} initialView="monat" onNavigate={c.navigate} />,
  kalenderagenda: (c) => <KalenderView showToast={c.showToast} initialView="agenda" onNavigate={c.navigate} />,
  kalenderjahr: (c) => <KalenderView showToast={c.showToast} initialView="jahr" onNavigate={c.navigate} />,
  kalenderanalyse: (c) => <KalenderView showToast={c.showToast} initialView="statistik" onNavigate={c.navigate} />,
  baustelle: (c) => <BaustelleView showToast={c.showToast} />,

  health: (c) => <HealthSpaceDashboard onNavigate={c.navigate} showToast={c.showToast} />,
  gesundheit: (c) => <GesundheitView showToast={c.showToast} />,
  gewohnheiten: (c) => <GewohnheitenView showToast={c.showToast} />,
  tagebuch: (c) => <TagebuchView showToast={c.showToast} />,

  alltag: (c) => <AlltagSpaceDashboard onNavigate={c.navigate} />,

  atlas: (c) => <AtlasPage showToast={c.showToast} />,

  council: (c) => <CouncilOverview onNavigate={c.navigate} />,
  redai: (c) => <RedAiView showToast={c.showToast} onNavigate={c.navigate} />,

  settings: (c) => <SettingsSpaceDashboard onNavigate={c.navigate} />,
  einstellungen: (c) => <WowEinstellungen showToast={c.showToast} onNavigate={c.navigate} />,
  kontrolle: (c) => <RedSettings showToast={c.showToast} navigate={c.navigate} />,
  diagnose: (c) => <RedSystemDiag showToast={c.showToast} navigate={c.navigate} />,
  geraete: () => <RedGeraete />,
  passwort: (c) => <PasswortView showToast={c.showToast} />,

  buecher: (c) => <BuecherView showToast={c.showToast} />,
  einkaufsliste: (c) => <EinkaufslisteView showToast={c.showToast} />,
  kontakte: (c) => <KontakteView showToast={c.showToast} />,
  notfall: (c) => <NotfallView showToast={c.showToast} />,
  rezepte: (c) => <RezepteView showToast={c.showToast} />,
  auto: (c) => <AutoView showToast={c.showToast} />,
  erinnerungen: (c) => <ErinnerungenView showToast={c.showToast} />,

  // 🏋️ RED Gym (Nachtschicht Block 5)
  gym: (c) => <RedGym showToast={c.showToast} />,
  ernaehrung: (c) => <RedErnaehrung showToast={c.showToast} onNavigate={c.navigate} />,
  fitness: (c) => <RedFitness showToast={c.showToast} onNavigate={c.navigate} />,

  // ❤️ Health-Gruppen (Phase 2): Übersicht + 3 Gruppen
  koerper: (c) => (
    <LernGruppe titel="Körper" icon="🩺" ctx={c} merkKey="koerper" tabs={[
      { tab: "gesundheit", label: "Gesundheit", icon: "🩺" },
      { tab: "gym", label: "Gym", icon: "🏋️" },
      { tab: "anatomy", label: "Anatomie", icon: "🧬" },
    ]} />
  ),
  wohlprivat: (c) => (
    <LernGruppe titel="Wohl & Privat" icon="🌿" ctx={c} merkKey="wohlprivat" tabs={[
      { tab: "wohl", label: "Wohl", icon: "🌿" },
      { tab: "intima", label: "Intima", icon: "❤️‍🔥" },
    ]} />
  ),
  sicherheit: (c) => (
    <LernGruppe titel="Notfall & Survival" icon="🚨" ctx={c} merkKey="sicherheit" tabs={[
      { tab: "notfall", label: "Notfall", icon: "🚨" },
      { tab: "survival", label: "Survival", icon: "🧭" },
    ]} />
  ),

  // 🤖 AI-Gruppen (Phase 2): Übersicht (council) + 4 Gruppen
  aichat: (c) => (
    <LernGruppe titel="Chat & Rat" icon="💬" ctx={c} merkKey="aichat" tabs={[
      { tab: "redai", label: "RED AI", icon: "💬" },
      { tab: "rat", label: "Rat", icon: "⚖️" },
      { tab: "persona", label: "Persona", icon: "🎭" },
      { tab: "prompts", label: "Prompts", icon: "📚" },
    ]} />
  ),
  aimax: (c) => (
    <LernGruppe titel="RED MAX" icon="🟥" ctx={c} merkKey="aimax" tabs={[
      { tab: "redmax", label: "RED MAX", icon: "🟥" },
      { tab: "skills", label: "Skills", icon: "🧩" },
      { tab: "redos", label: "RED OS", icon: "🖥" },
    ]} />
  ),
  aiauto: (c) => (
    <LernGruppe titel="Autonomie" icon="⚙️" ctx={c} merkKey="aiauto" tabs={[
      { tab: "loop", label: "Loop OS", icon: "🔄" },
      { tab: "autopilot", label: "Autopilot", icon: "🛸" },
      { tab: "automationen", label: "Automationen", icon: "⚙️" },
      { tab: "conductor", label: "Conductor", icon: "🔁" },
      { tab: "trust", label: "Trust", icon: "🛡" },
      { tab: "ops", label: "Ops", icon: "📊" },
    ]} />
  ),
  aiwerkzeuge: (c) => (
    <LernGruppe titel="Denk-Werkzeuge" icon="🎲" ctx={c} merkKey="aiwerkzeuge" tabs={[
      { tab: "entscheidung", label: "Decision Sim", icon: "🎲" },
      { tab: "simulator", label: "Simulator", icon: "🔮" },
      { tab: "creator", label: "Creator", icon: "🎨" },
      { tab: "mediastudio", label: "Media Studio", icon: "🎬" },
    ]} />
  ),

  // 🧠 Brain-Gruppen (Phase 2): Twin (Home) + 4 Gruppen
  notizen: (c) => (
    <LernGruppe titel="Notizen" icon="📝" ctx={c} merkKey="notizen" tabs={[
      { tab: "wissen", label: "Notizen", icon: "📝" },
      { tab: "suche", label: "Suche", icon: "🔍" },
      { tab: "versionen", label: "Versionen", icon: "🕰" },
      { tab: "explorer", label: "Explorer", icon: "🗂" },
    ]} />
  ),
  denknetz: (c) => (
    <LernGruppe titel="Denk-Netz" icon="🕸" ctx={c} merkKey="denknetz" tabs={[
      { tab: "wissensgraph", label: "Universum", icon: "🌌" },
      { tab: "pflege", label: "Graph-Pflege", icon: "🩺" },
      { tab: "verbindungen", label: "Verbindungen", icon: "🔗" },
      { tab: "gedankenkette", label: "Gedankenketten", icon: "🧩" },
      { tab: "puzzle", label: "Puzzle", icon: "🧩" },
      { tab: "gargantua", label: "Gargantua", icon: "🕳" },
    ]} />
  ),
  brainanalyse: (c) => (
    <LernGruppe titel="Analyse" icon="🧬" ctx={c} merkKey="brainanalyse" tabs={[
      { tab: "memoryrank", label: "MemoryRank", icon: "🏅" },
      { tab: "dna", label: "Knowledge DNA", icon: "🧬" },
      { tab: "muster", label: "Schatten", icon: "🕶" },
      { tab: "widerspruch", label: "Widersprüche", icon: "⚖️" },
      { tab: "luecken", label: "Lücken", icon: "🧭" },
      { tab: "zins", label: "Zinseszins", icon: "📈" },
      { tab: "chancen", label: "Chancen", icon: "💡" },
      { tab: "essenz", label: "Essenz", icon: "💎" },
    ]} />
  ),
  braincoach: (c) => (
    <LernGruppe titel="Wissen & Coach" icon="📚" ctx={c} merkKey="braincoach" tabs={[
      { tab: "wiki", label: "Wikipedia", icon: "📖" },
      { tab: "handbuch", label: "Handbuch", icon: "📘" },
      { tab: "mentor", label: "Mentor", icon: "🧑‍🏫" },
      { tab: "zweitgehirn", label: "Zweitgehirn", icon: "🧠" },
      { tab: "lesestoff", label: "Bücher-Netz", icon: "📚" },
      { tab: "reasoning", label: "Reasoning", icon: "🔁" },
      { tab: "memory", label: "Memory", icon: "🧠" },
    ]} />
  ),

  // 🏠 Home-Gruppen (Phase 2): Dashboard (Homescreen) + 4 Gruppen
  rueckblick: (c) => (
    <LernGruppe titel="Rückblick" icon="🏆" ctx={c} merkKey="rueckblick" tabs={[
      { tab: "statistik", label: "Statistik", icon: "📊" },
      { tab: "erfolge", label: "Erfolge", icon: "🏆" },
      { tab: "wochenfilm", label: "Wochenfilm", icon: "🎬" },
      { tab: "zeitmaschine", label: "Zeitmaschine", icon: "⏳" },
      { tab: "wrapped", label: "Wrapped", icon: "🎁" },
      { tab: "zeitkapsel", label: "Zeitkapsel", icon: "🕰" },
    ]} />
  ),
  kompass: (c) => (
    <LernGruppe titel="Kompass" icon="🧭" ctx={c} merkKey="kompass" tabs={[
      { tab: "lifegps", label: "Life GPS", icon: "🧭" },
      { tab: "missionen", label: "Missionen", icon: "🎯" },
      { tab: "energie", label: "Energy", icon: "⚡" },
      { tab: "zukunft", label: "Zukunft", icon: "🔮" },
      { tab: "discover", label: "Entdecken", icon: "✨" },
    ]} />
  ),
  unterwegs: (c) => (
    <LernGruppe titel="Unterwegs" icon="🗺" ctx={c} merkKey="unterwegs" tabs={[
      { tab: "reisen", label: "Reisen", icon: "✈️" },
      { tab: "atlas", label: "Atlas", icon: "🗺" },
    ]} />
  ),
  unterhaltung: (c) => (
    <LernGruppe titel="Unterhaltung" icon="🎬" ctx={c} merkKey="unterhaltung" tabs={[
      { tab: "watchlist", label: "Watchlist", icon: "🎬" },
      { tab: "kino", label: "RED Kino", icon: "🎞" },
      { tab: "radio", label: "RED Radio", icon: "📻" },
      { tab: "music", label: "Musik", icon: "🎵" },
    ]} />
  ),
  homemehr: (c) => (
    <LernGruppe titel="Weitere Module" icon="📌" ctx={c} merkKey="homemehr" tabs={[
      { tab: "lesezeichen", label: "Lesezeichen", icon: "📚" },
      { tab: "geschenke", label: "Geschenke", icon: "🎁" },
      { tab: "feiertage", label: "Feiertage", icon: "📅" },
      { tab: "home", label: "Home klassisch", icon: "🏡" },
      { tab: "pings", label: "Erinnerungen", icon: "🔔" },
      { tab: "neu", label: "Neu", icon: "🆕" },
    ]} />
  ),

  // 📌 Projects-Gruppen (Phase 2): Übersicht + 4 Gruppen
  projarbeit: (c) => (
    <LernGruppe titel="Arbeit" icon="💼" ctx={c} merkKey="projarbeit" tabs={[
      { tab: "arbeitszeit", label: "Arbeitszeit", icon: "🗓" },
      { tab: "checklisten", label: "Checklisten", icon: "📋" },
      { tab: "offerte", label: "Offerte", icon: "🧾" },
      { tab: "datenbank", label: "Datenbank", icon: "🗃" },
    ]} />
  ),
  planung: (c) => (
    <LernGruppe titel="Planung" icon="📅" ctx={c} merkKey="planung" tabs={[
      { tab: "kalender", label: "Kalender", icon: "📅" },
      { tab: "ziele", label: "Ziele", icon: "🎯" },
      { tab: "wochenplan", label: "Wochenplan", icon: "🗓" },
      { tab: "fokus", label: "Fokus", icon: "🍅" },
      { tab: "erinnerungen", label: "Erinnerungen", icon: "🔔" },
    ]} />
  ),
  vorhaben: (c) => (
    <LernGruppe titel="Vorhaben" icon="🏗" ctx={c} merkKey="vorhaben" tabs={[
      { tab: "baustelle", label: "Baustelle", icon: "🏗" },
      { tab: "business", label: "Business", icon: "💼" },
      { tab: "contentplan", label: "Content", icon: "🎥" },
      { tab: "inventar", label: "Inventar", icon: "📦" },
      { tab: "auto", label: "Auto", icon: "🚗" },
    ]} />
  ),
  haushalt: (c) => (
    <LernGruppe titel="Haushalt" icon="🍽" ctx={c} merkKey="haushalt" tabs={[
      { tab: "einkaufsliste", label: "Einkauf", icon: "🛒" },
      { tab: "rezepte", label: "Rezepte", icon: "🍽" },
      { tab: "mealplan", label: "Mealplan", icon: "📆" },
      { tab: "buecher", label: "Bücher", icon: "📚" },
      { tab: "kontakte", label: "Kontakte", icon: "👥" },
      { tab: "alltaghelfer", label: "Alltagshelfer", icon: "🧰" },
    ]} />
  ),
  routinen: (c) => (
    <LernGruppe titel="Routinen & Tagebuch" icon="✅" ctx={c} merkKey="routinen" tabs={[
      { tab: "gewohnheiten", label: "Gewohnheiten", icon: "🏅" },
      { tab: "tagebuch", label: "Tagebuch", icon: "📔" },
    ]} />
  ),

  // 🔧 Tools-Gruppen (Phase 2)
  werkstaetten: (c) => <ToolsSpaceDashboard onNavigate={c.navigate} />,
  techlabs: (c) => (
    <LernGruppe titel="Tech-Labs" icon="🤖" ctx={c} merkKey="techlabs" tabs={[
      { tab: "robotics", label: "Robotics", icon: "🤖" },
      { tab: "drone", label: "Drone", icon: "🛸" },
      { tab: "builder", label: "Builder", icon: "🏗" },
      { tab: "home3d", label: "Home 3D", icon: "🏠" },
    ]} />
  ),
  vernetzt: (c) => (
    <LernGruppe titel="Vernetzt" icon="🔌" ctx={c} merkKey="vernetzt" tabs={[
      { tab: "sidecars", label: "Sidecars", icon: "🔌" },
      { tab: "audionotiz", label: "Audio-Notiz", icon: "🎙" },
      { tab: "crawl", label: "Web→Notiz", icon: "🕸" },
      { tab: "webagent", label: "Web-Agent", icon: "🌐" },
    ]} />
  ),

  // 🌌 Universe-Gruppen (Phase 2)
  universum: (c) => <UniverseSpaceDashboard onNavigate={c.navigate} />,
  welten: (c) => (
    <LernGruppe titel="Welten" icon="🏙" ctx={c} merkKey="welten" tabs={[
      { tab: "realm", label: "Realm", icon: "🏙" },
      { tab: "city", label: "City", icon: "🌆" },
      { tab: "metro", label: "Metro", icon: "Ⓜ️" },
      { tab: "museum", label: "Museum", icon: "🏛" },
      { tab: "galerie", label: "Galerie", icon: "🖼" },
    ]} />
  ),
  naturwelten: (c) => (
    <LernGruppe titel="Natur" icon="🌍" ctx={c} merkKey="naturwelten" tabs={[
      { tab: "space", label: "Space", icon: "🚀" },
      { tab: "earth", label: "Earth", icon: "🌍" },
      { tab: "ocean", label: "Ocean", icon: "🌊" },
    ]} />
  ),

  // ⚙️ Settings-Gruppen (Phase 2)
  look: (c) => (
    <LernGruppe titel="Look" icon="🎨" ctx={c} merkKey="look" tabs={[
      { tab: "palette", label: "Palette", icon: "🎨" },
      { tab: "studio", label: "Studio", icon: "🎛" },
    ]} />
  ),
  system: (c) => (
    <LernGruppe titel="System" icon="🧰" ctx={c} merkKey="system" tabs={[
      { tab: "diagnose", label: "Diagnose", icon: "🩺" },
      { tab: "geraete", label: "Geräte", icon: "🖥️" },
      { tab: "module", label: "Module", icon: "🎚" },
      { tab: "leistung", label: "Leistung", icon: "📉" },
      { tab: "fehlerlog", label: "Fehler-Log", icon: "🩺" },
      { tab: "papierkorb", label: "Papierkorb", icon: "🗑" },
    ]} />
  ),
  schutz: (c) => (
    <LernGruppe titel="Daten & Schutz" icon="🔐" ctx={c} merkKey="schutz" tabs={[
      { tab: "passwort", label: "Tresor", icon: "🔐" },
      { tab: "ecosystem", label: "Ecosystem", icon: "🌐" },
    ]} />
  ),

  // 🗂 Learning-Gruppen (Block 3): 4 Sammel-Tabs — NICHTS gelöscht, alle
  // alten Tabs bleiben darunter (und als Direkt-Links) erreichbar.
  lernheute: (c) => (
    <LernGruppe titel="Heute" icon="🌅" ctx={c} merkKey="lernheute" tabs={[
      { tab: "path", label: "Pfad", icon: "🧭" },
      { tab: "recall", label: "Recall", icon: "🔁" },
      { tab: "flashcards", label: "Karten", icon: "🃏" },
      { tab: "pruefungscoach", label: "Coach", icon: "🎯" },
      { tab: "challenges", label: "Challenges", icon: "🏁" },
    ]} />
  ),
  schuleelektro: (c) => (
    <LernGruppe titel="Schule & Elektro" icon="🏫" ctx={c} merkKey="schuleelektro" tabs={[
      { tab: "schule", label: "Schule", icon: "🏫" },
      { tab: "elektriker", label: "Elektro", icon: "⚡" },
      { tab: "schaltsim", label: "Schalt-Sim", icon: "🔌" },
      { tab: "voltarena", label: "Volt Arena", icon: "🕹" },
      { tab: "exam", label: "Prüfung", icon: "📝" },
      { tab: "tutor", label: "Tutor", icon: "👨‍🏫" },
      { tab: "lernen", label: "Lernen", icon: "📖" },
      { tab: "lernstoff", label: "Lernstoff", icon: "📥" },
    ]} />
  ),
  lernwerkstatt: (c) => (
    <LernGruppe titel="Werkstatt & Statistik" icon="🛠" ctx={c} merkKey="lernwerkstatt" tabs={[
      { tab: "werkstatt", label: "Kartenwerkstatt", icon: "🛠" },
      { tab: "autokarten", label: "Auto-Karten", icon: "⚙️" },
      { tab: "lernlabor", label: "Lernlabor", icon: "🔬" },
      { tab: "arena", label: "Arena", icon: "🎮" },
      { tab: "sprachreport", label: "Sprachreport", icon: "📈" },
    ]} />
  ),

  // Alt-Link "sprachen" = jetzt die Sprachen-GRUPPE (Lexis & Co. als Unteransichten)
  sprachen: (c) => (
    <LernGruppe titel="Sprachen" icon="🗣" ctx={c} merkKey="sprachen" tabs={[
      { tab: "lexis", label: "Lexis", icon: "🗣" },
      { tab: "fotovokabeln", label: "Foto-Vokabeln", icon: "📸" },
      { tab: "lexisgraph", label: "Lern-Graph", icon: "🕸" },
      { tab: "reader", label: "Reader", icon: "📖" },
      { tab: "sprachpakete", label: "Sprach-Pakete", icon: "🌍" },
      { tab: "wordgalaxy", label: "Word-Galaxy", icon: "🌌" },
      { tab: "sprachlabor", label: "Sprachlabor", icon: "🧪" },
      { tab: "lexisstats", label: "Statistik", icon: "📊" },
      { tab: "konjugation", label: "Konjugation", icon: "🔤" },
    ]} />
  ),
  lexis: (c) => <LexisView showToast={c.showToast} onNavigate={c.navigate} />,
  realm: (c) => <RedRealm showToast={c.showToast} onNavigate={c.navigate} />,
  studio: (c) => <RedStudio showToast={c.showToast} />,
  statistik: () => <StatistikView />,
};

/** Rendert das Modul für einen Tab (oder null, wenn unbekannt). */
export function renderModule(tab: TabId, ctx: ModuleCtx): ReactNode {
  return MODULES[tab]?.(ctx) ?? null;
}

/* 500er #458: Route-Preload — die schwersten Chunks bei Nav-Hover vorladen.
 * Nur die großen (Lexis 142 kB, Flashcards 55 kB, Kalender/Atlas ~45 kB);
 * import() ist gecacht, also gefahrlos mehrfach aufrufbar. */
const PRELOAD: Partial<Record<TabId, () => Promise<unknown>>> = {
  // Direkte Tabs …
  lexis: ladeLexis,
  flashcards: ladeFlashcards,
  kalender: ladeKalender,
  kalenderheute: ladeKalender,
  kalenderwoche: ladeKalender,
  kalendermonat: ladeKalender,
  kalenderagenda: ladeKalender,
  kalenderjahr: ladeKalender,
  kalenderanalyse: ladeKalender,
  atlas: ladeAtlas,
  // … und die konsolidierten Nav-Gruppen (Lexis/Flashcards/Kalender sind dort
  // der Standard-Untertab, also lohnt das Vorladen beim Hover über die Gruppe).
  sprachen: ladeLexis,
  schuleelektro: ladeFlashcards,
  planung: ladeKalender,
};
const vorgeladen = new Set<TabId>();
export function preloadTab(tab: TabId): void {
  if (vorgeladen.has(tab)) return;
  const lader = PRELOAD[tab];
  if (!lader) return;
  vorgeladen.add(tab);
  void lader().catch(() => vorgeladen.delete(tab)); // bei Fehler erneut versuchbar
}
