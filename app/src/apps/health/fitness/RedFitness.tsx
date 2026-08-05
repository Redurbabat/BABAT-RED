import {
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent as ReactKeyboardEvent,
  type LazyExoticComponent,
} from "react";
import type { TabId } from "../../../app/redOsSpaces";
import {
  RED_ROUTE_CHANGE_EVENT,
  parseRedRoute,
  routeForTab,
  routeHash,
  writeRoute,
} from "../../../app/redOsRouter";
import { ViewErrorBoundary } from "../../../components/ViewErrorBoundary";
import { ViewLoader } from "../../../components/ViewLoader";
import {
  FITNESS_VIEWS,
  fitnessViewAusPfad,
  fitnessViewMeta,
  fitnessViewPfad,
  leseFitnessView,
  merkeFitnessView,
  type FitnessViewId,
} from "./fitnessNavigation";
import type { FitnessViewProps } from "./views/FitnessViewProps";
import "./RedFitness.css";

const FitnessHeuteView = lazy(() => import("./views/FitnessHeuteView"));
const FitnessSettingsView = lazy(() => import("./views/FitnessSettingsView"));

const ErnaehrungView = lazy(() => import("./views/FitnessErnaehrungView"));
const PlanView = lazy(() => import("./views/FitnessPlanView"));
const RezepteView = lazy(() => import("./views/FitnessRezepteView"));
const EinkaufView = lazy(() => import("./views/FitnessEinkaufView"));
const VorratView = lazy(() => import("./views/FitnessVorratView"));
const PrepView = lazy(() => import("./views/FitnessPrepView"));
const FortschrittView = lazy(() => import("./views/FitnessFortschrittView"));
const TrainingView = lazy(() => import("./views/FitnessTrainingView"));

const VIEW_COMPONENTS: Record<
  FitnessViewId,
  LazyExoticComponent<ComponentType<FitnessViewProps>>
> = {
  heute: FitnessHeuteView,
  ernaehrung: ErnaehrungView,
  plan: PlanView,
  rezepte: RezepteView,
  einkauf: EinkaufView,
  vorrat: VorratView,
  prep: PrepView,
  fortschritt: FortschrittView,
  training: TrainingView,
  settings: FitnessSettingsView,
};

const MOBILE_PRIMARY_VIEWS: FitnessViewId[] = [
  "heute",
  "plan",
  "einkauf",
  "fortschritt",
];

type RedFitnessProps = {
  showToast: (message: string) => void;
  onNavigate: (tab: TabId) => void;
};

function aktuelleFitnessView(): FitnessViewId {
  const route = parseRedRoute();
  if (route?.tab !== "fitness") return leseFitnessView();
  return fitnessViewAusPfad(route.path, leseFitnessView()).view;
}

export function RedFitness({ showToast, onNavigate }: RedFitnessProps) {
  const [ansicht, setAnsicht] = useState<FitnessViewId>(aktuelleFitnessView);
  const [mehrOffen, setMehrOffen] = useState(false);
  const desktopTabs = useRef<Array<HTMLButtonElement | null>>([]);
  const mehrButton = useRef<HTMLButtonElement>(null);
  const mehrDialog = useRef<HTMLDivElement>(null);
  const viewPanel = useRef<HTMLElement>(null);
  const ActiveView = VIEW_COMPONENTS[ansicht];
  const aktiveMeta = fitnessViewMeta(ansicht);
  const mehrAktiv = fitnessViewMeta(ansicht).gruppe === "mehr";

  useEffect(() => {
    const synchronisiere = () => {
      setMehrOffen(false);
      const route = parseRedRoute();
      if (route?.tab !== "fitness") return;
      const aufloesung = fitnessViewAusPfad(route.path, leseFitnessView());
      setAnsicht(aufloesung.view);
      merkeFitnessView(aufloesung.view);
      const canonical = routeForTab("fitness", fitnessViewPfad(aufloesung.view));
      if (!aufloesung.kanonisch || routeHash(route) !== routeHash(canonical)) {
        writeRoute(canonical, true);
      }
    };

    window.addEventListener("hashchange", synchronisiere);
    window.addEventListener("popstate", synchronisiere);
    window.addEventListener(RED_ROUTE_CHANGE_EVENT, synchronisiere);
    synchronisiere();
    return () => {
      window.removeEventListener("hashchange", synchronisiere);
      window.removeEventListener("popstate", synchronisiere);
      window.removeEventListener(RED_ROUTE_CHANGE_EVENT, synchronisiere);
    };
  }, []);

  useEffect(() => {
    if (!mehrOffen) return;
    const erstesElement = mehrDialog.current?.querySelector<HTMLButtonElement>("button");
    erstesElement?.focus();
  }, [mehrOffen]);

  const waehleAnsicht = (view: FitnessViewId, fokusInhalt = true) => {
    setAnsicht(view);
    merkeFitnessView(view);
    setMehrOffen(false);
    writeRoute(routeForTab("fitness", fitnessViewPfad(view)));
    if (fokusInhalt) {
      window.requestAnimationFrame(() => viewPanel.current?.focus());
    }
  };

  const desktopKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % FITNESS_VIEWS.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + FITNESS_VIEWS.length) % FITNESS_VIEWS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = FITNESS_VIEWS.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    const view = FITNESS_VIEWS[nextIndex];
    waehleAnsicht(view.id, false);
    desktopTabs.current[nextIndex]?.focus();
  };

  const dialogKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    event.stopPropagation();
    if (event.key === "Escape") {
      event.preventDefault();
      setMehrOffen(false);
      mehrButton.current?.focus();
      return;
    }
    if (event.key !== "Tab") return;
    const buttons = [...(mehrDialog.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
    if (!buttons.length) return;
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div className="red-fitness">
      <header className="red-fitness-hero">
        <div>
          <p className="red-fitness-eyebrow">Health · Fitness</p>
          <h1>RED Fitness</h1>
          <p>
            Ernährung, Meal Prep, Fortschritt und Training – verbunden in deiner
            privaten Health-Welt.
          </p>
        </div>
        <span className="red-fitness-current">
          <span aria-hidden="true">{aktiveMeta.icon}</span>
          {aktiveMeta.label}
        </span>
      </header>

      <nav
        className="red-fitness-desktop-nav"
        role="tablist"
        aria-label="Fitness-Ansichten"
      >
        {FITNESS_VIEWS.map((view, index) => (
          <button
            key={view.id}
            ref={(element) => { desktopTabs.current[index] = element; }}
            id={`fitness-tab-${view.id}`}
            type="button"
            role="tab"
            aria-selected={ansicht === view.id}
            aria-controls="fitness-view-panel"
            tabIndex={ansicht === view.id ? 0 : -1}
            onClick={() => waehleAnsicht(view.id)}
            onKeyDown={(event) => desktopKeyDown(event, index)}
          >
            <span aria-hidden="true">{view.icon}</span>
            {view.label}
          </button>
        ))}
      </nav>

      <section
        ref={viewPanel}
        id="fitness-view-panel"
        className="red-fitness-view"
        role="tabpanel"
        aria-labelledby={`fitness-tab-${ansicht}`}
        tabIndex={-1}
      >
        <ViewErrorBoundary key={ansicht}>
          <Suspense fallback={<ViewLoader />}>
            <ActiveView showToast={showToast} onNavigate={onNavigate} />
          </Suspense>
        </ViewErrorBoundary>
      </section>

      <nav className="red-fitness-mobile-nav" aria-label="Fitness-Navigation">
        {MOBILE_PRIMARY_VIEWS.map((viewId) => {
          const view = fitnessViewMeta(viewId);
          return (
            <button
              key={view.id}
              type="button"
              aria-current={ansicht === view.id ? "page" : undefined}
              onClick={() => waehleAnsicht(view.id)}
            >
              <span aria-hidden="true">{view.icon}</span>
              <small>{view.shortLabel}</small>
            </button>
          );
        })}
        <button
          ref={mehrButton}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={mehrOffen}
          aria-controls="fitness-mehr-dialog"
          aria-label="Weitere Fitness-Ansichten öffnen"
          title="Weitere Fitness-Ansichten öffnen"
          aria-current={mehrAktiv ? "page" : undefined}
          onClick={() => setMehrOffen(true)}
        >
          <span aria-hidden="true">•••</span>
          <small>Ansichten</small>
        </button>
      </nav>

      {mehrOffen && (
        <div
          className="red-fitness-more-backdrop"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) {
              setMehrOffen(false);
              mehrButton.current?.focus();
            }
          }}
        >
          <div
            ref={mehrDialog}
            id="fitness-mehr-dialog"
            className="red-fitness-more-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="fitness-mehr-title"
            onKeyDown={dialogKeyDown}
          >
            <header>
              <div>
                <p className="red-fitness-eyebrow">Alle Bereiche</p>
                <h2 id="fitness-mehr-title">Mehr in Fitness</h2>
              </div>
              <button
                type="button"
                className="red-fitness-dialog-close"
                aria-label="Mehr-Menü schließen"
                onClick={() => {
                  setMehrOffen(false);
                  mehrButton.current?.focus();
                }}
              >
                ×
              </button>
            </header>
            <div className="red-fitness-more-grid">
              {FITNESS_VIEWS.filter((view) => view.gruppe === "mehr").map((view) => (
                <button
                  key={view.id}
                  type="button"
                  aria-current={ansicht === view.id ? "page" : undefined}
                  onClick={() => waehleAnsicht(view.id)}
                >
                  <span aria-hidden="true">{view.icon}</span>
                  <strong>{view.label}</strong>
                  <small>{view.beschreibung}</small>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
