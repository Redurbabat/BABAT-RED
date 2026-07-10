import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import type { Mode } from "./panels/types";
import { Dashboard } from "./panels/Dashboard";
import { Theorie, ThemaDetail } from "./panels/Theorie";
import { Berechnungen } from "./panels/Berechnungen";
import { Formeltrainer } from "./panels/Formeltrainer";
import { Simulator } from "./panels/Simulator";
import { Werkzeuge } from "./panels/Werkzeuge";
import { Vorschriften } from "./panels/Vorschriften";
import { Pruefungen } from "./panels/Pruefungen";
import { Statistiken } from "./panels/Statistiken";
import { ThemenQuiz } from "./panels/ThemenQuiz";

/* ============================================================
 * ⚡ Elektriker — Lernzentrum. Router über die Modi; die einzelnen
 * Panels leben je in einer eigenen Datei unter components/panels/
 * (Architektur Phase 6: aus einer 769-Zeilen-Datei aufgeteilt).
 * ============================================================ */

export function ElektrikerView({ showToast }: { showToast: (msg: string) => void }) {
  const [mode, setMode] = useState<Mode>("dashboard");
  const [themaId, setThemaId] = useState<string | null>(null);

  const openThema = (id: string) => {
    setThemaId(id);
    setMode("thema");
  };

  return (
    <div className="wow-view">
      <AuroraBackground accent="#67e8f9" />
      {mode === "dashboard" && <Dashboard onGo={setMode} />}
      {mode === "theorie" && <Theorie onZurueck={() => setMode("dashboard")} onOpen={openThema} />}
      {mode === "thema" && themaId && <ThemaDetail themaId={themaId} showToast={showToast} onZurueck={() => setMode("theorie")} onQuiz={() => setMode("themenquiz")} />}
      {mode === "themenquiz" && themaId && <ThemenQuiz themaId={themaId} showToast={showToast} onZurueck={() => setMode("thema")} />}
      {mode === "berechnungen" && <Berechnungen onZurueck={() => setMode("dashboard")} />}
      {mode === "formeltrainer" && <Formeltrainer onZurueck={() => setMode("dashboard")} />}
      {mode === "simulator" && <Simulator onZurueck={() => setMode("dashboard")} />}
      {mode === "werkzeuge" && <Werkzeuge onZurueck={() => setMode("dashboard")} />}
      {mode === "vorschriften" && <Vorschriften onZurueck={() => setMode("dashboard")} />}
      {mode === "pruefungen" && <Pruefungen onZurueck={() => setMode("dashboard")} />}
      {mode === "statistiken" && <Statistiken onZurueck={() => setMode("dashboard")} onThema={() => setMode("theorie")} />}
    </div>
  );
}
