import { useState } from "react";
import { useToast } from "../../../../hooks/useToast";
import { Toast } from "../../../../components/Toast";
import { useDB } from "../../../../hooks/useDB";
import { FinanzUebersicht } from "./FinanzUebersicht";
import { BuchungenTabelle } from "./BuchungenTabelle";
import { VermoegenPanel } from "./VermoegenPanel";
import { BargeldZaehler } from "./BargeldZaehler";
import { InvestitionenPanel } from "./InvestitionenPanel";
import { FinanzAnalyse } from "./FinanzAnalyse";
import { FinanzStatistik } from "./FinanzStatistik";
import { FinanzAiAnalyse } from "./FinanzAiAnalyse";
import { KontenManager } from "./KontenManager";
import { WaehrungsRechner } from "./WaehrungsRechner";
import { CsvImport } from "./CsvImport";
import { FinanzExport } from "./FinanzExport";
import { WiederkehrendManager } from "./WiederkehrendManager";
import { KategorieRegeln } from "./KategorieRegeln";
import { SchuldenTracker } from "./SchuldenTracker";
import { KreditTracker } from "./KreditTracker";
import { SparzielTracker } from "./SparzielTracker";
import { faelligeWiederkehrende } from "../services/WiederkehrendService";
import { sparplanFaellig } from "../services/SparzielService";
import { FinanceMotionCard } from "../../../../components/motion/PremiumMotionCards";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";

/* Interne Bereichs-Navigation (Muster RedBudget-Modus-Chips): die View war
 * ein Stapel aus 13 Panels — auf dem Handy kaum navigierbar. Komponenten
 * bleiben unverändert, nur die Gruppierung ist neu. */
type Bereich = "buchungen" | "tabelle" | "planung" | "vermoegen" | "analyse";

export function FinanzenView() {
  const { message, showToast } = useToast();
  const [db] = useDB();
  const [bereich, setBereich] = useState<Bereich>("buchungen");

  // Fällig-Badge für Planung: offene wiederkehrende Posten + offene Sparplan-Raten
  const faellig =
    faelligeWiederkehrende(db).length +
    (db.finanzenExtra.sparZiele || []).filter((z) => sparplanFaellig(z)).length;

  const BEREICHE: [Bereich, string][] = [
    ["buchungen", "📒 Buchungen"],
    ["tabelle", "📋 Tabelle"],
    ["planung", faellig > 0 ? `🗓 Planung (⏰${faellig})` : "🗓 Planung"],
    ["vermoegen", "💎 Vermögen"],
    ["analyse", "📊 Analyse"],
  ];

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#e8b339" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Finance · Cashflow Cockpit</p>
          <h1>CHF Finanzen</h1>
          <p>Budget, Konten, Buchungen, Schulden und Sparziele — mit Import und Analyse.</p>
        </div>
        <FinanceMotionCard />
      </section>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {BEREICHE.map(([b, label]) => (
          <button
            key={b}
            className={bereich === b ? "wow-btn" : "wow-chip"}
            style={bereich === b ? { fontWeight: 700 } : undefined}
            onClick={() => setBereich(b)}
          >
            {label}
          </button>
        ))}
      </div>

      {bereich === "buchungen" && (
        <>
          <FinanzUebersicht showToast={showToast} />
          <CsvImport showToast={showToast} />
          <FinanzExport showToast={showToast} />
          <KategorieRegeln showToast={showToast} />
        </>
      )}

      {bereich === "tabelle" && <BuchungenTabelle />}

      {bereich === "planung" && (
        <>
          <WiederkehrendManager showToast={showToast} />
          <SparzielTracker showToast={showToast} />
          <KreditTracker showToast={showToast} />
          <SchuldenTracker showToast={showToast} />
        </>
      )}

      {bereich === "vermoegen" && (
        <>
          <VermoegenPanel />
          <InvestitionenPanel />
          <BargeldZaehler />
          <KontenManager showToast={showToast} />
          <WaehrungsRechner />
        </>
      )}

      {bereich === "analyse" && (
        <>
          <FinanzAnalyse />
          <FinanzStatistik />
          <FinanzAiAnalyse showToast={showToast} />
        </>
      )}

      <Toast message={message} />
    </div>
  );
}
