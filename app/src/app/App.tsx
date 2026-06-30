import { useState } from "react";
import { FinanzenView } from "../features/finanzen/components/FinanzenView";
import { GewohnheitenView } from "../features/gewohnheiten/components/GewohnheitenView";
import { useToast } from "../hooks/useToast";
import { Toast } from "../components/Toast";

const TABS = [
  { id: "finanzen", label: "💰 Finanzen" },
  { id: "gewohnheiten", label: "🏅 Gewohnheiten" },
] as const;

function App() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("finanzen");
  const { message, showToast } = useToast();

  return (
    <div style={{ fontFamily: "sans-serif", padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", gap: 8 }}>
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
      <Toast message={message} />
    </div>
  );
}

export default App;
