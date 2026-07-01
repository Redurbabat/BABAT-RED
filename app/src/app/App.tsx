import { useState } from "react";
import { HomeView } from "../features/home/components/HomeView";
import { FinanzenView } from "../features/finanzen/components/FinanzenView";
import { GewohnheitenView } from "../features/gewohnheiten/components/GewohnheitenView";
import { ZieleView } from "../features/ziele/components/ZieleView";
import { BuecherView } from "../features/buecher/components/BuecherView";
import { EinkaufslisteView } from "../features/einkaufsliste/components/EinkaufslisteView";
import { KontakteView } from "../features/kontakte/components/KontakteView";
import { NotfallView } from "../features/notfall/components/NotfallView";
import { TagebuchView } from "../features/tagebuch/components/TagebuchView";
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
import { useToast } from "../hooks/useToast";
import { Toast } from "../components/Toast";

const TABS = [
  { id: "home", label: "🏠 Home" },
  { id: "finanzen", label: "💰 Finanzen" },
  { id: "gewohnheiten", label: "🏅 Gewohnheiten" },
  { id: "ziele", label: "🎯 Ziele" },
  { id: "buecher", label: "📚 Bücher" },
  { id: "einkaufsliste", label: "🛒 Einkaufsliste" },
  { id: "kontakte", label: "👥 Kontakte" },
  { id: "notfall", label: "🚨 Notfall" },
  { id: "tagebuch", label: "📖 Tagebuch" },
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
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("home");
  const { message, showToast } = useToast();

  return (
    <div style={{ fontFamily: "sans-serif", padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{ fontWeight: tab === t.id ? 800 : 400 }}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "home" && <HomeView onNavigate={(t) => setTab(t as (typeof TABS)[number]["id"])} />}
      {tab === "finanzen" && <FinanzenView />}
      {tab === "gewohnheiten" && <GewohnheitenView showToast={showToast} />}
      {tab === "ziele" && <ZieleView showToast={showToast} />}
      {tab === "buecher" && <BuecherView showToast={showToast} />}
      {tab === "einkaufsliste" && <EinkaufslisteView showToast={showToast} />}
      {tab === "kontakte" && <KontakteView showToast={showToast} />}
      {tab === "notfall" && <NotfallView showToast={showToast} />}
      {tab === "tagebuch" && <TagebuchView showToast={showToast} />}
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
      <Toast message={message} />
    </div>
  );
}

export default App;
