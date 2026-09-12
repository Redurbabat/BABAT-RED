import type React from "react";
import { panikSperren } from "../settings/panik";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { RedBadge, RedSearchInput } from "../components/red-os/RedOsUi";
import { useDB } from "../hooks/useDB";
import type { SpaceId, TabId } from "./redOsSpaces";
import { sucheInhalte } from "../core/module";
import type { Entdeckung } from "../apps/home/discover/services/entdeckungTypes";
import { leseZuletztTabs } from "./zuletztTabs";
import { alleTabsMitMeta, domainVonTab, DOMAINS, domainHome } from "../registry/navigationRegistry";
import { ladeJsonHerunter } from "../utils/portabel";
import { iso } from "../utils/date";
import { addWasser } from "../apps/health/gesundheit/services/GesundheitService";
import { toggleDark } from "../apps/settings/einstellungen/services/EinstellungenService";
import { neueNotiz } from "../apps/brain/wissen/services/WissenService";
import { fitnessViewPfad } from "../apps/health/fitness/fitnessNavigation";
import { routeForTab, writeRoute } from "./redOsRouter";
import { routeContextForCanonicalPath } from "../kernel/routing/canonicalRoutes";
import { domainRegistry, type DomainId } from "../kernel/registry/domainRegistry";
import { featureForTab, featureRegistry, searchableTerms } from "../kernel/registry/featureRegistry";
import { moduleVisibility, moduleVisibleInSearch } from "../apps/settings/module/services/ModulFlagService";
import { openQuickCapture } from "./shell/shellSlots";

/* 500er #34: die letzten 5 Suchbegriffe als Chips (nur localStorage). */
const SUCHEN_KEY = "redOs.paletteSuchen";
function suchKey(scopeDomainId?: string): string {
  return scopeDomainId ? `${SUCHEN_KEY}.${scopeDomainId}` : SUCHEN_KEY;
}
function leseLetzteSuchen(scopeDomainId?: string): string[] {
  try { return JSON.parse(localStorage.getItem(suchKey(scopeDomainId)) ?? "[]"); } catch { return []; }
}
function merkeSuche(q: string, scopeDomainId?: string): void {
  const s = q.trim();
  if (s.length < 2) return;
  try {
    const liste = [s, ...leseLetzteSuchen(scopeDomainId).filter((x) => x !== s)].slice(0, 5);
    localStorage.setItem(suchKey(scopeDomainId), JSON.stringify(liste));
  } catch { /* voll — egal */ }
}

/* Globale Inhaltssuche (Search Engine 2.0): läuft über die Kernel-
   Modul-Registry (core/module.ts) — jedes Modul bringt seinen eigenen
   Such-Provider mit. Neu durchsuchbar: Dokumente, To-Dos, Hausaufgaben,
   Lernkarten, Lexis-Wörter, Tagebuch (nur Datum — Inhalt bleibt privat). */

type Command = {
  id: string;
  label: string;
  detail: string;
  icon: string;
  keywords: string;
  /** 🎭 Bereichsfarbe des Ziels — kleiner Farbpunkt, zeigt zu welcher Welt der Treffer gehört. */
  farbe?: string;
  group?: string;
  run: () => void;
};

/* Startansicht der Palette: erst das zuletzt Genutzte, dann echte Erfassung,
 * dann Navigation. So ist die Palette schneller als jedes Menü. */
const START_GRUPPEN = ["Zuletzt", "Erfassen", "RED empfiehlt", "Bereiche", "Aktionen", "Module"];

/** Akzentfarbe der Domäne, zu der ein Tab gehört (für den Farbpunkt). */
const tabFarbe = (tab: TabId): string => {
  const feature = featureForTab(tab);
  return feature ? domainRegistry[feature.domainId].accent : domainVonTab(tab).accent;
};

type CommandPaletteProps = {
  open: boolean;
  onClose: () => void;
  onNavigate: (tab: TabId, domainId?: DomainId) => void;
  onSpaceChange: (space: SpaceId) => void;
  /** Im Einzel-App-Modus werden ausschliesslich Ziele dieser Domaene angeboten. */
  scopeDomainId?: string;
  scopeDomainLabel?: string;
};

export function RedOsCommandPalette({
  open,
  onClose,
  onNavigate,
  onSpaceChange,
  scopeDomainId,
  scopeDomainLabel,
}: CommandPaletteProps) {
  const [db, update] = useDB();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [kernelCommands, setKernelCommands] = useState<Command[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const reduceMotion = useReducedMotion();

  // 🤝 RED-Empfehlungen: DiscoverService LAZY nachladen (nur wenn die Palette
  // offen ist) — sonst zöge ts-fsrs/Lexis/Finance in den Boot-Chunk (Muster
  // navigationBadges). Erst bei Öffnung die Top-Signale in State legen.
  const [redSignals, setRedSignals] = useState<Entdeckung[]>([]);
  useEffect(() => {
    if (!open) { setRedSignals([]); return; }
    let aktiv = true;
    void import("../apps/home/discover/services/DiscoverService")
      .then((m) => { if (aktiv) setRedSignals(m.sichtbareEntdeckungen(db).slice(0, 6)); })
      .catch(() => { /* Empfehlungen sind Komfort — die Palette läuft auch ohne */ });
    return () => { aktiv = false; };
  }, [open, db]);

  const commands = useMemo<Command[]>(() => {
    // Perf: Die Palette ist permanent gemountet — der globale Suchindex (alle
    // Notizen/Karten/Lexis-Wörter via sucheInhalte) wird nur gebaut, wenn sie
    // wirklich offen ist. Geschlossen kostete vorher JEDES db-Update den Voll-Scan.
    if (!open) return [];
    // 500er #27: zuletzt besuchte Tabs zuerst
    const meta = alleTabsMitMeta();
    if (scopeDomainId) {
      const scopeDomain = domainRegistry[scopeDomainId as DomainId];
      const scopedFeatures = scopeDomain
        ? featureRegistry.filter((feature) => feature.domainId === scopeDomain.id)
        : featureRegistry.filter((feature) => feature.legacyDomainId === scopeDomainId);
      if (scopedFeatures.length === 0) return [];
      const productDomain = scopeDomain ?? domainRegistry[scopedFeatures[0]!.domainId];
      const gehoertZumScope = (tab: TabId) => scopedFeatures.some((feature) => feature.legacyTab === tab);
      const letzteTabs = leseZuletztTabs().filter((tab) => gehoertZumScope(tab) && moduleVisibleInSearch(tab)).slice(0, 4);
      const letzteIds = new Set(letzteTabs);
      const lokaleLetzte: Command[] = letzteTabs.flatMap((tab) => {
        const modul = meta[tab];
        return modul ? [{
          id: `lokal-zuletzt:${tab}`,
          label: modul.label,
          detail: `${productDomain.label} · zuletzt besucht`,
          icon: modul.icon || "🕘",
          keywords: `zuletzt ${modul.label}`,
          farbe: tabFarbe(tab),
          run: () => onNavigate(tab, productDomain.id),
        }] : [];
      });
      const lokaleModule: Command[] = scopedFeatures
        .filter((feature) => moduleVisibleInSearch(feature.legacyTab) && !letzteIds.has(feature.legacyTab))
        .map((feature) => ({
          id: `lokal-modul:${feature.id}`,
          label: feature.label,
          detail: `${productDomain.label} · ${feature.sectionId}`,
          icon: feature.icon,
          keywords: searchableTerms(feature).join(" "),
          farbe: productDomain.accent,
          run: () => onNavigate(feature.legacyTab, productDomain.id),
        }));
      const lokaleSignale: Command[] = redSignals
        .filter((signal) => gehoertZumScope(signal.zielTab))
        .map((signal, index) => ({
          id: `lokal-signal:${signal.zielTab}:${index}`,
          label: signal.titel,
          detail: `RED empfiehlt${signal.detail ? ` · ${signal.detail}` : ""}`,
          icon: signal.icon,
          keywords: `empfehlung ${signal.titel} ${signal.detail}`,
          farbe: tabFarbe(signal.zielTab),
          run: () => onNavigate(signal.zielTab),
        }));
      const lokaleInhalte: Command[] = sucheInhalte(db)
        .filter((inhalt) => gehoertZumScope(inhalt.tab) && moduleVisibleInSearch(inhalt.tab))
        .map((inhalt, index) => ({
          id: `lokal-inhalt:${inhalt.tab}:${index}`,
          label: inhalt.label,
          detail: inhalt.detail,
          icon: inhalt.icon,
          keywords: inhalt.keywords,
          farbe: tabFarbe(inhalt.tab),
          run: () => onNavigate(inhalt.tab),
        }));
      return [...lokaleLetzte, ...lokaleSignale, ...lokaleModule, ...lokaleInhalte];
    }
    const zuletztCommands: Command[] = leseZuletztTabs().filter((tab) => moduleVisibleInSearch(tab)).slice(0, 4).flatMap((tab) => {
      const m = meta[tab];
      return m ? [{
        id: `zuletzt:${tab}`,
        label: m.label,
        detail: "Zuletzt besucht",
        icon: m.icon || "🕘",
        keywords: `zuletzt ${m.label}`,
        farbe: tabFarbe(tab),
        group: "Zuletzt",
        run: () => onNavigate(tab),
      }] : [];
    });

    const domainCommands: Command[] = Object.values(domainRegistry).map((domain) => ({
      id: `domain:${domain.id}`,
      label: domain.label,
      detail: "App öffnen",
      icon: "▦",
      keywords: `${domain.label} ${domain.shortLabel} app bereich`,
      farbe: domain.accent,
      group: "Bereiche",
      run: () => onNavigate(domain.legacyEntryTab as TabId, domain.id),
    }));

    const featureCommands: Command[] = featureRegistry
      .filter((feature) => moduleVisibleInSearch(feature.legacyTab))
      .map((feature) => ({
        id: `feature:${feature.id}`,
        label: feature.label,
        detail: `${domainRegistry[feature.domainId].label} · ${feature.sectionId}`,
        icon: feature.icon,
        keywords: searchableTerms(feature).join(" "),
        farbe: domainRegistry[feature.domainId].accent,
        // Rohwerte der Modul-Sichtbarkeit sind Technik; die Palette zeigt Deutsch.
        group: moduleVisibility(feature.legacyTab) === "searchOnly" ? "Nur über Suche" : "Module",
        run: () => onNavigate(feature.legacyTab, feature.domainId),
      }));

    const actionCommands: Command[] = [
      /* ✍️ Erfassen — die Palette legt echte Einträge an. Sie ruft dafür die
       * bestehende Schnellerfassung auf, statt die Speicherlogik zu kopieren. */
      {
        id: "action:neue-aufgabe", label: "Aufgabe erstellen", detail: "Erfassen · lokal gespeichert", icon: "✚",
        keywords: "aufgabe todo task neu anlegen erstellen erfassen",
        group: "Erfassen", farbe: tabFarbe("fokus"), run: () => openQuickCapture("task"),
      },
      {
        id: "action:neuer-termin", label: "Termin erstellen", detail: "Erfassen · Kalender", icon: "📅",
        keywords: "termin event kalender neu anlegen erstellen erfassen",
        group: "Erfassen", farbe: tabFarbe("kalender"), run: () => openQuickCapture("event"),
      },
      {
        id: "action:neue-ausgabe", label: "Ausgabe erfassen", detail: "Erfassen · Finanzen", icon: "🧾",
        keywords: "ausgabe beleg kosten geld buchung erfassen erstellen",
        group: "Erfassen", farbe: tabFarbe("finance"), run: () => openQuickCapture("expense"),
      },
      {
        id: "action:neues-gewicht", label: "Gewicht eintragen", detail: "Erfassen · Körper", icon: "⚖️",
        keywords: "gewicht waage kilo körper erfassen eintragen",
        group: "Erfassen", farbe: tabFarbe("gesundheit"), run: () => openQuickCapture("weight"),
      },
      {
        id: "action:schnellerfassung", label: "Schnellerfassung öffnen", detail: "Erfassen · alle zehn Arten", icon: "⚡",
        keywords: "schnellerfassung capture erfassen aufnehmen sheet alles",
        group: "Erfassen", run: () => openQuickCapture(),
      },
      {
        id: "action:dashboard",
        label: "Zurück zum Dashboard",
        detail: "RED OS Home",
        icon: "⌂",
        keywords: "home dashboard start zurück",
        run: () => onSpaceChange("dashboard"),
      },
      {
        // 🚨 500er #441: Panik-Taste — Privates sofort sperren + weg vom Bereich.
        id: "action:panik",
        label: "Panik: Privates sofort sperren",
        detail: "Tresor-Schlüssel fallen lassen, Intima sperren, zum Dashboard",
        icon: "🚨",
        keywords: "panik sperren lock privat tresor intima notfall",
        run: () => { panikSperren(); onSpaceChange("dashboard"); },
      },
      {
        id: "action:profile",
        label: "Profil öffnen",
        detail: "Name, Avatar und Theme",
        icon: "◉",
        keywords: "profil avatar name theme settings",
        run: () => onNavigate("settings"),
      },
      { id: "action:path", label: "Heute lernen (RED Path)", detail: "Geführte Tages-Session", icon: "🧭", keywords: "heute lernen path plan session fällig", run: () => onNavigate("path") },
      { id: "action:recall", label: "Wiederholen (RED Recall)", detail: "Fällige Karten mit FSRS", icon: "🧠", keywords: "wiederholen recall fsrs karten fällig", run: () => onNavigate("recall") },
      { id: "action:memory", label: "Alles durchsuchen (RED Memory)", detail: "Volltext über alle Bereiche", icon: "🔎", keywords: "suchen memory finden erinnern volltext", run: () => onNavigate("memory") },
      { id: "action:discover", label: "Entdeckungen (RED Discover)", detail: "Was heute wichtig ist", icon: "✨", keywords: "discover entdecken heute insights", run: () => onNavigate("discover") },
      { id: "action:persona", label: "Arbeitsmodus wechseln (RED Persona)", detail: "Rolle & Look", icon: "🎭", keywords: "persona modus rolle look student profi fokus", run: () => onNavigate("persona") },
      { id: "action:datenschutz", label: "Datenschutz & Einwilligungen", detail: "Consent, Privatsphäre, FADP", icon: "🔐", keywords: "datenschutz privacy consent einwilligung fadp gdpr privat", run: () => onNavigate("datenschutz") },
      // 500er #28: echte Aktionen — tun etwas, statt nur zu navigieren
      {
        id: "action:neue-notiz", label: "Neue Notiz anlegen", detail: "Aktion · legt an und öffnet das Brain", icon: "＋",
        keywords: "neue notiz anlegen schreiben aktion erstellen",
        run: () => {
          update(neueNotiz("Neue Notiz", "inbox").mutator);
          onNavigate("wissen");
        },
      },
      {
        id: "action:backup-jetzt", label: "Backup jetzt herunterladen", detail: "Aktion · komplette Daten als JSON", icon: "💾",
        keywords: "backup sichern export herunterladen aktion json",
        run: () => {
          const geraet = (localStorage.getItem("redOs.geraetName") || "browser").replace(/[^\wäöüÄÖÜ-]+/gu, "-");
          ladeJsonHerunter(`babat-red-backup-${geraet}-v4-${iso(new Date())}.json`, { schemaVersion: 4, exportiert: new Date().toISOString(), db });
          update((d) => { d.settings.lastBackup = new Date().toISOString(); });
        },
      },
      // ⚡ 50-Funktionen Welle 2 — echte Schnell-Aktionen (Mutationen + Sprünge).
      {
        id: "action:wasser250", label: "Wasser +250 ml eintragen", detail: "Aktion · Health-Tracker", icon: "💧",
        keywords: "wasser trinken hydration 250 ml gesundheit aktion",
        farbe: tabFarbe("gesundheit"), run: () => update(addWasser(250)),
      },
      {
        id: "action:wasser500", label: "Wasser +500 ml eintragen", detail: "Aktion · Health-Tracker", icon: "💧",
        keywords: "wasser trinken hydration 500 ml gesundheit aktion glas flasche",
        farbe: tabFarbe("gesundheit"), run: () => update(addWasser(500)),
      },
      {
        id: "action:theme", label: "Hell/Dunkel umschalten", detail: "Aktion · Darstellung", icon: "🌗",
        keywords: "theme hell dunkel dark light modus umschalten aktion",
        farbe: tabFarbe("settings"), run: () => update(toggleDark()),
      },
      {
        id: "action:aufgabe-erledigt", label: "Erste offene Aufgabe erledigen", detail: "Aktion · hakt die oberste offene To-do ab", icon: "✔️",
        keywords: "aufgabe todo erledigen abhaken fertig aktion",
        farbe: tabFarbe("fokus"), run: () => update((d) => {
          const t = (d.todos ?? []).find((x) => !x.done);
          if (t) t.done = true;
        }),
      },
      {
        id: "action:ueberrasch", label: "Überrasch mich — zufälliger Bereich", detail: "Aktion · springt in eine zufällige App", icon: "🎲",
        keywords: "zufall überrasch random bereich entdecken springen aktion",
        run: () => {
          // deterministisch genug: nach Uhr-Sekunden gewählt (kein Math.random-Bedarf)
          const kandidaten = DOMAINS.filter((d) => !["settings"].includes(d.id));
          const d = kandidaten[new Date().getSeconds() % kandidaten.length];
          onNavigate(domainHome(d));
        },
      },
      {
        id: "action:tresor", label: "Tresor öffnen", detail: "Passwort-Safe (verschlüsselt)", icon: "🔐",
        keywords: "tresor passwort safe vault schlüssel öffnen aktion",
        farbe: tabFarbe("passwort"), run: () => onNavigate("passwort"),
      },
      {
        id: "action:stimmung", label: "Stimmung & Energie eintragen", detail: "RED Wohl — heute festhalten", icon: "🌿",
        keywords: "stimmung energie wohl mood tagebuch gefühl aktion",
        farbe: tabFarbe("wohl"), run: () => onNavigate("wohl"),
      },
      {
        id: "action:gym", label: "Gym-Training öffnen", detail: "Trainingspläne & Übungen", icon: "🏋️",
        keywords: "gym training sport fitness übung workout aktion",
        farbe: tabFarbe("gym"), run: () => onNavigate("gym"),
      },
      {
        id: "action:fitness", label: "RED Fitness öffnen", detail: "Heute, Plan, Einkauf und Fortschritt", icon: "🎯",
        keywords: "fitness ernährung meal prep plan einkauf fortschritt training health",
        farbe: tabFarbe("fitness"), run: () => onNavigate("fitness"),
      },
      {
        id: "action:musik", label: "Fokus-Klang / Musik", detail: "Klangwelten & Lern-Modus", icon: "🎵",
        keywords: "musik klang fokus sound lernen konzentration aktion",
        farbe: tabFarbe("music"), run: () => onNavigate("music"),
      },
      {
        id: "action:kalender-heute", label: "Kalender: Heute", detail: "Termine des heutigen Tages", icon: "📅",
        keywords: "kalender heute termine tag agenda aktion",
        farbe: tabFarbe("kalenderheute"), run: () => onNavigate("kalenderheute"),
      },
      {
        id: "action:lexis-training", label: "Lexis-Training starten", detail: "Sprachtraining mit fälligen Wörtern", icon: "🗣",
        keywords: "lexis sprache training vokabeln lernen starten üben",
        farbe: tabFarbe("lexis"), run: () => onNavigate("lexis"),
      },
      {
        id: "action:red-fragen", label: "RED fragen", detail: "Assistent — Berechtigungen gelten weiter", icon: "💬",
        keywords: "red fragen ki assistent chat hilfe frage ai",
        farbe: tabFarbe("aichat"), run: () => onNavigate("aichat"),
      },
      {
        id: "action:einstellungen", label: "Einstellungen öffnen", detail: "Darstellung, Daten und System", icon: "⚙️",
        keywords: "einstellungen settings optionen konfiguration system darstellung",
        farbe: tabFarbe("settings"), run: () => onNavigate("settings"),
      },
      // RED Fitness: interne Views direkt anspringen.
      ...([
        ["heute", "Fitness: Heute", "Makros, Mahlzeiten abhaken", "🍽", "fitness heute mahlzeit makro kalorien essen"],
        ["prep", "Fitness: Meal Prep", "Prep-Session und Checkliste", "🧑‍🍳", "fitness meal prep vorkochen session"],
        ["fortschritt", "Fitness: Fortschritt", "Gewicht, Kalorien, Training, Maße", "📈", "fitness fortschritt gewicht trend maße"],
        ["training", "Fitness: Training", "Nächste Einheit, Rekorde, Trainingstage", "🏋️", "fitness training gym einheit rekord"],
      ] as const).map(([view, label, detail, icon, keywords]) => ({
        id: `action:fitness-${view}`, label, detail, icon, keywords: `${keywords} aktion`,
        farbe: tabFarbe("fitness"),
        run: () => {
          writeRoute(routeForTab("fitness", fitnessViewPfad(view)));
        },
      })),
    // Jede Aktion landet unter einer lesbaren Überschrift; eigene Gruppen
    // (z. B. „Erfassen") bleiben erhalten.
    ].map((command) => ({ group: "Aktionen", ...command }));

    const inhaltCommands: Command[] = sucheInhalte(db).filter((item) => moduleVisibleInSearch(item.tab)).map((h, i) => ({
      id: `inhalt:${h.tab}:${i}`,
      label: h.label,
      detail: h.detail,
      icon: h.icon,
      keywords: h.keywords,
      farbe: tabFarbe(h.tab),
      group: "Inhalte",
      run: () => onNavigate(h.tab),
    }));

    // 🤝 RED empfiehlt: die wichtigsten Tages-Signale (lazy in redSignals geladen)
    // direkt aus der Palette erreichbar — macht RED-Wahrnehmung von überall auffindbar.
    const redSignalCommands: Command[] = redSignals.map((e, i) => ({
      id: `red:${e.zielTab}:${i}`,
      label: e.titel,
      detail: `RED empfiehlt${e.detail ? ` · ${e.detail}` : ""}`,
      icon: e.icon,
      keywords: `red mitarbeiter empfehlung ${e.titel} ${e.detail}`,
      farbe: tabFarbe(e.zielTab),
      group: "RED empfiehlt",
      run: () => onNavigate(e.zielTab),
    }));

    // 500er #27: Zuletzt-Besuchtes ganz nach vorn; RED-Empfehlungen gleich danach
    return [...zuletztCommands, ...redSignalCommands, ...domainCommands, ...actionCommands, ...featureCommands, ...inhaltCommands];
  }, [open, db, update, onNavigate, onSpaceChange, redSignals, scopeDomainId]);

  useEffect(() => {
    if (!open || scopeDomainId || query.trim().length < 2) { setKernelCommands([]); return; }
    let active = true;
    const timer = window.setTimeout(() => {
      void import("../kernel/search/KernelSearchService").then(({ KernelSearchService }) => new KernelSearchService().search(query)).then((results) => {
        if (!active) return;
        /* Der Kernel nennt Registry-Treffer „Tools". Im Suchfenster ist das
         * irreführend: eine Kalenderansicht ist kein Werkzeug, sondern eine
         * Funktion. Nur die Beschriftung wandert — die Gruppe im Dienst bleibt. */
        const gruppe = (name: string) => (name === "Tools" ? "Funktionen" : name);
        setKernelCommands(results.map((result) => ({
          id: `kernel:${result.group}:${result.id}`,
          label: result.title,
          detail: `${gruppe(result.group)}${result.detail ? ` · ${result.detail}` : ""}`,
          icon: "⌕",
          group: gruppe(result.group),
          keywords: `${result.group} ${gruppe(result.group)} ${result.title} ${result.detail ?? ""}`,
          run: () => {
            const target = routeContextForCanonicalPath(result.route);
            if (target) {
              writeRoute({
                ...routeForTab(target.tab, target.path, target.domainId),
                sectionId: target.sectionId,
              });
            } else if (result.legacyTab) {
              onNavigate(result.legacyTab, result.domainId);
            }
          },
        })));
      }).catch(() => setKernelCommands([]));
    }, 120);
    return () => { active = false; window.clearTimeout(timer); };
  }, [open, onNavigate, query, scopeDomainId]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    // Ohne Suchbegriff nur die Navigation zeigen (nicht alle Inhalte fluten)
    if (!needle) {
      const rang = (command: Command) => {
        const index = START_GRUPPEN.indexOf(command.group ?? "");
        return index === -1 ? START_GRUPPEN.length : index;
      };
      return commands
        .filter((command) => !command.id.startsWith("inhalt:") && !command.id.startsWith("lokal-inhalt:") && command.group !== "Nur über Suche")
        .map((command, index) => ({ command, index }))
        .sort((a, b) => rang(a.command) - rang(b.command) || a.index - b.index)
        .map((eintrag) => eintrag.command)
        .slice(0, 24);
    }
    const legacyMatches = commands
      .filter((command) => `${command.label} ${command.detail} ${command.keywords}`.toLowerCase().includes(needle))
      .slice(0, 14);
    return [...kernelCommands, ...legacyMatches].slice(0, 24);
  }, [commands, kernelCommands, query]);

  useEffect(() => {
    if (!open) return;
    lastFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setQuery("");
    setActiveIndex(0);
    window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => lastFocusRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (activeIndex > filtered.length - 1) setActiveIndex(0);
  }, [activeIndex, filtered.length]);

  if (!open) return null;

  const runCommand = (command: Command) => {
    merkeSuche(query, scopeDomainId); // Suchverlauf bleibt im App-Modus ebenfalls isoliert.
    command.run();
    onClose();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, filtered.length - 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    }
    if (event.key === "Enter" && filtered[activeIndex]) {
      event.preventDefault();
      runCommand(filtered[activeIndex]);
    }
    if (event.key === "Tab") {
      const focusable = [...event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
  };

  return (
    <AnimatePresence>
      <motion.div className="red-command-backdrop" onClick={onClose}>
        <motion.div
          className="red-command-palette"
          role="dialog"
          aria-modal="true"
          aria-label={scopeDomainId ? `${scopeDomainLabel ?? "Bereich"} durchsuchen` : "RED OS Command Palette"}
          onClick={(event) => event.stopPropagation()}
          onKeyDown={onKeyDown}
          initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.18 }}
        >
          <div className="red-command-head">
            <RedSearchInput
              ref={inputRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
              }}
              placeholder={scopeDomainId ? `${scopeDomainLabel ?? "Bereich"}: Modul oder Inhalt suchen…` : "Space, Modul, Aktion oder Inhalt suchen…"}
              aria-label={scopeDomainId ? `${scopeDomainLabel ?? "Bereich"} durchsuchen` : "Command Palette Suche"}
              role="combobox"
              aria-expanded
              aria-controls="red-command-listbox"
              aria-autocomplete="list"
              aria-activedescendant={filtered[activeIndex] ? `red-cmd-opt-${activeIndex}` : undefined}
            />
            <RedBadge>Ctrl K</RedBadge>
            <button type="button" className="red-command-close" aria-label="Suche schließen" onClick={onClose}>×</button>
          </div>
          {/* 500er #34: letzte Suchen als Chips (nur ohne aktiven Suchbegriff) */}
          {!query.trim() && leseLetzteSuchen(scopeDomainId).length > 0 && (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", padding: "6px 14px 0" }} data-e2e="letzte-suchen">
              {leseLetzteSuchen(scopeDomainId).map((s) => (
                <button key={s} className="wow-chip" style={{ cursor: "pointer", fontSize: 11.5 }}
                  onClick={() => { setQuery(s); setActiveIndex(0); inputRef.current?.focus(); }}>
                  🕘 {s}
                </button>
              ))}
            </div>
          )}
          <div className="red-command-results" id="red-command-listbox" role="listbox" aria-label="Ergebnisse">
            {filtered.length ? (
              filtered.map((command, index) => (
                <Fragment key={command.id}>
                {command.group && command.group !== filtered[index - 1]?.group && (
                  <div className="red-command-group" role="presentation">{command.group}</div>
                )}
                <button
                  id={`red-cmd-opt-${index}`}
                  role="option"
                  aria-selected={activeIndex === index}
                  className={`red-command-result${activeIndex === index ? " active" : ""}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => runCommand(command)}
                  style={command.farbe ? { "--cmd-farbe": command.farbe } as React.CSSProperties : undefined}
                >
                  {/* 🎭 Bereichs-Farbpunkt: zeigt, zu welcher Welt der Treffer gehört */}
                  {command.farbe && <span className="red-command-dot" aria-hidden="true" style={{ background: command.farbe }} />}
                  <span aria-hidden="true">{command.icon}</span>
                  <strong>{command.label}</strong>
                  <small>{command.detail}</small>
                </button>
                </Fragment>
              ))
            ) : (
              <div className="red-command-empty" role="status">Keine Aktion gefunden.</div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
