import { useToast } from "../../../../hooks/useToast";
import { Toast } from "../../../../components/Toast";
import { FinanzUebersicht } from "./FinanzUebersicht";
import { VermoegenPanel } from "./VermoegenPanel";
import { FinanzAnalyse } from "./FinanzAnalyse";
import { FinanzStatistik } from "./FinanzStatistik";
import { FinanzAiAnalyse } from "./FinanzAiAnalyse";
import { KontenManager } from "./KontenManager";
import { CsvImport } from "./CsvImport";
import { FinanzExport } from "./FinanzExport";
import { WiederkehrendManager } from "./WiederkehrendManager";
import { KategorieRegeln } from "./KategorieRegeln";
import { SchuldenTracker } from "./SchuldenTracker";
import { KreditTracker } from "./KreditTracker";
import { SparzielTracker } from "./SparzielTracker";
import { FinanceMotionCard } from "../../../../components/motion/PremiumMotionCards";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";

export function FinanzenView() {
  const { message, showToast } = useToast();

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
      <VermoegenPanel />
      <KontenManager showToast={showToast} />
      <FinanzUebersicht showToast={showToast} />
      <FinanzAnalyse />
      <FinanzStatistik />
      <FinanzAiAnalyse showToast={showToast} />
      <CsvImport showToast={showToast} />
      <FinanzExport showToast={showToast} />
      <WiederkehrendManager showToast={showToast} />
      <KategorieRegeln showToast={showToast} />
      <SchuldenTracker showToast={showToast} />
      <KreditTracker showToast={showToast} />
      <SparzielTracker showToast={showToast} />
      <Toast message={message} />
    </div>
  );
}
