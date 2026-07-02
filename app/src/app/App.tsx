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
import { CouncilOverview, FinanceOsOverview, LearningOsOverview, MockSpaceOverview, RedOsDashboard } from "./RedOsDashboard";
import { RedOsShell } from "./RedOsShell";
import type { SpaceId, TabId } from "./redOsSpaces";
import { getSpace, spaceFromTab } from "./redOsSpaces";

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
    const saved = localStorage.getItem(TAB_KEY);
    return isTabId(saved) ? saved : "dashboard";
  });
  const [space, setSpace] = useState<SpaceId>(() => {
    const saved = localStorage.getItem(SPACE_KEY);
    return isSpaceId(saved) ? saved : spaceFromTab(tab);
  });
  const { message, showToast } = useToast();

  useEffect(() => {
    dbStore.update(dailyBrainUpdate());
  }, []);

  useEffect(() => {
    localStorage.setItem(TAB_KEY, tab);
    localStorage.setItem(SPACE_KEY, space);
  }, [tab, space]);

  const navigate = (nextTab: TabId) => {
    setTab(nextTab);
    setSpace(spaceFromTab(nextTab));
  };

  const changeSpace = (nextSpace: SpaceId) => {
    const next = getSpace(nextSpace);
    setSpace(nextSpace);
    setTab(next.tab);
  };

  return (
    <RedOsShell activeSpace={space} activeTab={tab} onSpaceChange={changeSpace} onNavigate={navigate}>
      <MotionPage motionKey={tab}>
        {tab === "dashboard" && <RedOsDashboard onNavigate={navigate} onSpace={changeSpace} />}
        {tab === "home" && <HomeView onNavigate={(target) => navigate(target as TabId)} />}

        {tab === "learning" && <LearningOsOverview onNavigate={navigate} />}
        {tab === "lernen" && <LernenView showToast={showToast} />}
        {tab === "schule" && <SchuleView showToast={showToast} />}
        {tab === "elektriker" && <ElektrikerView showToast={showToast} />}
        {tab === "flashcards" && <FlashcardsView showToast={showToast} />}

        {tab === "finance" && <FinanceOsOverview onNavigate={navigate} />}
        {tab === "finanzen" && <FinanzenView />}

        {tab === "knowledge" && <WissenView showToast={showToast} />}
        {tab === "wissen" && <WissenView showToast={showToast} />}

        {tab === "documents" && <Dokus showToast={showToast} />}
        {tab === "dokumente" && <DokumenteView showToast={showToast} />}

        {tab === "projects" && (
          <MockSpaceOverview title="Projects" subtitle="Projekt-Cockpit für BABAT RED, Ziele, Termine und Baustellen. Erste Version mit bestehenden Modulen verbunden.">
            <button onClick={() => navigate("ziele")}>Ziele</button>
            <button onClick={() => navigate("kalender")}>Kalender</button>
            <button onClick={() => navigate("baustelle")}>Baustelle</button>
          </MockSpaceOverview>
        )}
        {tab === "ziele" && <ZieleView showToast={showToast} />}
        {tab === "kalender" && <KalenderView showToast={showToast} />}
        {tab === "baustelle" && <BaustelleView showToast={showToast} />}

        {tab === "health" && (
          <MockSpaceOverview title="Health" subtitle="Gesundheit, Gewohnheiten und Tagebuch bleiben als stabile Module verfügbar.">
            <button onClick={() => navigate("gesundheit")}>Gesundheit</button>
            <button onClick={() => navigate("gewohnheiten")}>Gewohnheiten</button>
            <button onClick={() => navigate("tagebuch")}>Tagebuch</button>
          </MockSpaceOverview>
        )}
        {tab === "gesundheit" && <GesundheitView showToast={showToast} />}
        {tab === "gewohnheiten" && <GewohnheitenView showToast={showToast} />}
        {tab === "tagebuch" && <TagebuchView showToast={showToast} />}

        {tab === "wardrobe" && (
          <MockSpaceOverview title="Wardrobe" subtitle="Mockup-Space für Kleidung, Stil und Inventar. Noch ohne echte Datenfunktionen." />
        )}

        {tab === "council" && <CouncilOverview />}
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

function Dokus({ showToast }: { showToast: (msg: string) => void }) {
  return (
    <MockSpaceOverview title="Documents" subtitle="Dokumenten-Space mit bestehender Dokumentenverwaltung und späteren Vorlagen.">
      <DokumenteView showToast={showToast} />
    </MockSpaceOverview>
  );
}

export default App;
