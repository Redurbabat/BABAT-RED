import { useToast } from "../../../hooks/useToast";
import { Toast } from "../../../components/Toast";
import { FinanzUebersicht } from "./FinanzUebersicht";
import { FinanzAnalyse } from "./FinanzAnalyse";
import { CsvImport } from "./CsvImport";
import { SchuldenTracker } from "./SchuldenTracker";
import { SparzielTracker } from "./SparzielTracker";
import { FinanceMotionMockup } from "../../../components/motion/PremiumMotionMockups";

export function FinanzenView() {
  const { message, showToast } = useToast();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <h1>Finanzen</h1>
      <FinanceMotionMockup />
      <FinanzUebersicht showToast={showToast} />
      <FinanzAnalyse />
      <CsvImport showToast={showToast} />
      <SchuldenTracker showToast={showToast} />
      <SparzielTracker showToast={showToast} />
      <Toast message={message} />
    </div>
  );
}
