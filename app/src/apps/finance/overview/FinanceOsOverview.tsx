import { ChartNoAxesCombined, CircleDollarSign, Landmark, NotebookTabs, WalletCards } from "lucide-react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { computeHome } from "../../home/home/services/HomeService";
import { SchnellAusgabe } from "../finanzen/components/SchnellAusgabe";
import { FinanzMonatsChart } from "../finanzen/components/FinanzMonatsChart";
import { WowOverview } from "../../../components/wow/WowOverview";

export function FinanceOsOverview({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const [db] = useDB();
  const home = computeHome(db);
  const income = db.finanzen.eintraege.filter((entry) => entry.typ === "ein").reduce((sum, entry) => sum + entry.betrag, 0);
  const expenses = db.finanzen.eintraege.filter((entry) => entry.typ === "aus").reduce((sum, entry) => sum + entry.betrag, 0);

  return (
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
  );
}
