import type { TabId } from "../../../../app/redOsSpaces";
import {
  routeForTab,
  writeRoute,
} from "../../../../app/redOsRouter";
import type { ErnaehrungAnsicht } from "../../ernaehrung/services/ErnaehrungNavigation";
import type { FitnessViewProps } from "./FitnessViewProps";

export type FitnessInfoCardProps = FitnessViewProps & {
  icon: string;
  title: string;
  text: string;
  target?: TabId;
  cta?: string;
  ernaehrungAnsicht?: ErnaehrungAnsicht;
};

export function FitnessInfoCard({
  icon,
  title,
  text,
  target,
  cta,
  ernaehrungAnsicht,
  onNavigate,
}: FitnessInfoCardProps) {
  return (
    <article className="wow-card red-fitness-card red-fitness-empty">
      <span className="red-fitness-empty-icon" aria-hidden="true">{icon}</span>
      <div>
        <p className="red-fitness-eyebrow">RED Fitness</p>
        <h2 id="fitness-view-heading">{title}</h2>
        <p>{text}</p>
      </div>
      {target && (
        <button
          className="wow-btn primary"
          onClick={() => {
            onNavigate(target);
            if (target === "ernaehrung" && ernaehrungAnsicht) {
              writeRoute(routeForTab(target, [ernaehrungAnsicht]), true);
            }
          }}
        >
          {cta ?? "Bereich öffnen"} <span aria-hidden="true">→</span>
        </button>
      )}
    </article>
  );
}
