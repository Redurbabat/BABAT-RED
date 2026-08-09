import { Suspense, useEffect, useState } from "react";
import { dbStore } from "../database/store";
import { useToast } from "../hooks/useToast";
import { Toast } from "../components/Toast";
import { OfflineBanner } from "../components/OfflineBanner";
import { DemoBanner } from "../components/DemoBanner";
import { SpeicherWarnung } from "../components/SpeicherWarnung";
import { MotionPage } from "../components/motion/MotionShell";
import { RedOsShell } from "./RedOsShell";
import { emit } from "../core/kernel";
import type { SpaceId, TabId } from "./redOsSpaces";
import {
  RED_ROUTE_CHANGE_EVENT,
  parseRedRoute,
  routeForSpace,
  routeForTab,
  routeHash,
  routeImAppModus,
  writeRoute,
  type RedRoute,
} from "./redOsRouter";
import { getLook } from "../settings/redLook";
import { getAktiveApp } from "../settings/appModus";
import { GlobalShortcuts } from "../apps/settings/shortcuts/GlobalShortcuts";
import { lesePalette, wendePaletteAn } from "../apps/settings/palette/PaletteService";
import { renderModule } from "../registry/moduleRegistry";
import { merkeTabBesuch } from "./zuletztTabs";
import { leseLetzteBereichsSeite, merkeLetzteBereichsSeite } from "../settings/appLetzteSeite";
import { istTabInBereich } from "../settings/appCatalog";
import { markStart, messeEnde } from "./tabPerf";
import { alleTabsMitMeta } from "../registry/navigationRegistry";
import { ViewErrorBoundary } from "../components/ViewErrorBoundary";
import { ViewLoader } from "../components/ViewLoader";
import { AdaptiveExperience } from "../components/AdaptiveExperience";
import { UiAccessibilityGuardrails } from "../components/UiAccessibilityGuardrails";
import { PwaInstallHint } from "../components/PwaInstallHint";
import {
  fitnessViewAusPfad,
  fitnessViewMeta,
} from "../apps/health/fitness/fitnessNavigation";
import type { DomainId } from "../kernel/registry/domainRegistry";

const TAB_KEY = "redOs.activeTab";
const SPACE_KEY = "redOs.activeSpace";

function leseStartRoute(): RedRoute {
  const look = getLook();
  let route: RedRoute;
  if (look.startInWelt) {
    route = routeForTab("wissensgraph");
  } else {
    const parsed = parseRedRoute();
    const saved = localStorage.getItem(TAB_KEY) as TabId | null;
    const savedRoute = saved ? parseRedRoute(`#/${saved}`) : null;
    route = parsed ?? savedRoute ?? routeForTab("dashboard");
  }
  const aktiveApp = getAktiveApp();
  if (aktiveApp !== "alle" && !parseRedRoute() && !istTabInBereich(route.tab, aktiveApp)) {
    return routeForTab(leseLetzteBereichsSeite(aktiveApp));
  }
  return routeImAppModus(route, aktiveApp);
}

function App() {
  const [initialRoute] = useState<RedRoute>(leseStartRoute);
  const [tab, setTab] = useState<TabId>(initialRoute.tab);
  const [space, setSpace] = useState<SpaceId>(initialRoute.space);
  const [routePath, setRoutePath] = useState<string[]>(initialRoute.path ?? []);
  const [routeDomainId, setRouteDomainId] = useState<DomainId | undefined>(initialRoute.domainId);
  const [routeSectionId, setRouteSectionId] = useState<string | undefined>(initialRoute.sectionId);
  const { message, showToast } = useToast();

  useEffect(() => {
    // Agenten-Tagesroutine dynamisch laden — der Agenten-Baum bleibt so
    // aus dem Start-Bundle (Audit D2); Theme sofort (kein Flackern).
    // Perf (Lighthouse-Welle): CreatorService zieht computeHome/LifeScore/Wissen —
    // lazy laden, das eigene Theme greift Millisekunden später (Boot-Pfad bleibt schlank).
    void import("../apps/ai/creator/CreatorService")
      .then((m) => m.wendeAktivesThemeAn(dbStore.getSnapshot()))
      .catch(() => {});
    wendePaletteAn(lesePalette(dbStore.getSnapshot()));
    import("../apps/ai/agenten/services/AutomationService")
      .then((m) => dbStore.update(m.dailyBrainUpdate()))
      .catch(() => {});
    // Nutzer-Regeln (RED Automations) einmal pro Tag mitlaufen lassen.
    import("../apps/ai/automationen/services/AutomationenService")
      .then((m) => dbStore.update(m.laufeAutomationen()))
      .catch(() => {});
    // RED Conductor (loop/conductor): autonomer Tick, 1×/Tag, durch das Verify-Gate.
    import("../apps/ai/conductor/services/ConductorService")
      .then((m) => dbStore.update(m.tick({ ausBoot: true })))
      .catch(() => {});
  }, []);

  // Bei Bereichswechsel nach oben scrollen — sonst landet man mitten in der
  // nächsten Seite, wenn die vorige weit gescrollt war. Fenster + Content-Frame.
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelectorAll<HTMLElement>(".red-main-frame, .red-workspace, .red-main-content")
      .forEach((el) => { el.scrollTop = 0; });
  }, [tab]);

  useEffect(() => {
    const uebernehmeRoute = (requested: RedRoute) => {
      const next = routeImAppModus(requested, getAktiveApp());
      // Normalisiert sowohl App-Modus-Fremdrouten als auch falsche Space/Tab-
      // Paare, ohne einen zusätzlichen History-Eintrag anzulegen.
      if (routeHash(next) !== window.location.hash) {
        writeRoute(next, true);
        return;
      }
      setSpace(next.space);
      setTab(next.tab);
      setRouteDomainId(next.domainId);
      setRouteSectionId(next.sectionId);
      const path = next.path ?? [];
      setRoutePath((aktuell) => (
        aktuell.length === path.length && aktuell.every((teil, i) => teil === path[i])
          ? aktuell
          : [...path]
      ));
    };

    const onRouteChange = () => {
      const requested = parseRedRoute();
      if (requested) uebernehmeRoute(requested);
    };

    window.addEventListener("hashchange", onRouteChange);
    window.addEventListener("popstate", onRouteChange);
    window.addEventListener(RED_ROUTE_CHANGE_EVENT, onRouteChange);

    const requested = getLook().startInWelt
      ? initialRoute
      : (parseRedRoute() ?? initialRoute);
    uebernehmeRoute(requested);

    return () => {
      window.removeEventListener("hashchange", onRouteChange);
      window.removeEventListener("popstate", onRouteChange);
      window.removeEventListener(RED_ROUTE_CHANGE_EVENT, onRouteChange);
    };
  }, [initialRoute]);

  useEffect(() => {
    localStorage.setItem(TAB_KEY, tab);
    localStorage.setItem(SPACE_KEY, space);
    merkeLetzteBereichsSeite(tab);
    merkeTabBesuch(tab); // 🕘 „Zuletzt besucht"-Widget
    messeEnde(); // ⏱ Umschaltzeit je Bereich (Team Control #48)
  }, [tab, space]);

  useEffect(() => {
    const meta = alleTabsMitMeta()[tab]; // 🪟 Fenstertitel je Tab (500er #42)
    if (!meta) {
      document.title = "BABAT RED";
      return;
    }
    if (tab === "fitness") {
      const view = fitnessViewAusPfad(routePath).view;
      document.title = `RED · ${meta.label} · ${fitnessViewMeta(view).label}`;
      return;
    }
    document.title = `RED · ${meta.label}`;
  }, [routePath, tab]);

  // ⚡ Automation Engine (Wenn→Dann) einmalig starten — statisch importiert,
  // damit der Handler VOR dem Daily Brain Update registriert ist.
  // Perf: RegelService (→ Vorschlag→Kalender/Home) erst NACH dem Boot laden.
  useEffect(() => {
    void import("../apps/ai/autopilot/RegelService")
      .then((m) => m.starteAutomation())
      .catch(() => {});
  }, []);

  const navigate = (nextTab: TabId, domainId?: DomainId) => {
    const next = routeImAppModus(routeForTab(nextTab, [], domainId), getAktiveApp());
    markStart(next.tab); // ⏱ #48
    setTab(next.tab);
    setSpace(next.space);
    setRoutePath(next.path ?? []);
    setRouteDomainId(next.domainId);
    setRouteSectionId(next.sectionId);
    writeRoute(next);
    emit("tab.gewechselt", next.tab);
  };

  const changeSpace = (nextSpace: SpaceId) => {
    const next = routeImAppModus(routeForSpace(nextSpace), getAktiveApp());
    markStart(next.tab); // ⏱ #48
    setSpace(next.space);
    setTab(next.tab);
    setRoutePath(next.path ?? []);
    setRouteDomainId(next.domainId);
    setRouteSectionId(next.sectionId);
    writeRoute(next);
  };

  return (
    <>
    <RedOsShell
      activeSpace={space}
      activeTab={tab}
      activeDomainId={routeDomainId}
      activeSectionId={routeSectionId}
      onSpaceChange={changeSpace}
      onNavigate={navigate}
    >
      <MotionPage motionKey={tab}>
        <ViewErrorBoundary key={tab} onReset={() => navigate("dashboard" as TabId)}>
          <Suspense fallback={<ViewLoader />}>
            {renderModule(tab, { navigate, changeSpace, showToast }) ?? (
              /* 🧭 404-Fallback (500er #41): unbekannter/entfernter Tab */
              <div className="wow-card" style={{ maxWidth: 460, margin: "48px auto", padding: 24, textAlign: "center" }}>
                <div style={{ fontSize: 34 }}>🧭</div>
                <h2 style={{ margin: "8px 0 4px" }}>Diesen Bereich gibt es nicht (mehr)</h2>
                <p style={{ opacity: 0.7, fontSize: 13.5 }}>Der Link zeigt auf „{tab}" — vielleicht wurde der Bereich umbenannt oder entfernt. Deine Daten sind davon nicht betroffen.</p>
                <button className="wow-btn primary" onClick={() => navigate("dashboard" as TabId)}>🏠 Zum Dashboard</button>
              </div>
            )}
          </Suspense>
        </ViewErrorBoundary>
      </MotionPage>
      <Toast message={message} />
      <OfflineBanner />
      <DemoBanner />
      <SpeicherWarnung />
      <AdaptiveExperience />
      <UiAccessibilityGuardrails />
      <PwaInstallHint />
      <GlobalShortcuts onNavigate={navigate} />
    </RedOsShell>
    </>
  );
}

export default App;
