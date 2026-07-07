import { lazy, Suspense, useEffect, useState } from "react";
import { wendeAktivesThemeAn } from "../features/creator/CreatorService";
import { dbStore } from "../database/store";
import { useToast } from "../hooks/useToast";
import { Toast } from "../components/Toast";
import { MotionPage } from "../components/motion/MotionShell";
import { RedOsShell } from "./RedOsShell";
import { RedBoot } from "./RedBoot";
import type { SpaceId, TabId } from "./redOsSpaces";
import { spaceFromTab } from "./redOsSpaces";
import { parseRedRoute, routeForSpace, routeForTab, writeRoute } from "./redOsRouter";
import { getLook } from "../settings/redLook";
import { GlobalShortcuts } from "../features/shortcuts/GlobalShortcuts";
import { lesePalette, wendePaletteAn } from "../features/palette/PaletteService";

/* Module laden erst beim Öffnen (Code-Splitting) — kleineres Start-Bundle.
 * Audit D2: auch Dashboard + Space-Übersichten sind lazy — sie ziehen die
 * schweren Service-Bäume (Agenten/Nexus/Schule/Elektriker/LifeScore). */
const WowDashboard = lazy(() => import("./WowDashboard").then((m) => ({ default: m.WowDashboard })));
const CouncilOverview = lazy(() => import("./RedOsDashboard").then((m) => ({ default: m.CouncilOverview })));
const FinanceOsOverview = lazy(() => import("./RedOsDashboard").then((m) => ({ default: m.FinanceOsOverview })));
const LearningOsOverview = lazy(() => import("./RedOsDashboard").then((m) => ({ default: m.LearningOsOverview })));
const AlltagSpaceDashboard = lazy(() => import("./RedOsSpaceDashboards").then((m) => ({ default: m.AlltagSpaceDashboard })));
const DocumentsSpaceDashboard = lazy(() => import("./RedOsSpaceDashboards").then((m) => ({ default: m.DocumentsSpaceDashboard })));
const HealthSpaceDashboard = lazy(() => import("./RedOsSpaceDashboards").then((m) => ({ default: m.HealthSpaceDashboard })));
const ProjectsSpaceDashboard = lazy(() => import("./RedOsSpaceDashboards").then((m) => ({ default: m.ProjectsSpaceDashboard })));
const HomeView = lazy(() => import("../features/home/components/HomeView").then((m) => ({ default: m.HomeView })));
const FinanzenView = lazy(() => import("../features/finanzen/components/FinanzenView").then((m) => ({ default: m.FinanzenView })));
const GewohnheitenView = lazy(() => import("../features/gewohnheiten/components/GewohnheitenView").then((m) => ({ default: m.GewohnheitenView })));
const ZieleView = lazy(() => import("../features/ziele/components/ZieleView").then((m) => ({ default: m.ZieleView })));
const BuecherView = lazy(() => import("../features/buecher/components/BuecherView").then((m) => ({ default: m.BuecherView })));
const EinkaufslisteView = lazy(() => import("../features/einkaufsliste/components/EinkaufslisteView").then((m) => ({ default: m.EinkaufslisteView })));
const KontakteView = lazy(() => import("../features/kontakte/components/KontakteView").then((m) => ({ default: m.KontakteView })));
const NotfallView = lazy(() => import("../features/notfall/components/NotfallView").then((m) => ({ default: m.NotfallView })));
const TagebuchView = lazy(() => import("../features/tagebuch/components/TagebuchView").then((m) => ({ default: m.TagebuchView })));
const DokumenteView = lazy(() => import("../features/dokumente/components/DokumenteView").then((m) => ({ default: m.DokumenteView })));
const FlashcardsView = lazy(() => import("../features/flashcards/components/FlashcardsView").then((m) => ({ default: m.FlashcardsView })));
const RezepteView = lazy(() => import("../features/rezepte/components/RezepteView").then((m) => ({ default: m.RezepteView })));
const AutoView = lazy(() => import("../features/auto/components/AutoView").then((m) => ({ default: m.AutoView })));
const ErinnerungenView = lazy(() => import("../features/erinnerungen/components/ErinnerungenView").then((m) => ({ default: m.ErinnerungenView })));
const KalenderView = lazy(() => import("../features/kalender/components/KalenderView").then((m) => ({ default: m.KalenderView })));
const BaustelleView = lazy(() => import("../features/baustelle/components/BaustelleView").then((m) => ({ default: m.BaustelleView })));
const GesundheitView = lazy(() => import("../features/gesundheit/components/GesundheitView").then((m) => ({ default: m.GesundheitView })));
const SchuleView = lazy(() => import("../features/schule/components/SchuleView").then((m) => ({ default: m.SchuleView })));
const ElektrikerView = lazy(() => import("../features/elektriker/components/ElektrikerView").then((m) => ({ default: m.ElektrikerView })));
const PasswortView = lazy(() => import("../features/passwort/components/PasswortView").then((m) => ({ default: m.PasswortView })));
const StatistikView = lazy(() => import("../features/statistik/components/StatistikView").then((m) => ({ default: m.StatistikView })));
const WissenView = lazy(() => import("../features/wissen/components/WissenView").then((m) => ({ default: m.WissenView })));
const LernenView = lazy(() => import("../features/lernen/components/LernenView").then((m) => ({ default: m.LernenView })));
const RedAiView = lazy(() => import("../features/agenten/components/RedAiView").then((m) => ({ default: m.RedAiView })));
const AtlasPage = lazy(() => import("../features/atlas/components/AtlasPage").then((m) => ({ default: m.AtlasPage })));
const InvestAiView = lazy(() => import("../features/investai/components/InvestAiView").then((m) => ({ default: m.InvestAiView })));
const WowEinstellungen = lazy(() => import("../features/einstellungen/components/WowEinstellungen").then((m) => ({ default: m.WowEinstellungen })));
const RedUniverse = lazy(() => import("../features/universe/RedUniverse").then((m) => ({ default: m.RedUniverse })));
const RedSingularity = lazy(() => import("../features/singularity/RedSingularity").then((m) => ({ default: m.RedSingularity })));
const RedSimulator = lazy(() => import("../features/simulator/RedSimulator").then((m) => ({ default: m.RedSimulator })));
const RedCreatorStudio = lazy(() => import("../features/creator/RedCreatorStudio").then((m) => ({ default: m.RedCreatorStudio })));
const RedMissionen = lazy(() => import("../features/missionen/RedMissionen").then((m) => ({ default: m.RedMissionen })));
const RedRat = lazy(() => import("../features/rat/RedRat").then((m) => ({ default: m.RedRat })));
const RedAutopilot = lazy(() => import("../features/autopilot/RedAutopilot").then((m) => ({ default: m.RedAutopilot })));
const RedWissensGraph = lazy(() => import("../features/wissensgraph/RedWissensGraph").then((m) => ({ default: m.RedWissensGraph })));
const RedGargantua = lazy(() => import("../features/wissensgraph/RedGargantua").then((m) => ({ default: m.RedGargantua })));
const RedAutoKarten = lazy(() => import("../features/autokarten/RedAutoKarten").then((m) => ({ default: m.RedAutoKarten })));
const RedZeitkapsel = lazy(() => import("../features/zeitkapsel/RedZeitkapsel").then((m) => ({ default: m.RedZeitkapsel })));
const RedPruefungsCoach = lazy(() => import("../features/pruefungscoach/RedPruefungsCoach").then((m) => ({ default: m.RedPruefungsCoach })));
const RedWochenfilm = lazy(() => import("../features/wochenfilm/RedWochenfilm").then((m) => ({ default: m.RedWochenfilm })));
const RedEcosystem = lazy(() => import("../features/ecosystem/components/RedEcosystem").then((m) => ({ default: m.RedEcosystem })));
const LexisView = lazy(() => import("../features/lexis/components/LexisView").then((m) => ({ default: m.LexisView })));
const RedRecall = lazy(() => import("../features/recall/RedRecall").then((m) => ({ default: m.RedRecall })));
const RedExam = lazy(() => import("../features/exam/RedExam").then((m) => ({ default: m.RedExam })));
const RedPath = lazy(() => import("../features/path/RedPath").then((m) => ({ default: m.RedPath })));
const RedIntima = lazy(() => import("../features/intima/RedIntima").then((m) => ({ default: m.RedIntima })));
const RedDiscover = lazy(() => import("../features/discover/RedDiscover").then((m) => ({ default: m.RedDiscover })));
const RedMemory = lazy(() => import("../features/memory/RedMemory").then((m) => ({ default: m.RedMemory })));
const RedMetro = lazy(() => import("../features/metro/RedMetro").then((m) => ({ default: m.RedMetro })));
const RedMuseum = lazy(() => import("../features/museum/RedMuseum").then((m) => ({ default: m.RedMuseum })));
const RedPersona = lazy(() => import("../features/persona/RedPersona").then((m) => ({ default: m.RedPersona })));
const RedDatenschutz = lazy(() => import("../features/datenschutz/RedDatenschutz").then((m) => ({ default: m.RedDatenschutz })));
const RedExplorer = lazy(() => import("../features/explorer/RedExplorer").then((m) => ({ default: m.RedExplorer })));
const RedPuzzle = lazy(() => import("../features/puzzle/RedPuzzle").then((m) => ({ default: m.RedPuzzle })));
const RedTutor = lazy(() => import("../features/tutor/RedTutor").then((m) => ({ default: m.RedTutor })));
const RedAutomationen = lazy(() => import("../features/automationen/RedAutomationen").then((m) => ({ default: m.RedAutomationen })));
const RedArena = lazy(() => import("../features/arena/RedArena").then((m) => ({ default: m.RedArena })));
const RedLernlabor = lazy(() => import("../features/lernlabor/RedLernlabor").then((m) => ({ default: m.RedLernlabor })));
const RedKartenwerkstatt = lazy(() => import("../features/kartenwerkstatt/RedKartenwerkstatt").then((m) => ({ default: m.RedKartenwerkstatt })));
const RedSprachlabor = lazy(() => import("../features/sprachlabor/RedSprachlabor").then((m) => ({ default: m.RedSprachlabor })));
const RedBudget = lazy(() => import("../features/budget/RedBudget").then((m) => ({ default: m.RedBudget })));
const RedFokus = lazy(() => import("../features/fokus/RedFokus").then((m) => ({ default: m.RedFokus })));
const RedWohl = lazy(() => import("../features/wohl/RedWohl").then((m) => ({ default: m.RedWohl })));
const RedAlltag = lazy(() => import("../features/alltaghelfer/RedAlltag").then((m) => ({ default: m.RedAlltag })));
const RedSuche = lazy(() => import("../features/suche/RedSuche").then((m) => ({ default: m.RedSuche })));
const RedWrapped = lazy(() => import("../features/wrapped/RedWrapped").then((m) => ({ default: m.RedWrapped })));
const RedErfolge = lazy(() => import("../features/erfolge/RedErfolge").then((m) => ({ default: m.RedErfolge })));
const RedPings = lazy(() => import("../features/pings/RedPings").then((m) => ({ default: m.RedPings })));
const RedNeu = lazy(() => import("../features/neu/RedNeu").then((m) => ({ default: m.RedNeu })));
const RedPalette = lazy(() => import("../features/palette/RedPalette").then((m) => ({ default: m.RedPalette })));
const RedKonjugation = lazy(() => import("../features/konjugation/RedKonjugation").then((m) => ({ default: m.RedKonjugation })));
const RedSprachreport = lazy(() => import("../features/sprachreport/RedSprachreport").then((m) => ({ default: m.RedSprachreport })));
const RedWochenplan = lazy(() => import("../features/wochenplan/RedWochenplan").then((m) => ({ default: m.RedWochenplan })));
const RedHuman = lazy(() => import("../features/anatomy/RedHuman").then((m) => ({ default: m.RedHuman })));
const RedSpace = lazy(() => import("../features/space/RedSpace").then((m) => ({ default: m.RedSpace })));
const RedEarth = lazy(() => import("../features/earth/RedEarth").then((m) => ({ default: m.RedEarth })));
const RedOcean = lazy(() => import("../features/ocean/RedOcean").then((m) => ({ default: m.RedOcean })));
const RedGalerie = lazy(() => import("../features/galerie/RedGalerie").then((m) => ({ default: m.RedGalerie })));
const RedCity = lazy(() => import("../features/city/RedCity").then((m) => ({ default: m.RedCity })));
const RedWorkshop = lazy(() => import("../features/werkzeug/RedWorkshop").then((m) => ({ default: m.RedWorkshop })));
const RedGarage = lazy(() => import("../features/garage/RedGarage").then((m) => ({ default: m.RedGarage })));
const RedEngineer = lazy(() => import("../features/engineer/RedEngineer").then((m) => ({ default: m.RedEngineer })));
const RedElectric = lazy(() => import("../features/electric/RedElectric").then((m) => ({ default: m.RedElectric })));
const RedLabor = lazy(() => import("../features/lab/RedLabor").then((m) => ({ default: m.RedLabor })));
const RedRobotics = lazy(() => import("../features/robotics/RedRobotics").then((m) => ({ default: m.RedRobotics })));
const RedDrone = lazy(() => import("../features/drone/RedDrone").then((m) => ({ default: m.RedDrone })));
const RedBuilder = lazy(() => import("../features/builder/RedBuilder").then((m) => ({ default: m.RedBuilder })));
const RedHome = lazy(() => import("../features/home3d/RedHome").then((m) => ({ default: m.RedHome })));
const RedSurvival = lazy(() => import("../features/survival/RedSurvival").then((m) => ({ default: m.RedSurvival })));
const RedVerbunden = lazy(() => import("../features/verbunden/RedVerbunden").then((m) => ({ default: m.RedVerbunden })));
const RedDigitalTwin = lazy(() => import("../features/digitaltwin/RedDigitalTwin").then((m) => ({ default: m.RedDigitalTwin })));
const RedRealm = lazy(() => import("../features/realm/RedRealm").then((m) => ({ default: m.RedRealm })));
const RedStudio = lazy(() => import("./RedStudio").then((m) => ({ default: m.RedStudio })));

const TAB_KEY = "redOs.activeTab";
const SPACE_KEY = "redOs.activeSpace";

function isTabId(value: string | null): value is TabId {
  return !!value;
}

function isSpaceId(value: string | null): value is SpaceId {
  return [
    "dashboard",
    "learning",
    "finance",
    "knowledge",
    "documents",
    "projects",
    "health",
    "alltag",
    "atlas",
    "council",
    "settings",
  ].includes(value ?? "");
}

function App() {
  const [tab, setTab] = useState<TabId>(() => {
    // 🚀 „Start im Universum": jeder App-Start landet in der Wissenswelt.
    // Muss VOR der Route geprüft werden — der Router schreibt bei jeder
    // Navigation den Hash, ein Reload trägt also praktisch immer eine Route.
    if (getLook().startInWelt) return "wissensgraph";
    const route = parseRedRoute();
    if (route) return route.tab;
    const saved = localStorage.getItem(TAB_KEY);
    return isTabId(saved) ? saved : "dashboard";
  });
  const [space, setSpace] = useState<SpaceId>(() => {
    if (getLook().startInWelt) return spaceFromTab(tab); // 🚀 Space passend zur Wissenswelt
    const route = parseRedRoute();
    if (route) return route.space;
    const saved = localStorage.getItem(SPACE_KEY);
    return isSpaceId(saved) ? saved : spaceFromTab(tab);
  });
  const { message, showToast } = useToast();

  useEffect(() => {
    // Agenten-Tagesroutine dynamisch laden — der Agenten-Baum bleibt so
    // aus dem Start-Bundle (Audit D2); Theme sofort (kein Flackern).
    wendeAktivesThemeAn(dbStore.getSnapshot());
    wendePaletteAn(lesePalette(dbStore.getSnapshot()));
    import("../features/agenten/services/AutomationService")
      .then((m) => dbStore.update(m.dailyBrainUpdate()))
      .catch(() => {});
    // Nutzer-Regeln (RED Automations) einmal pro Tag mitlaufen lassen.
    import("../features/automationen/services/AutomationenService")
      .then((m) => dbStore.update(m.laufeAutomationen()))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const route = parseRedRoute();
    if (!route || getLook().startInWelt) {
      // ohne Route ODER „Start im Universum": URL an den Start-Tab angleichen
      writeRoute({ space, tab }, true);
    }

    const onRouteChange = () => {
      const next = parseRedRoute();
      if (!next) return;
      setSpace(next.space);
      setTab(next.tab);
    };

    window.addEventListener("hashchange", onRouteChange);
    window.addEventListener("popstate", onRouteChange);
    return () => {
      window.removeEventListener("hashchange", onRouteChange);
      window.removeEventListener("popstate", onRouteChange);
    };
    // Bewusst nur beim Mount: initiale Route einmal schreiben + Listener einmal
    // registrieren. space/tab als Deps würden bei jeder Navigation doppelte
    // History-Einträge erzeugen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    localStorage.setItem(TAB_KEY, tab);
    localStorage.setItem(SPACE_KEY, space);
  }, [tab, space]);

  const navigate = (nextTab: TabId) => {
    const next = routeForTab(nextTab);
    setTab(next.tab);
    setSpace(next.space);
    writeRoute(next);
  };

  const changeSpace = (nextSpace: SpaceId) => {
    const next = routeForSpace(nextSpace);
    setSpace(next.space);
    setTab(next.tab);
    writeRoute(next);
  };

  return (
    <>
    <RedBoot />
    <RedOsShell activeSpace={space} activeTab={tab} onSpaceChange={changeSpace} onNavigate={navigate}>
      <MotionPage motionKey={tab}>
        <Suspense fallback={<p className="red-muted" style={{ padding: 24 }}>Lädt…</p>}>
        {tab === "dashboard" && <WowDashboard onNavigate={navigate} onSpace={changeSpace} />}
        {tab === "universe" && <RedUniverse onNavigate={navigate} onClose={() => navigate("dashboard")} />}
        {tab === "singularity" && <RedSingularity onNavigate={navigate} />}
        {tab === "simulator" && <RedSimulator showToast={showToast} onNavigate={navigate} />}
        {tab === "creator" && <RedCreatorStudio showToast={showToast} />}
        {tab === "missionen" && <RedMissionen showToast={showToast} />}
        {tab === "rat" && <RedRat showToast={showToast} />}
        {tab === "autopilot" && <RedAutopilot showToast={showToast} onNavigate={navigate} />}
        {tab === "wissensgraph" && <RedWissensGraph showToast={showToast} onNavigate={navigate} />}
        {tab === "gargantua" && <RedGargantua showToast={showToast} onNavigate={navigate} />}
        {tab === "autokarten" && <RedAutoKarten showToast={showToast} onNavigate={navigate} />}
        {tab === "zeitkapsel" && <RedZeitkapsel showToast={showToast} />}
        {tab === "pruefungscoach" && <RedPruefungsCoach showToast={showToast} onNavigate={navigate} />}
        {tab === "wochenfilm" && <RedWochenfilm />}
        {tab === "ecosystem" && <RedEcosystem onNavigate={navigate} />}
        {tab === "home" && <HomeView onNavigate={(target) => navigate(target as TabId)} />}

        {tab === "learning" && <LearningOsOverview onNavigate={navigate} />}
        {tab === "lernen" && <LernenView showToast={showToast} />}
        {tab === "schule" && <SchuleView showToast={showToast} />}
        {tab === "elektriker" && <ElektrikerView showToast={showToast} />}
        {tab === "flashcards" && <FlashcardsView showToast={showToast} />}
        {tab === "recall" && <RedRecall showToast={showToast} onNavigate={navigate} />}
        {tab === "exam" && <RedExam showToast={showToast} onNavigate={navigate} />}
        {tab === "path" && <RedPath showToast={showToast} onNavigate={navigate} />}
        {tab === "intima" && <RedIntima showToast={showToast} onNavigate={navigate} />}
        {tab === "discover" && <RedDiscover showToast={showToast} onNavigate={navigate} />}
        {tab === "memory" && <RedMemory showToast={showToast} onNavigate={navigate} />}
        {tab === "metro" && <RedMetro showToast={showToast} onNavigate={navigate} />}
        {tab === "museum" && <RedMuseum showToast={showToast} onNavigate={navigate} />}
        {tab === "persona" && <RedPersona showToast={showToast} onNavigate={navigate} />}
        {tab === "datenschutz" && <RedDatenschutz showToast={showToast} onNavigate={navigate} />}
        {tab === "explorer" && <RedExplorer showToast={showToast} onNavigate={navigate} />}
        {tab === "puzzle" && <RedPuzzle showToast={showToast} onNavigate={navigate} />}
        {tab === "tutor" && <RedTutor showToast={showToast} onNavigate={navigate} />}
        {tab === "automationen" && <RedAutomationen showToast={showToast} onNavigate={navigate} />}
        {tab === "arena" && <RedArena showToast={showToast} onNavigate={navigate} />}
        {tab === "lernlabor" && <RedLernlabor showToast={showToast} onNavigate={navigate} />}
        {tab === "werkstatt" && <RedKartenwerkstatt showToast={showToast} onNavigate={navigate} />}
        {tab === "sprachlabor" && <RedSprachlabor showToast={showToast} onNavigate={navigate} />}
        {tab === "budget" && <RedBudget showToast={showToast} onNavigate={navigate} />}
        {tab === "fokus" && <RedFokus showToast={showToast} onNavigate={navigate} />}
        {tab === "wohl" && <RedWohl showToast={showToast} onNavigate={navigate} />}
        {tab === "alltaghelfer" && <RedAlltag showToast={showToast} onNavigate={navigate} />}
        {tab === "suche" && <RedSuche showToast={showToast} onNavigate={navigate} />}
        {tab === "wrapped" && <RedWrapped showToast={showToast} onNavigate={navigate} />}
        {tab === "erfolge" && <RedErfolge showToast={showToast} onNavigate={navigate} />}
        {tab === "pings" && <RedPings showToast={showToast} onNavigate={navigate} />}
        {tab === "neu" && <RedNeu showToast={showToast} onNavigate={navigate} />}
        {tab === "palette" && <RedPalette showToast={showToast} onNavigate={navigate} />}
        {tab === "konjugation" && <RedKonjugation showToast={showToast} onNavigate={navigate} />}
        {tab === "sprachreport" && <RedSprachreport showToast={showToast} onNavigate={navigate} />}
        {tab === "wochenplan" && <RedWochenplan showToast={showToast} onNavigate={navigate} />}
        {tab === "anatomy" && <RedHuman showToast={showToast} onNavigate={navigate} />}
        {tab === "space" && <RedSpace showToast={showToast} onNavigate={navigate} />}
        {tab === "earth" && <RedEarth showToast={showToast} onNavigate={navigate} />}
        {tab === "ocean" && <RedOcean showToast={showToast} onNavigate={navigate} />}
        {tab === "galerie" && <RedGalerie showToast={showToast} onNavigate={navigate} />}
        {tab === "city" && <RedCity showToast={showToast} onNavigate={navigate} />}
        {tab === "workshop" && <RedWorkshop showToast={showToast} onNavigate={navigate} />}
        {tab === "garage" && <RedGarage showToast={showToast} onNavigate={navigate} />}
        {tab === "engineer" && <RedEngineer showToast={showToast} onNavigate={navigate} />}
        {tab === "electric" && <RedElectric showToast={showToast} onNavigate={navigate} />}
        {tab === "labor" && <RedLabor showToast={showToast} onNavigate={navigate} />}
        {tab === "robotics" && <RedRobotics showToast={showToast} onNavigate={navigate} />}
        {tab === "drone" && <RedDrone showToast={showToast} onNavigate={navigate} />}
        {tab === "builder" && <RedBuilder showToast={showToast} onNavigate={navigate} />}
        {tab === "home3d" && <RedHome showToast={showToast} onNavigate={navigate} />}
        {tab === "survival" && <RedSurvival showToast={showToast} onNavigate={navigate} />}
        {tab === "verbunden" && <RedVerbunden showToast={showToast} onNavigate={navigate} />}
        {tab === "digitaltwin" && <RedDigitalTwin showToast={showToast} onNavigate={navigate} />}

        {tab === "finance" && <FinanceOsOverview onNavigate={navigate} />}
        {tab === "finanzen" && <FinanzenView />}
        {tab === "investai" && <InvestAiView showToast={showToast} />}

        {tab === "knowledge" && <WissenView showToast={showToast} onNavigate={navigate} />}
        {tab === "wissen" && <WissenView showToast={showToast} onNavigate={navigate} />}

        {tab === "documents" && <DocumentsSpaceDashboard onNavigate={navigate} />}
        {tab === "dokumente" && <DokumenteView showToast={showToast} />}

        {tab === "projects" && <ProjectsSpaceDashboard onNavigate={navigate} />}
        {tab === "ziele" && <ZieleView showToast={showToast} />}
        {tab === "kalender" && <KalenderView showToast={showToast} />}
        {tab === "baustelle" && <BaustelleView showToast={showToast} />}

        {tab === "health" && <HealthSpaceDashboard onNavigate={navigate} />}
        {tab === "gesundheit" && <GesundheitView showToast={showToast} />}
        {tab === "gewohnheiten" && <GewohnheitenView showToast={showToast} />}
        {tab === "tagebuch" && <TagebuchView showToast={showToast} />}

        {tab === "alltag" && <AlltagSpaceDashboard onNavigate={navigate} />}

        {tab === "atlas" && <AtlasPage showToast={showToast} />}

        {tab === "council" && <CouncilOverview onNavigate={navigate} />}
        {tab === "redai" && <RedAiView showToast={showToast} />}

        {tab === "settings" && <WowEinstellungen showToast={showToast} />}
        {tab === "einstellungen" && <WowEinstellungen showToast={showToast} />}
        {tab === "passwort" && <PasswortView showToast={showToast} />}

        {tab === "buecher" && <BuecherView showToast={showToast} />}
        {tab === "einkaufsliste" && <EinkaufslisteView showToast={showToast} />}
        {tab === "kontakte" && <KontakteView showToast={showToast} />}
        {tab === "notfall" && <NotfallView showToast={showToast} />}
        {tab === "rezepte" && <RezepteView showToast={showToast} />}
        {tab === "auto" && <AutoView showToast={showToast} />}
        {tab === "erinnerungen" && <ErinnerungenView showToast={showToast} />}
        {/* Alt-Links: der frühere Bereich "Sprachen" lebt jetzt in RED Lexis */}
        {tab === "sprachen" && <LexisView showToast={showToast} onNavigate={navigate} />}
        {tab === "lexis" && <LexisView showToast={showToast} onNavigate={navigate} />}
        {tab === "realm" && <RedRealm showToast={showToast} onNavigate={navigate} />}
        {tab === "studio" && <RedStudio showToast={showToast} />}
        {tab === "statistik" && <StatistikView />}
        </Suspense>
      </MotionPage>
      <Toast message={message} />
      <GlobalShortcuts onNavigate={navigate} />
    </RedOsShell>
    </>
  );
}

export default App;
