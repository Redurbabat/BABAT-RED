import { Suspense, useEffect, useState } from "react";
import { dbStore } from "../database/store";
import { useToast } from "../hooks/useToast";
import { Toast } from "../components/Toast";
import { OfflineBanner } from "../components/OfflineBanner";
import { MotionPage } from "../components/motion/MotionShell";
import { RedOsShell } from "./RedOsShell";
import { emit } from "../core/kernel";
import type { SpaceId, TabId } from "./redOsSpaces";
import { spaceFromTab } from "./redOsSpaces";
import { parseRedRoute, routeForSpace, routeForTab, writeRoute } from "./redOsRouter";
import { getLook } from "../settings/redLook";
import { getAktiveApp } from "../settings/appModus";
import { domainVonTab } from "../registry/navigationRegistry";
import { GlobalShortcuts } from "../apps/settings/shortcuts/GlobalShortcuts";
import { lesePalette, wendePaletteAn } from "../apps/settings/palette/PaletteService";
import { renderModule } from "../registry/moduleRegistry";
import { merkeTabBesuch } from "./zuletztTabs";
import { markStart, messeEnde } from "./tabPerf";
import { alleTabsMitMeta } from "../registry/navigationRegistry";
import { ViewErrorBoundary } from "../components/ViewErrorBoundary";
import { ViewLoader } from "../components/ViewLoader";

const TAB_KEY = "redOs.activeTab";
const SPACE_KEY = "redOs.activeSpace";

function isTabId(value: string | null): value is TabId {
  return !!value;
}

function isSpaceId(value: string | null): value is SpaceId {
  return [
    "dashboard",
    "learning",
    "finance",
    "knowledge",
    "documents",
    "projects",
    "health",
    "alltag",
    "atlas",
    "council",
    "settings",
  ].includes(value ?? "");
}

// 🪟 App-Modus: ist eine Einzel-App aktiv (≠ "alle"), bleibt man in DEREN Bereich
// (Domäne). Jedes Ziel aus einem ANDEREN Bereich (Route, ⌘K, Deep-Link, interne
// navigate-Aufrufe) wird auf die aktive App zurückgebogen → „nur die Bereich sehen".
// Bereichsinterne Views (z. B. Kalender-Monat) bleiben nutzbar.
function erzwingeApp(zielTab: TabId): TabId {
  const app = getAktiveApp();
  if (app === "alle") return zielTab;
  return domainVonTab(zielTab).id === domainVonTab(app).id ? zielTab : app;
}

function App() {
  const [tab, setTab] = useState<TabId>(() => {
    // 🚀 „Start im Universum": jeder App-Start landet in der Wissenswelt.
    // Muss VOR der Route geprüft werden — der Router schreibt bei jeder
    // Navigation den Hash, ein Reload trägt also praktisch immer eine Route.
    const start = getLook().startInWelt ? "wissensgraph" : (() => {
      const route = parseRedRoute();
      if (route) return route.tab;
      const saved = localStorage.getItem(TAB_KEY);
      return isTabId(saved) ? saved : "dashboard";
    })();
    return erzwingeApp(start);
  });
  const [space, setSpace] = useState<SpaceId>(() => {
    if (getAktiveApp() !== "alle") return spaceFromTab(tab); // 🪟 App-Modus: Space zum (erzwungenen) Tab
    if (getLook().startInWelt) return spaceFromTab(tab); // 🚀 Space passend zur Wissenswelt
    const route = parseRedRoute();
    if (route) return route.space;
    const saved = localStorage.getItem(SPACE_KEY);
    return isSpaceId(saved) ? saved : spaceFromTab(tab);
  });
  const { message, showToast } = useToast();

  useEffect(() => {
    // Agenten-Tagesroutine dynamisch laden — der Agenten-Baum bleibt so
    // aus dem Start-Bundle (Audit D2); Theme sofort (kein Flackern).
    // Perf (Lighthouse-Welle): CreatorService zieht computeHome/LifeScore/Wissen —
    // lazy laden, das eigene Theme greift Millisekunden später (Boot-Pfad bleibt schlank).
    void import("../apps/ai/creator/CreatorService").then((m) => m.wendeAktivesThemeAn(dbStore.getSnapshot()));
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
    const route = parseRedRoute();
    if (!route || getLook().startInWelt) {
      // ohne Route ODER „Start im Universum": URL an den Start-Tab angleichen
      writeRoute({ space, tab }, true);
    }

    const onRouteChange = () => {
      const next = parseRedRoute();
      if (!next) return;
      const zielTab = erzwingeApp(next.tab); // 🪟 App-Modus-Wächter (auch bei hashchange/Deep-Link)
      if (zielTab !== next.tab) { writeRoute(routeForTab(zielTab), true); setSpace(spaceFromTab(zielTab)); setTab(zielTab); return; }
      setSpace(next.space);
      setTab(next.tab);
    };

    window.addEventListener("hashchange", onRouteChange);
    window.addEventListener("popstate", onRouteChange);
    return () => {
      window.removeEventListener("hashchange", onRouteChange);
      window.removeEventListener("popstate", onRouteChange);
    };
    // Bewusst nur beim Mount: initiale Route einmal schreiben + Listener einmal
    // registrieren. space/tab als Deps würden bei jeder Navigation doppelte
    // History-Einträge erzeugen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    localStorage.setItem(TAB_KEY, tab);
    localStorage.setItem(SPACE_KEY, space);
    merkeTabBesuch(tab); // 🕘 „Zuletzt besucht"-Widget
    messeEnde(); // ⏱ Umschaltzeit je Bereich (Team Control #48)
    const meta = alleTabsMitMeta()[tab]; // 🪟 Fenstertitel je Tab (500er #42)
    document.title = meta ? `RED · ${meta.label}` : "BABAT RED";
  }, [tab, space]);

  // ⚡ Automation Engine (Wenn→Dann) einmalig starten — statisch importiert,
  // damit der Handler VOR dem Daily Brain Update registriert ist.
  // Perf: RegelService (→ Vorschlag→Kalender/Home) erst NACH dem Boot laden.
  useEffect(() => { void import("../apps/ai/autopilot/RegelService").then((m) => m.starteAutomation()); }, []);

  const navigate = (nextTab: TabId) => {
    const next = routeForTab(erzwingeApp(nextTab)); // 🪟 App-Modus-Wächter
    markStart(next.tab); // ⏱ #48
    setTab(next.tab);
    setSpace(next.space);
    writeRoute(next);
    emit("tab.gewechselt", next.tab);
  };

  const changeSpace = (nextSpace: SpaceId) => {
    const next = routeForSpace(nextSpace);
    markStart(next.tab); // ⏱ #48
    setSpace(next.space);
    setTab(next.tab);
    writeRoute(next);
  };

  return (
    <>
    <RedOsShell activeSpace={space} activeTab={tab} onSpaceChange={changeSpace} onNavigate={navigate}>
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
      <GlobalShortcuts onNavigate={navigate} />
    </RedOsShell>
    </>
  );
}

export default App;
