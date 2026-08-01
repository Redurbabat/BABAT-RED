import { lazy, Suspense, useState } from "react";
import { useToast } from "../../../../hooks/useToast";
import { Toast } from "../../../../components/Toast";
import { useDB } from "../../../../hooks/useDB";
import { faelligeWiederkehrende } from "../services/WiederkehrendService";
import { sparplanFaellig } from "../services/SparzielService";
import { FinanceMotionCard } from "../../../../components/motion/PremiumMotionCards";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";

// Die fuenf Finanzbereiche sind eigenstaendige Arbeitsflaechen. Nur der
// geoeffnete Bereich wird geladen; Diagramme/Recharts gehoeren damit nicht
// mehr zum Buchungs-Startpfad.
const FinanzUebersicht = lazy(() => import("./FinanzUebersicht").then((m) => ({ default: m.FinanzUebersicht })));
const BuchungenTabelle = lazy(() => import("./BuchungenTabelle").then((m) => ({ default: m.BuchungenTabelle })));
const VermoegenPanel = lazy(() => import("./VermoegenPanel").then((m) => ({ default: m.VermoegenPanel })));
const BargeldZaehler = lazy(() => import("./BargeldZaehler").then((m) => ({ default: m.BargeldZaehler })));
const InvestitionenPanel = lazy(() => import("./InvestitionenPanel").then((m) => ({ default: m.InvestitionenPanel })));
const FinanzAnalyse = lazy(() => import("./FinanzAnalyse").then((m) => ({ default: m.FinanzAnalyse })));
const FinanzStatistik = lazy(() => import("./FinanzStatistik").then((m) => ({ default: m.FinanzStatistik })));
const FinanzAiAnalyse = lazy(() => import("./FinanzAiAnalyse").then((m) => ({ default: m.FinanzAiAnalyse })));
const KontenManager = lazy(() => import("./KontenManager").then((m) => ({ default: m.KontenManager })));
const WaehrungsRechner = lazy(() => import("./WaehrungsRechner").then((m) => ({ default: m.WaehrungsRechner })));
const CsvImport = lazy(() => import("./CsvImport").then((m) => ({ default: m.CsvImport })));
const FinanzExport = lazy(() => import("./FinanzExport").then((m) => ({ default: m.FinanzExport })));
const WiederkehrendManager = lazy(() => import("./WiederkehrendManager").then((m) => ({ default: m.WiederkehrendManager })));
const KategorieRegeln = lazy(() => import("./KategorieRegeln").then((m) => ({ default: m.KategorieRegeln })));
const SchuldenTracker = lazy(() => import("./SchuldenTracker").then((m) => ({ default: m.SchuldenTracker })));
const KreditTracker = lazy(() => import("./KreditTracker").then((m) => ({ default: m.KreditTracker })));
const SparzielTracker = lazy(() => import("./SparzielTracker").then((m) => ({ default: m.SparzielTracker })));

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

      <Suspense fallback={<div className="panel" role="status">Finanzbereich wird geladen …</div>}>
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
      </Suspense>

      <Toast message={message} />
    </div>
  );
}
