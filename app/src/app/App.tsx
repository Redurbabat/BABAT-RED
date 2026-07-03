import { useEffect, useState } from "react";
import { HomeView } from "../features/home/components/HomeView";
import { FinanzenView } from "../features/finanzen/components/FinanzenView";
import { GewohnheitenView } from "../features/gewohnheiten/components/GewohnheitenView";
import { ZieleView } from "../features/ziele/components/ZieleView";
import { BuecherView } from "../features/buecher/components/BuecherView";
import { EinkaufslisteView } from "../features/einkaufsliste/components/EinkaufslisteView";
import { KontakteView } from "../features/kontakte/components/KontakteView";
import { NotfallView } from "../features/notfall/components/NotfallView";
import { TagebuchView } from "../features/tagebuch/components/TagebuchView";
import { DokumenteView } from "../features/dokumente/components/DokumenteView";
import { FlashcardsView } from "../features/flashcards/components/FlashcardsView";
import { RezepteView } from "../features/rezepte/components/RezepteView";
import { AutoView } from "../features/auto/components/AutoView";
import { ErinnerungenView } from "../features/erinnerungen/components/ErinnerungenView";
import { KalenderView } from "../features/kalender/components/KalenderView";
import { BaustelleView } from "../features/baustelle/components/BaustelleView";
import { GesundheitView } from "../features/gesundheit/components/GesundheitView";
import { SchuleView } from "../features/schule/components/SchuleView";
import { SprachenView } from "../features/sprachen/components/SprachenView";
import { ElektrikerView } from "../features/elektriker/components/ElektrikerView";
import { PasswortView } from "../features/passwort/components/PasswortView";
import { EinstellungenView } from "../features/einstellungen/components/EinstellungenView";
import { StatistikView } from "../features/statistik/components/StatistikView";
import { WissenView } from "../features/wissen/components/WissenView";
import { LernenView } from "../features/lernen/components/LernenView";
import { RedAiView } from "../features/agenten/components/RedAiView";
import { dailyBrainUpdate } from "../features/agenten/services/AutomationService";
import { dbStore } from "../database/store";
import { useToast } from "../hooks/useToast";
import { Toast } from "../components/Toast";
import { MotionPage } from "../components/motion/MotionShell";
import { RedOsDashboard } from "./RedOsDashboard";
import { FinanceCommandCenter, KnowledgeBrainCenter, LearningMissionControl, RedCouncilCommandCenter } from "./RedOsPhase3Spaces";
import { DocumentsSpaceDashboard, HealthSpaceDashboard, ProjectsSpaceDashboard, WardrobeSpaceDashboard } from "./RedOsSpaceDashboards";
import { RedOsShell } from "./RedOsShell";
import type { SpaceId, TabId } from "./redOsSpaces";
import { spaceFromTab } from "./redOsSpaces";
import { parseRedRoute, routeForSpace, routeForTab, writeRoute } from "./redOsRouter";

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
    "wardrobe",
    "council",
    "settings",
  ].includes(value ?? "");
}

function App() {
  const [tab, setTab] = useState<TabId>(() => {
    const route = parseRedRoute();
    if (route) return route.tab;
    const saved = localStorage.getItem(TAB_KEY);
    return isTabId(saved) ? saved : "dashboard";
  });
  const [space, setSpace] = useState<SpaceId>(() => {
    const route = parseRedRoute();
    if (route) return route.space;
    const saved = localStorage.getItem(SPACE_KEY);
    return isSpaceId(saved) ? saved : spaceFromTab(tab);
  });
  const { message, showToast } = useToast();

  useEffect(() => {
    dbStore.update(dailyBrainUpdate());
  }, []);

  useEffect(() => {
    const route = parseRedRoute();
    if (!route) {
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
    <RedOsShell activeSpace={space} activeTab={tab} onSpaceChange={changeSpace} onNavigate={navigate}>
      <MotionPage motionKey={tab}>
        {tab === "dashboard" && <RedOsDashboard onNavigate={navigate} onSpace={changeSpace} />}
        {tab === "home" && <HomeView onNavigate={(target) => navigate(target as TabId)} />}

        {tab === "learning" && <LearningMissionControl onNavigate={navigate} />}
        {tab === "lernen" && <LernenView showToast={showToast} />}
        {tab === "schule" && <SchuleView showToast={showToast} />}
        {tab === "elektriker" && <ElektrikerView showToast={showToast} />}
        {tab === "flashcards" && <FlashcardsView showToast={showToast} />}

        {tab === "finance" && <FinanceCommandCenter onNavigate={navigate} />}
        {tab === "finanzen" && <FinanzenView />}

        {tab === "knowledge" && <KnowledgeBrainCenter onNavigate={navigate} />}
        {tab === "wissen" && <WissenView showToast={showToast} />}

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

        {tab === "wardrobe" && <WardrobeSpaceDashboard />}

        {tab === "council" && <RedCouncilCommandCenter onNavigate={navigate} />}
        {tab === "redai" && <RedAiView showToast={showToast} />}

        {tab === "settings" && <EinstellungenView showToast={showToast} />}
        {tab === "einstellungen" && <EinstellungenView showToast={showToast} />}
        {tab === "passwort" && <PasswortView showToast={showToast} />}

        {tab === "buecher" && <BuecherView showToast={showToast} />}
        {tab === "einkaufsliste" && <EinkaufslisteView showToast={showToast} />}
        {tab === "kontakte" && <KontakteView showToast={showToast} />}
        {tab === "notfall" && <NotfallView showToast={showToast} />}
        {tab === "rezepte" && <RezepteView showToast={showToast} />}
        {tab === "auto" && <AutoView showToast={showToast} />}
        {tab === "erinnerungen" && <ErinnerungenView showToast={showToast} />}
        {tab === "sprachen" && <SprachenView showToast={showToast} />}
        {tab === "statistik" && <StatistikView />}
      </MotionPage>
      <Toast message={message} />
    </RedOsShell>
  );
}

export default App;
