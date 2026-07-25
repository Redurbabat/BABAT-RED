import type { TabId } from "../../../../app/redOsSpaces";

export type FitnessViewProps = {
  showToast: (message: string) => void;
  onNavigate: (tab: TabId) => void;
};
