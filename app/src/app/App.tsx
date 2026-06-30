import { useState } from "react";
import { FinanzenView } from "../features/finanzen/components/FinanzenView";
import { GewohnheitenView } from "../features/gewohnheiten/components/GewohnheitenView";
import { ZieleView } from "../features/ziele/components/ZieleView";
import { BuecherView } from "../features/buecher/components/BuecherView";
import { EinkaufslisteView } from "../features/einkaufsliste/components/EinkaufslisteView";
import { KontakteView } from "../features/kontakte/components/KontakteView";
import { NotfallView } from "../features/notfall/components/NotfallView";
import { TagebuchView } from "../features/tagebuch/components/TagebuchView";
import { useToast } from "../hooks/useToast";
import { Toast } from "../components/Toast";

const TABS = [
  { id: "finanzen", label: "💰 Finanzen" },
  { id: "gewohnheiten", label: "🏅 Gewohnheiten" },
  { id: "ziele", label: "🎯 Ziele" },
  { id: "buecher", label: "📚 Bücher" },
  { id: "einkaufsliste", label: "🛒 Einkaufsliste" },
  { id: "kontakte", label: "👥 Kontakte" },
  { id: "notfall", label: "🚨 Notfall" },
  { id: "tagebuch", label: "📖 Tagebuch" },
] as const;

function App() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("finanzen");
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
      {tab === "finanzen" && <FinanzenView />}
      {tab === "gewohnheiten" && <GewohnheitenView showToast={showToast} />}
      {tab === "ziele" && <ZieleView showToast={showToast} />}
      {tab === "buecher" && <BuecherView showToast={showToast} />}
      {tab === "einkaufsliste" && <EinkaufslisteView showToast={showToast} />}
      {tab === "kontakte" && <KontakteView showToast={showToast} />}
      {tab === "notfall" && <NotfallView showToast={showToast} />}
      {tab === "tagebuch" && <TagebuchView showToast={showToast} />}
      <Toast message={message} />
    </div>
  );
}

export default App;
