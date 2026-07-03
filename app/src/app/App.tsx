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
import { NexusView } from "../features/nexus/components/NexusView";
import { dailyBrainUpdate } from "../features/agenten/services/AutomationService";
import { dbStore } from "../database/store";
import { useToast } from "../hooks/useToast";
import { Toast } from "../components/Toast";
import { MotionNavButton, MotionPage, SpaceSwitchPulse } from "../components/motion/MotionShell";

const TABS = [
  { id: "nexus", label: "🌌 Nexus" },
  { id: "home", label: "🏠 Home" },
  { id: "wissen", label: "🧠 Wissen" },
  { id: "lernen", label: "🎒 Lernen" },
  { id: "redai", label: "🤖 RED AI" },
  { id: "finanzen", label: "💰 Finanzen" },
  { id: "gewohnheiten", label: "🏅 Gewohnheiten" },
  { id: "ziele", label: "🎯 Ziele" },
  { id: "buecher", label: "📚 Bücher" },
  { id: "einkaufsliste", label: "🛒 Einkaufsliste" },
  { id: "kontakte", label: "👥 Kontakte" },
  { id: "notfall", label: "🚨 Notfall" },
  { id: "tagebuch", label: "📖 Tagebuch" },
  { id: "dokumente", label: "📄 Dokumente" },
  { id: "flashcards", label: "🃏 Lernkarten" },
  { id: "rezepte", label: "🍳 Rezepte" },
  { id: "auto", label: "🚗 Auto" },
  { id: "erinnerungen", label: "🔔 Erinnerungen" },
  { id: "kalender", label: "📅 Kalender" },
  { id: "baustelle", label: "🚧 Baustelle" },
  { id: "gesundheit", label: "💪 Gesundheit" },
  { id: "schule", label: "🎓 Schule" },
  { id: "sprachen", label: "🗣️ Sprachen" },
  { id: "elektriker", label: "⚡ Elektriker" },
  { id: "passwort", label: "🔑 Passwort-Tresor" },
  { id: "einstellungen", label: "⚙️ Einstellungen" },
  { id: "statistik", label: "📊 Statistik" },
] as const;

function App() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("nexus");
  const { message, showToast } = useToast();
  const activeTab = TABS.find((t) => t.id === tab);

  // RED OS: Daily Brain Update — 1x pro Tag beim App-Start (siehe AutomationService)
  useEffect(() => {
    dbStore.update(dailyBrainUpdate());
  }, []);

  return (
    <div className="shell">
      <nav className="sidebar" aria-label="Bereiche">
        <div className="brand">BABAT <span>RED</span></div>
        {TABS.map((t) => {
          const sp = t.label.indexOf(" ");
          const ico = t.label.slice(0, sp);
          const lbl = t.label.slice(sp + 1);
          return (
            <MotionNavButton
              key={t.id}
              className={`nav-item${tab === t.id ? " active" : ""}`}
              onClick={() => setTab(t.id)}
            >
              <span className="ico">{ico}</span>
              <span className="lbl">{lbl}</span>
            </MotionNavButton>
          );
        })}
      </nav>
      <main className="content">
      <SpaceSwitchPulse activeLabel={activeTab?.label ?? "BABAT RED"} />
      <MotionPage motionKey={tab}>
        {tab === "nexus" && <NexusView onNavigate={(t) => setTab(t as (typeof TABS)[number]["id"])} showToast={showToast} />}
        {tab === "wissen" && <WissenView showToast={showToast} />}
        {tab === "lernen" && <LernenView showToast={showToast} />}
        {tab === "redai" && <RedAiView showToast={showToast} />}
        {tab === "home" && <HomeView onNavigate={(t) => setTab(t as (typeof TABS)[number]["id"])} />}
        {tab === "finanzen" && <FinanzenView />}
        {tab === "gewohnheiten" && <GewohnheitenView showToast={showToast} />}
        {tab === "ziele" && <ZieleView showToast={showToast} />}
        {tab === "buecher" && <BuecherView showToast={showToast} />}
        {tab === "einkaufsliste" && <EinkaufslisteView showToast={showToast} />}
        {tab === "kontakte" && <KontakteView showToast={showToast} />}
        {tab === "notfall" && <NotfallView showToast={showToast} />}
        {tab === "tagebuch" && <TagebuchView showToast={showToast} />}
        {tab === "dokumente" && <DokumenteView showToast={showToast} />}
        {tab === "flashcards" && <FlashcardsView showToast={showToast} />}
        {tab === "rezepte" && <RezepteView showToast={showToast} />}
        {tab === "auto" && <AutoView showToast={showToast} />}
        {tab === "erinnerungen" && <ErinnerungenView showToast={showToast} />}
        {tab === "kalender" && <KalenderView showToast={showToast} />}
        {tab === "baustelle" && <BaustelleView showToast={showToast} />}
        {tab === "gesundheit" && <GesundheitView showToast={showToast} />}
        {tab === "schule" && <SchuleView showToast={showToast} />}
        {tab === "sprachen" && <SprachenView showToast={showToast} />}
        {tab === "elektriker" && <ElektrikerView showToast={showToast} />}
        {tab === "passwort" && <PasswortView showToast={showToast} />}
        {tab === "einstellungen" && <EinstellungenView showToast={showToast} />}
        {tab === "statistik" && <StatistikView />}
      </MotionPage>
      <Toast message={message} />
      </main>
    </div>
  );
}

export default App;
