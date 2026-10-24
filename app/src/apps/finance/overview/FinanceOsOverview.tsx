import { ChartNoAxesCombined, CircleDollarSign, Landmark, NotebookTabs, WalletCards, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { computeHome } from "../../home/home/services/HomeService";
import { SchnellAusgabe } from "../finanzen/components/SchnellAusgabe";
import { FinanzMonatsChart } from "../finanzen/components/FinanzMonatsChart";
import { WowOverview } from "../../../components/wow/WowOverview";
import { RedPage, RedPageGrid, RedPageMetric, RedPageSection } from "../../../components/standard/RedPage";
import { RedDisclosure } from "../../../components/standard/RedDisclosure";
import "../../../app/shell/red-domain-views.css";

export function FinanceOsOverview({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const [db] = useDB();
  const [spatial, setSpatial] = useState(false);
  const home = computeHome(db);
  const income = db.finanzen.eintraege.filter((entry) => entry.typ === "ein").reduce((sum, entry) => sum + entry.betrag, 0);
  const expenses = db.finanzen.eintraege.filter((entry) => entry.typ === "aus").reduce((sum, entry) => sum + entry.betrag, 0);

  if (!spatial) return (
    <div className="red-domain-calm red-finance-calm">
      <RedPage variant="overview" appearance="premium" kicker="Finanzen & Budget"
        title="Deine Finanzen" lead="Buchungen, Budgets und Monatsentwicklung an einem Ort."
        actions={<button type="button" className="red-domain-spatial-toggle" onClick={() => setSpatial(true)}>Raumansicht</button>}>
        <RedPageSection title="Finanzüberblick">
          <RedPageGrid min="180px">
            <RedPageMetric label="Bilanz des Monats" value={`${home.monat.bilanz.toFixed(0)} CHF`}
              hint="Aktueller Monat" onClick={() => onNavigate("finanzen")} />
            <RedPageMetric label="Erfasste Einnahmen" value={`${income.toFixed(0)} CHF`}
              hint="Alle Buchungen" onClick={() => onNavigate("finanzen")} />
            <RedPageMetric label="Erfasste Ausgaben" value={`${expenses.toFixed(0)} CHF`}
              hint="Alle Buchungen" onClick={() => onNavigate("finanzen")} />
          </RedPageGrid>
        </RedPageSection>
        <nav className="red-domain-shortcuts" aria-label="Finanzbereiche">
          {([
            { tab: "finanzen" as const, label: "Konten & Buchungen", info: "Transaktionen und Cashflow", Icon: WalletCards },
            { tab: "budget" as const, label: "Budget", info: "Monatsplanung und Limits", Icon: CircleDollarSign },
            { tab: "investai" as const, label: "Invest AI", info: "Portfolio und Szenarien", Icon: ChartNoAxesCombined },
            { tab: "tradingjournal" as const, label: "Trading Journal", info: "Entscheidungen nachvollziehen", Icon: NotebookTabs },
          ]).map(({ tab, label, info, Icon }) => (
            <button type="button" key={tab} onClick={() => onNavigate(tab)}>
              <Icon size={21} aria-hidden="true" />
              <span><strong>{label}</strong><small>{info}</small></span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </button>
          ))}
        </nav>
        <RedPageSection title="Schnellausgabe">
          <div className="red-domain-finance-capture"><SchnellAusgabe /></div>
        </RedPageSection>
        <RedDisclosure title="Monatsverlauf" hint="Diagramm und Buchungstrends anzeigen">
          <FinanzMonatsChart db={db} />
        </RedDisclosure>
      </RedPage>
    </div>
  );

  return (
    <div className="red-domain-spatial">
    <button type="button" className="red-domain-spatial-toggle" onClick={() => setSpatial(false)}>Zur Finanzübersicht</button>
    <WowOverview
      eyebrow="FINANZEN"
      title="Finanzen steuern"
      subtitle="Monatsbilanz, Budgets und Investment-Entscheidungen in einem ruhigen, lokalen Finanzsystem."
      accent="#6fa999"
      domainId="finance"
      statusText="Finanzdaten lokal verbunden"
      onNavigate={(tab) => onNavigate(tab as TabId)}
      actions={[
        { label: "Finance öffnen", tab: "finanzen", primary: true, icon: WalletCards },
        { label: "Invest AI", tab: "investai", icon: ChartNoAxesCombined },
        { label: "Budget prüfen", tab: "budget", icon: CircleDollarSign },
      ]}
      stats={[
        { label: "Bilanz", value: `${home.monat.bilanz.toFixed(0)} CHF`, detail: "Aktueller Monat", accent: home.monat.bilanz >= 0 ? "#34d399" : "#e5534b", icon: Landmark, tab: "finanzen" },
        { label: "Einnahmen", value: `${income.toFixed(0)} CHF`, detail: "Erfasste Einnahmen", accent: "#8fa5ae", icon: ChartNoAxesCombined, tab: "finanzen" },
        { label: "Ausgaben", value: `${expenses.toFixed(0)} CHF`, detail: "Erfasste Ausgaben", accent: "#fbbf24", icon: CircleDollarSign, tab: "finanzen" },
      ]}
      modules={[
        { label: "Finanzen", detail: "Konten, Cashflow und Buchungen", tab: "finanzen", accent: "#34d399", icon: WalletCards },
        { label: "Budget", detail: "Limits und Monatsplanung", tab: "budget", accent: "#fbbf24", icon: CircleDollarSign },
        { label: "Invest AI", detail: "Portfolio und Szenarien", tab: "investai", accent: "#8fa5ae", icon: ChartNoAxesCombined },
        { label: "Trading Journal", detail: "Entscheidungen nachvollziehen", tab: "tradingjournal", accent: "#f2a7ab", icon: NotebookTabs },
      ]}
    >
      <SchnellAusgabe />
      <FinanzMonatsChart db={db} />
    </WowOverview>
    </div>
  );
}
