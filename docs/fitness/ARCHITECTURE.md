# Architektur — RED Fitness (PHASE 0)

> Planungsdokument. RED Fitness ist ein **natives Modul** der bestehenden React/TS/Vite-PWA
> (`app/`) — **keine separate App, kein Next.js, keine zweite PWA, keine neue Auth/DB**.
> Es lebt unter `app/src/apps/health/fitness/` und hängt in der bestehenden **health-Domäne**
> (`navigationRegistry.ts`). Es erbt deren aktuelle Domainwelt und CSS-Tokens statt eine
> Akzentfarbe oder zweite Aurora hart zu codieren. Local-first; Cloud-Backup
> E2E-verschlüsselt, manuelle JSON- und lokale Auto-Snapshots derzeit im Klartext.
> Fitnessdaten sind **KI-tabu ohne explizite Freigabe**
> (`darfAnKi(db, "health")` — `intima|tresor|tagebuch` immer false; für `health` gilt Opt-in
> `consent.health`, Default false).
>
> Grundprinzip: **wiederverwenden vor neu**. Das bestehende Modul `apps/health/ernaehrung`
> wird **eingegliedert, nicht gedoppelt** (siehe Abschnitt 9). Alle Berechnungen (Makros/Kalorien)
> sind **reine, getestete Utilities** — keine Berechnung in der UI.

---

## 0. Architektur-Audit auf aktuellem `main`

**Basis:** `origin/main` `69f587de1a6fc2b75c83effc813a6f725d901d74`,
geprüft am 2026-07-25.

**Heute vorhanden**

- `app/src/apps/health/fitness/` enthält `models/`, `services/`,
  `calculations/`, `validation/`, `RedFitness.tsx` und `index.ts`.
- Der Haupt-Tab ist über `TabId`, `LEGACY_TAB_TO_SPACE`,
  `moduleRegistry`, `navigationRegistry`, `VALID_TABS` und
  `smoke.mjs` verdrahtet; der React-Service-Worker steht auf `v51`.
- `RedFitness` und alle zehn Unteransichten besitzen getrennte Lazy-Chunks.
  Das typisierte View-Manifest validiert den Komfortwert in
  `localStorage["redOs.fitnessAnsicht"]`; die URL
  `#/health/fitness/<view>` bleibt die Navigationsquelle.
- Kernzustand liegt optional in `db.redOs.fitness`; Gewicht, Wasser, Schlaf,
  Blutdruck und Schritte bleiben über den Adapter in `db.gesundheit`.

**Mit Phase 2.1 umgesetzt**

1. Router, App-Shell und Fenstertitel synchronisieren Unterpfade,
   Back/Forward und kanonische Space-/Tab-Paare.
2. Ungültige Persistenzwerte oder Pfade fallen deterministisch auf „Heute“
   zurück; der Router lehnt leere, fehlerhaft codierte und Steuerzeichen-
   Segmente ab.
3. Jede Ansicht besitzt eine eigene Lazy-Grenze und gekeyte Error-Boundary.
4. App-Modus, `changeSpace()` und Start-URLs werden normalisiert; gleich-
   domänige CTAs zu Ernährung, Gym und Körper bleiben benutzbar.
5. Ctrl-K und das Health-Dashboard bieten einen expliziten Fitness-Einstieg.
6. `spaceToTab.ts` mappt `red-fitness` auf `fitness`; widersprüchliche Paare
   wie `#/finance/fitness` werden auf `health` kanonisiert.
7. `RedFitness` erbt die Shell-Atmosphäre und nutzt ausschließlich Domain-
   Tokens wie `var(--active-accent)`/`var(--accent-c)`.
8. Mobile Navigation priorisiert „Heute · Plan · Einkauf · Fortschritt · Mehr“
   mit Safe Area, ≥44-px-Zielen, Fokusfalle, Escape und Shortcut-Isolation.
9. Root- und React-Service-Worker bereinigen ausschließlich ihre Namespaces.
   Ein Build-Manifest cached Fitness sowie die sichtbaren Ernährung-/Gym-CTAs.

**Verbindlicher nächster Architekturschnitt:** nach vollständig grüner
Phase-2.1-Kadenz die Phase-3-Fachansichten hinter den bestehenden Lazy-
View-Modulen ausbauen.

---

## 1. Zielordnerstruktur unter `app/src/apps/health/fitness/`

Struktur folgt dem etablierten Drei-Schichten-Muster aus `ernaehrung/`
(reine Daten / reine Logik / dedup-Mutatoren-Bridge). Jede Datei hat **eine** Aufgabe
(RED-Constitution Regel 10). Views sind lazy geladene Blätter, Services sind rein testbar.

```
app/src/apps/health/fitness/
├── RedFitness.tsx                 # Dach-Komponente: View-Routing, erbt Shell-Domainwelt und Domain-Tokens
│
├── views/                         # je Ansicht EIN Blatt (lazy, self-hiding-Leerzustände)
│   ├── HeuteView.tsx              # Ansicht "heute"   — Makro-Balken vs. Ziele, heutige Mahlzeiten, Training, Gewicht
│   ├── FortschrittView.tsx        # Ansicht "fortschritt" — Gewicht/Makro-Trend, Charts (chartTheme)
│   ├── TrainingView.tsx           # Ansicht "training" — bündelt/verweist auf db.redOs.gym.logs (kein Zweitspeicher)
│   └── EinstellungenView.tsx      # Ansicht "einstellungen" — Ziele (kcal/P/F/KH), Meal-Prep-Tage, Consent-Hinweis
│
├── nutrition/                     # Verzehr-/Makro-Tracking (NEU — Soll gibt es schon, Ist fehlt)
│   ├── MakroTageskarte.tsx        # Ist vs. Soll (reine Anzeige, rechnet NICHTS selbst)
│   ├── MahlzeitErfassung.tsx      # „gegessen"-Log-Eingabe
│   └── MakroRing.tsx              # kcal/P/F/KH-Ring (nutzt calculations/)
│
├── mealPlan/                      # 14-Tage-Zyklus-Plan (delegiert an ernaehrung-Service, siehe §9)
│   ├── PlanWocheView.tsx          # Ansicht "plan"  — Woche/Zyklustag
│   └── PlanTagKarte.tsx
│
├── recipes/                       # Rezept-Ansicht (delegiert an REZEPTE aus ernaehrungsplan.ts)
│   └── RezeptListe.tsx            # Ansicht "rezepte"
│
├── groceries/                     # Einkauf (delegiert an ErnaehrungService.einkaufFuer + Häkchen-Store)
│   └── EinkaufView.tsx            # Ansicht "einkauf"
│
├── pantry/                        # NEU: Vorrat/Bestand (Meal-Prep-Grundlage)
│   ├── VorratView.tsx             # Ansicht "vorrat"
│   └── VorratZeile.tsx
│
├── mealPrep/                      # Meal-Prep-Ablauf So+Mi (delegiert an MEAL_PREP + eigener Fortschritt)
│   └── MealPrepView.tsx           # Ansicht "meal-prep"
│
├── progress/                      # Fortschritts-Kennzahlen (reine Ableitung)
│   └── FortschrittWidgets.tsx
│
├── training/                      # Trainings-Anzeige-Komponenten (Quelle: GymService)
│   └── TrainingWochenKarte.tsx
│
├── water/                         # Wasser (Quelle der Wahrheit: db.gesundheit.wasser, EINE Konstante)
│   └── WasserKarte.tsx            # nutzt addWasser/wasserStreak aus GesundheitService — kein Zweitspeicher
│
├── checkins/                      # NEU: Wiege-/Foto-freie Check-ins (Gewicht via db.gesundheit.gewicht)
│   └── CheckinKarte.tsx
│
├── settings/                      # Fitness-Konfig (Ziele, Prep-Tage) — Reader/Writer
│   └── FitnessSettingsPanel.tsx
│
├── charts/                        # Fitness-Charts (Recharts + chartTheme, mit a11y-Summary-Wrapper)
│   ├── GewichtTrendChart.tsx
│   └── MakroVerlaufChart.tsx
│
├── import/                        # Import (CSV/Build-Zeit-Asset) — KEIN xlsx im Browser
│   └── FitnessImportPanel.tsx     # nutzt utils/portabel: parseCsv, liesDateiAlsText
│
├── export/                        # Export (portabel.ts) — JSON/CSV der Fitnessdaten
│   └── FitnessExportPanel.tsx
│
├── services/                      # reine Logik + dedup-Mutatoren
│   ├── FitnessService.ts          # Ziele lesen/schreiben, Ist-Aggregation, Selektoren
│   ├── FitnessBridge.ts           # (db)=>void Mutatoren: Kalender/Einkauf/Finanz — dedup, stabile Ids
│   ├── VerzehrService.ts          # „gegessen"-Log (db.gesundheit.<neu> oder db.redOs.fitness)
│   └── FitnessSuche.ts            # Anbindung an MemorySucheService (optional)
│
├── calculations/                  # ZENTRALE, REINE Makrologik (getestet, keine UI-Deps)
│   ├── makros.ts                  # kcal = P*4 + KH*4 + F*9; Tagessumme; Rest-KH; Abweichung
│   └── ziele.ts                   # Ziel-Defaults + Ableitung (P-Gramm ↔ kcal)
│
├── hooks/
│   ├── useFitnessZiele.ts         # liest Ziele (useDB() + Reader), reaktiv
│   └── useHeuteMakros.ts          # kombiniert Plan-Soll + Verzehr-Ist
│
├── models/
│   └── types.ts                   # FitnessZiele, VerzehrEintrag, VorratPos, MealPrepStatus …
│
├── validation/
│   └── guards.ts                  # Zahlen-/Datums-Guards (NaN/negativ → 0, iso()-Datum)
│
├── migrations/
│   └── notes.md                   # (offen/zu entscheiden) ob CURRENT_DB_VERSION-Bump nötig — s. §8
│
├── data/                          # kleine Seeds; große Plan-Daten bleiben in ernaehrung/data/
│   └── seedZiele.ts               # Standard-Ziele (4000/200/125/518.75)
│
└── tests/                         # bzw. *.test.ts neben Service (vitest erkennt beide)
    ├── makros.test.ts
    ├── ziele.test.ts
    ├── FitnessService.test.ts
    └── FitnessBridge.test.ts
```

**Struktur-Validator-Konformität** (`tools/validators/check-structure.mjs`): Alles unter
`apps/health/…` — kein `app/src/features/`, keine neue Top-Level-Domäne, keine neue Root-`.md`.
Diese Doku liegt korrekt unter `docs/fitness/`.

---

## 2. Die echte 6-Punkt-Verdrahtung (EIN Tab `fitness`)

RED Fitness registriert **genau EINEN Tab `fitness`** in der **bestehenden** health-Domäne
(**einmalige** 6-Punkt-Verdrahtung, Muster wie `ernaehrung` — ein Tab je Modul). Es entsteht
**kein neuer Space** — der Tab mappt auf den vorhandenen Space `health`
(`LEGACY_TAB_TO_SPACE`). Die **10 Ansichten** (Heute/Ernährung/Plan/Rezepte/Einkauf/Vorrat/
Meal Prep/Fortschritt/Training/Einstellungen) laufen über einen **modul-internen
View-Umschalter** (`ansicht`-State in `RedFitness`, Muster `RedErnaehrung`), **nicht** über
je einen eigenen Registry-Tab. Deep-Links auf eine Unteransicht laufen über ein
**Hash-Suffix/Query** (z. B. `#health/fitness/plan`), das das Modul mit der URL
synchronisiert (Umsetzung in Phase 2).

> **Bewusst verworfene Alternative:** 10 separate hyphenierte Tab-Ids
> (`fitness-heute` … `fitness-einstellungen`) je als eigener Registry-Eintrag durch die
> 6-Punkt-Kette. Abgelehnt, weil das zu viele Registry-Einträge erzeugt und gegen die
> bestehende Ein-Tab-je-Modul-Konvention (wie bei `ernaehrung`) verstößt.

| # | Datei | Symbol / Stelle | Eintrag |
|---|-------|-----------------|---------|
| 1 | `app/src/app/redOsSpaces.ts` | `type TabId` (ab `:67`) | Union um **einen** Eintrag erweitern: `\| "fitness"`. **Kein** neuer `SpaceId`. |
| 2 | `app/src/app/redOsSpaces.ts` | `LEGACY_TAB_TO_SPACE` (`:328`, `Partial<Record<TabId, SpaceId>>`) | Ein Eintrag: `"fitness": "health",`. (Fallback wäre sonst `"dashboard"` — falsch.) |
| 3 | `app/src/registry/moduleRegistry.tsx` | lazy-Import-Block (`~:19–241`) **+** `MODULES` (`:244`, `Partial<Record<TabId, (c: ModuleCtx) => ReactNode>>`) | `const RedFitness = lazy(() => import("../apps/health/fitness/RedFitness").then((m) => ({ default: m.RedFitness })));` — **ein** `MODULES`-Eintrag: `"fitness": (c) => <RedFitness showToast={c.showToast} onNavigate={c.navigate} />,`. Die Sub-Ansicht wählt das Modul intern (über seinen `ansicht`-State + Deep-Link-Suffix). Render-Fallback bleibt `renderModule(tab, ctx)` (`:753`). |
| 4 | `app/src/registry/navigationRegistry.ts` | `DOMAINS` → health-Domäne (`:221`), `module`-Array | **Ein** sichtbarer Eintrag: `{ tab: "fitness", label: "RED Fitness", icon: "🏋️" }`. Kein `fitnessBadge`, keine versteckten Sub-Tabs — die 10 Ansichten laufen modul-intern. |
| 5 | `app/src/app/redOsRouter.ts` | `VALID_TABS` (`:72`, `TabId[]`) | **Einen** String `"fitness"` ergänzen. (`VALID_SPACES` **unverändert** — kein neuer Space.) |
| 6 | `tools/e2e/smoke.mjs` | `const TABS` (`:60`) | **Ein** Route-String: exakt `"health/fitness"`. |

**Prop-Mapping (kein einheitliches Props-Interface):** `ModuleCtx` hat nur
`{ navigate, changeSpace, showToast }` (`moduleRegistry.tsx:12-16`). RedFitness bekommt
`showToast={c.showToast}` und `onNavigate={c.navigate}` (Muster wie `RedErnaehrung`); die
gewählte Sub-Ansicht steuert das Modul heute über seinen internen
`ansicht`-State. Die Zielstruktur synchronisiert ihn mit dem Hash-Suffix,
**nicht** über eine `tab`-Prop.

**Optionales Zukunfts-Badge** (`NavModul.badge?(db)`): Falls später ein
`fitnessBadge(db)` eingeführt wird, muss es **lazy** über
`registry/navigationBadges.ts` laufen (Muster `heutePlan`/`dringendeSignale`),
damit Fitness-Services nicht in den Boot-Chunk gezogen werden. Anlass und
Privatheitsgrenze sind vorher zu entscheiden; aktuell existiert kein Badge.

---

## 3. Domänen-Lock (`erzwingeApp`) — zwingend korrekt zuordnen

`domainVonTab(tab)` (`navigationRegistry.ts:379`) fällt bei **nicht in `DOMAINS`
registriertem Tab still auf `DOMAINS[0]` = `home` zurück** (Audit-Befund B2, hoch).
Weil der Fitness-Tab in Punkt 4 in der **health-Domäne** steht, liefert
`domainVonTab("fitness").id === "health"` — und `erzwingeApp` (`App.tsx:51-55`):

```
const app = getAktiveApp();
if (app === "alle") return zielTab;
return domainVonTab(zielTab).id === domainVonTab(app).id ? zielTab : app;
```

hält den App-Modus-Lock innerhalb der Health-App korrekt: Startet der Nutzer RED Fitness
als eigene App, sind der `fitness`-Tab (mit seinen 10 internen Ansichten) **und** die übrigen
Health-Tabs erreichbar (gleiche Domäne), fremde Domänen nicht. Ohne Punkt 4 wäre Fitness fälschlich Teil von `home`
(Lock, Breadcrumb, `data-domain`, DomainAtmosphaere/CSS-Tokens, Sub-Nav alle falsch).

**Erbe aus der Shell:** `DomainAtmosphaere`, aktive Domain-Tokens,
App-Switcher-Auffindbarkeit und Haupt-Breadcrumb funktionieren durch die
Health-Zuordnung. Ctrl-K wird dagegen aus `SPACES` aufgebaut; Fitness fehlt in
`spaceRegistry.health.nav` und wird frisch nicht als Modulbefehl gefunden.

⚠️ `changeSpace` (`App.tsx:159-165`) ruft **kein** `erzwingeApp` auf und ist über
Ctrl-K auch im App-Modus erreichbar. Der Pfad ist daher relevant: App-Modus,
Start-URL und Space-Wechsel müssen dieselbe kanonische Routing-Funktion nutzen.

---

## 4. Lazy-Loading, Error-Boundaries, Lade-/Leerzustände

- **Lazy-Loading:** RedFitness wird über `lazy()` in `moduleRegistry.tsx` geladen (Punkt 3),
  gerendert unter `<Suspense fallback={<ViewLoader />}>` (`App.tsx:172`). Fallback = Skeleton
  mit `role=status`/`aria-busy`, nach 8 s `role=alert` mit „Neu laden" (`ViewLoader.tsx`).
- **Error-Boundary:** greift für das Gesamtmodul — `ViewErrorBoundary` ist mit `key={tab}` gemountet
  (`App.tsx:171`), also **frisch bei jedem Tab-Wechsel**; ein Absturz in einer Fitness-View
  trifft derzeit aber auch die interne Fitness-Navigation. Die Zielstruktur hält
  das View-Manifest/Shell-Gerüst außerhalb und setzt je lazy Unteransicht eine
  `key={ansicht}`-Boundary; Guards ergänzen, ersetzen diese Isolation aber nicht.
- **404:** ein Tab ohne `MODULES`-Eintrag rendert die 404-Karte (`renderModule(...) ?? <404>`,
  `App.tsx:174-181`) — daher Punkt 3 für den `fitness`-Tab pflegen.
- **Leerzustände (self-hiding):** durchgängiges Muster aus `DashboardWidgets50.tsx`/`ernaehrung`
  — Karten ohne relevante Daten geben `return null` bzw. zeigen einen freundlichen Leer-/OK-Zustand
  (z. B. „Noch nichts erfasst — jetzt Mahlzeit hinzufügen"). Kein leeres Grid, kein Endlos-Spinner.

---

## 5. WIEDERVERWENDUNGS-MAP (wiederverwenden vor neu)

| Bereich | Wiederverwendetes Symbol / Datei | Verwendung in RED Fitness |
|---|---|---|
| **Store/State** | `useDB()` (`hooks/useDB.ts`) → `[db, update]`, Mutator `(db)=>void` in-place | Alle Views/Reader; Writes **nur** über `ros(db)` (nicht `leseRedOs()`), keine `useMemo`-Deps auf verschachtelte DB-Arrays |
| **Export/Import** | `utils/portabel.ts`: `ladeJsonHerunter`, `ladeCsvHerunter`, `parseCsv`, `liesDateiAlsText`, `ladeIcsHerunter` | `export/`- und `import/`-Panels; **kein** neuer Download/CSV-Code |
| **Karten/Buttons/Layout** | `wow.css`: `.wow-card`, `.wow-card[data-accent]`, `.wow-btn(.primary)`, `.wow-chip`, `.wow-grid`, `.wow-hero`; `TiltCard`, `WowBits` (`Toggle`/`WowSection`) | RedFitness-Shell + alle Karten; Shell-Atmosphäre erben und aktive Domain-Tokens statt harter Farbe verwenden |
| **Charts** | `components/standard/chartTheme.ts` (`chartAchse/chartGitter/chartTooltip`, `CHART_AKZENTE`), Recharts `ResponsiveContainer`, `isAnimationActive={false}` | `charts/GewichtTrendChart`, `MakroVerlaufChart` — **plus** a11y-Summary-Wrapper (`role="img"`/`aria-label`), da bestehende Charts diesen Blind-Spot haben (Audit design-a11y §2) |
| **Icons** | `components/red-os/RedModuleIcon` (Lucide, `aria-hidden`, Fallback `RedDomainIcon`) | Sub-Nav/Karten; ggf. `MODULE_ICONS`-Map um den `fitness`-Tab ergänzen (Ansichts-Icons intern) |
| **Ernährung (Kern!)** | `apps/health/ernaehrung/services/ErnaehrungService.ts` (`zyklusTag`, `tagFuer`, `wocheAb`, `hauptmahlzeiten`, `finisher`, `einkaufFuer`, `dfmt`, `leseHaken/setzeHaken`) + `data/ernaehrungsplan.ts` (`REZEPTE`, `ZYKLUS`, `EINKAUF_A/B`, `MEAL_PREP`, `PLAN_META`) | `mealPlan/`, `recipes/`, `groceries/`, `mealPrep/` **delegieren** — Plan-Daten/Logik werden **nicht dupliziert** |
| **Ernährungs-Bridge** | `apps/health/ernaehrung/services/ErnaehrungBridge.ts` (`mahlzeitenInKalender`, `einkaufAufListe`, `rezepteUebernehmen`, `KAT_NAME`/`ensureKat`, stabile Id `mahlzeit_<datum>`) | `FitnessBridge` ruft diese wieder; für zusätzliche Fitness-Termine eigene stabile Präfixe `fitness_prep_<datum>`, `fitness_training_<datum>` (Modell B, editierbar) |
| **Kalender** | `apps/projects/kalender/services/KalenderService.ts`: `addEvent(NeuesEvent)` (`:47`), `KalenderEvent` (`schema.ts:1355`), Kategorie `color`, Checklist-Item `text`; Dedup gegen `new Set(db.kalender.map(e=>e.id))` | Meal-Prep-/Training-Termine als **echte** Events (Modell B); `recur:"weekly"`+`recurUntil` für wiederkehrende Trainings statt N Einzel-Events; **nicht** in `SYNTH_PREFIXES` eintragen (sonst read-only) |
| **Finance** | `apps/finance/finanzen/services/FinanzenService.ts`: `addEintrag(NeuerFinanzEintrag)` (`:36`, Felder `kat`/`date`, `quelle:"manuell"`), `KategorieEngine.erkenneKategorie` (Kategorie „Fitness" existiert in `FIN_HAENDLER`) | „Einkauf als Ausgabe übernehmen" — **nur im onClick** eines sichtbaren Buttons (nie Effekt/Boot). Idempotenz über additives `refId?`/`refModul?` **oder** Übernahme-Flag im Fitness-Einkauf (offen/zu entscheiden) |
| **Gesundheit (Quelle der Wahrheit)** | `apps/health/gesundheit/services/GesundheitService.ts`: `db.gesundheit.gewicht/wasser/schlaf`, `addWasser`, `addGewicht`, `wasserStreak`, `calcBMI`; `HealthOsService`; gemeinsamer Default `WASSER_ZIEL_ML=2000` | `water/`, `checkins/`, `progress/` lesen/schreiben **hier** — **kein** Zweitspeicher; mehrere Wassereinträge pro Tag werden summiert |
| **Gym/Training** | `apps/health/gym/services/GymService.ts` (`leseGymLogs`, `addGymLog`, `gymWochenStatistik`, `db.redOs.gym.logs`) | `training/`, `TrainingView` **verweisen/aggregieren** — Trainingsdaten bleiben in `db.redOs.gym` |
| **Kraftrechner** | `apps/health/kraftrechner/services/KraftService.ts` (`einRepMax`, `prozentTabelle`, `scheibenProSeite`, rein) | optional in `training/` einbetten (kein Speicher) |
| **Globale Suche** | `apps/…/MemorySucheService.ts` (`MemTyp`, `MEM_LABEL`, `alle(db)`, `zielTab`) | `FitnessSuche`: neuen `MemTyp` (z. B. `"mahlzeit"`) + `MEM_LABEL` + `alle()`-Schleife → Chip erscheint automatisch (Privat-Ausschluss geerbt) |
| **Erinnerungen** | `apps/projects/erinnerungen/services/ErinnerungenService.ts`: `addErinnerung(text,datum,zeit,repeat)` | Meal-Prep-Reminder So/Mi, „heute wiegen" — nur klick-/opt-in-getrieben |
| **Backup/Privacy** | Auto-Backup (`settings/autoBackup.ts`), Voll-JSON, Cloud-E2E (`CloudService`), `darfAnKi` (`ConsentService`), Papierkorb (`PapierkorbService`, `KORB_TYPEN`) | Fitnessdaten in migrations-fähigem Store werden automatisch mitgesichert; KI-Freigabe über `darfAnKi(db, "health")` (Flag `consent.health`); Lösch-Mutatoren ggf. an Papierkorb anschließen |

**Nicht neu bauen:** kein eigener CSV-Parser, kein eigener Download-Helfer, kein eigenes
Chart-Theme, kein zweites Wasser-/Gewicht-Tracking, kein Klon der Plan-Daten.

---

## 6. Verhältnis zu `apps/health/ernaehrung` — Eingliederungs-Strategie (ohne Bruch)

**Ziel:** `ernaehrung` wird zur **Ernährungs-/Plan-Unteransicht von RED Fitness**, ohne den
bestehenden Tab `ernaehrung` zu brechen und ohne Datenmigration.

**Strategie (additiv, rückwärtskompatibel):**

1. **Datenschicht bleibt Single Source of Truth.** `data/ernaehrungsplan.ts` und
   `services/ErnaehrungService.ts`/`ErnaehrungBridge.ts` bleiben **unverändert** an ihrem Ort
   und behalten ihren Häkchen-Store `redOs.ernaehrungEinkauf`. RED Fitness **importiert** diese
   Services in `mealPlan/`, `recipes/`, `groceries/`, `mealPrep/` — es entsteht **keine Kopie**.

2. **View-Wiederverwendung.** Zwei gangbare Wege (offen/zu entscheiden, Empfehlung 2a):
   - **2a (empfohlen):** RedFitness rendert für die internen Ansichten `ernaehrung`/`plan`/
     `rezepte`/`einkauf`/`meal-prep` die **vorhandene** `RedErnaehrung`
     (mit `initialView`-artiger Vorwahl über den internen `ansicht`-State → auf `RedErnaehrung`s
     `Ansicht`-State `"heute"|"woche"|"alle"|"rezepte"|"einkauf"|"prep"` gemappt). Minimal-invasiv:
     `RedErnaehrung` erhält eine optionale `initialAnsicht`-Prop (additiv, Default `"heute"`).
   - **2b:** dünne Fitness-Views, die nur die `ErnaehrungService`-Selektoren konsumieren
     (mehr Kontrolle über Look, mehr Code). Nur falls 2a am `RedErnaehrung`-Layout scheitert.

3. **Alter Tab bleibt gültig.** Der bestehende health-Tab `ernaehrung` (sichtbar in der
   Sidebar) bleibt bestehen und funktioniert weiter. **Empfehlung:** ihn perspektivisch auf
   `versteckt: true` setzen (bleibt via ⌘K/Deep-Link/Alt-Link erreichbar) und den prominenten
   Einstieg auf den `fitness`-Tab (Heute-Ansicht) verlagern — **kein** Hard-Cut, damit Muscle-Memory/Deep-Links
   halten. (offen/zu entscheiden: ob `ernaehrung` sichtbar bleibt oder unter RED Fitness wandert.)

4. **Neuer Mehrwert = das, was `ernaehrung` NICHT hat.** `ernaehrung` zeigt nur den **Soll-Plan**
   (kein Verzehr-Tracking, Plan-Daten statisch an 4000 kcal / 23.07.–31.12.2026 gebunden).
   RED Fitness ergänzt **additiv**: Verzehr-Ist (`nutrition/`, `VerzehrService`), parametrierbare
   Ziele (`calculations/ziele.ts`, statt fix `PLAN_META.ziele`), Vorrat (`pantry/`),
   Fortschritt/Charts (`progress/`, `charts/`), Wasser/Check-ins gekoppelt an `db.gesundheit`.
   **`PLAN_META.ziele`** (`{kcal:4000, protein:200, fett:125, kh:518.75}`) dient als **Seed** der
   Fitness-Ziele, wird aber in einen zentralen Fitness-State kopiert und dort editierbar.

---

## 7. Datenmodell & Speicherort (Kurzfassung; Detail in DATA-MODEL)

Drei Speicherorte im Repo (Audit data-store §4). Zuordnung für Fitness:

- **`db.gesundheit.*` (Haupt-Store, migrations-/backup-fähig):** Wasser, Gewicht, Schlaf,
  Blutdruck, Schritte, Check-ins — **bestehende** Felder (`wasser {date,ml}`, `gewicht {id,date,kg}`)
  bleiben **Quelle der Wahrheit** und werden über Adapter **wiederverwendet** (kein Zweitspeicher),
  `iso()` für Tagesgrenze. Fitness legt hier **keine** neuen Felder an.
- **`db.redOs.fitness.*` (Haupt-Store, selbstheilend je Service):** **entschieden** — alle
  fitness-spezifischen Strukturen: Fitness-Ziele, Meal-Prep-Status, Vorrat und der
  **Verzehr-Log `db.redOs.fitness.mealEntries`** (`{id,date,kcal,protein,fett,kh,quelle?}[]`).
  Via `ros(db)`-Muster selbstheilend + `ros(db)` für Writes (nie `leseRedOs()` schreiben).
  Wird von Voll-JSON-Backup/Cloud + Migration mitgesichert und ist **KI-Export-tabu**
  (liegt unter `redOs`).
- **Freistehender `redOs.<key>`-localStorage:** reine geräte-lokale UI-Zustände (z. B. zuletzt
  gewählte Sub-Ansicht, eingeklappte Sektionen) — **nicht** im Backup/Datenpaket. Der bestehende
  `redOs.ernaehrungEinkauf`-Häkchen-Store bleibt hier.

**Datumsschlüssel-Konvention:** Zeitreihen dem `{id, date, …}`-Muster (`gewicht`/`blutdruck`),
Tages-Aggregate dem `{date, …}`-Muster (`wasser`/`schritte`) folgen. Immer `utils/date.iso()`
(lokale Tagesgrenze), nie UTC-Mischung.

---

## 8. Migration

`CURRENT_DB_VERSION = 2` führt den optionalen Fitness-Teilbaum über ein
idempotentes `migrateToV2` ein. Das payload-freie Migrationsprotokoll, der
Erhalt unbekannter Felder, der Schutz neuerer DB-/Fitness-Versionen und
Legacy-/Korrupt-Fixtures sind umgesetzt. Datei-, Cloud- und AutoSnapshot-
Restore laufen anschließend durch dieselbe Validierungs-, Migrations- und
Sanitizer-Grenze. Vor destruktiven Writes wird der exakte lokale Payload in
IndexedDB gesichert und als optimistische Revision unmittelbar vor dem Write
geprüft. Kein Health- oder Gym-Datensatz wird dabei in Fitness kopiert.

---

## 9. Performance-/Bundle-Strategie

- **Boot-Chunk schlank halten.** RedFitness und alle Fitness-Services werden **nur** lazy über
  `moduleRegistry.tsx` (`lazy(() => import(...))`) geladen — **nie** statisch aus Shell/App/
  Navigations-Boot importiert. Ein `fitnessBadge` existiert aktuell nicht; falls
  später nötig, muss es über den lazy Badge-Chunk laufen, ohne schwere
  Discover-/Finance-Abhängigkeiten in den Index-Chunk zu ziehen.
- **Keine großen Bilder/Import-Libs im Boot.** **Kein** xlsx/SheetJS im Browser (Audit import-cap:
  0 Treffer, bewusst) — der 14-Tage-Plan bleibt **Build-Zeit-Asset** (`ernaehrungsplan.ts`).
  Nutzer-Importe laufen über den bestehenden **CSV-Weg** (`parseCsv`/`liesDateiAlsText`,
  dependency-frei). PDF nur via Stirling-**Sidecar** (kein clientseitiges Parsing). Empfehlung:
  das Excel→TS-Skript nachreichen als `tools/fitness/xlsx-zu-json.py` (Reproduzierbarkeits-
  Lücke, Muster `tools/lexikon/`) — **(offen/zu entscheiden)**.
- **Recharts nur in `charts/`** (Muster: 7 bestehende Recharts-Views), `isAnimationActive={false}`,
  `ResponsiveContainer`; Chart-Views sind eigene lazy Blätter, damit Recharts nicht in den
  Heute-View-Pfad zieht, wenn keine Charts sichtbar sind.
- **Große Plan-Daten** (`ZYKLUS`/`REZEPTE`, ~2400 Zeilen) werden **nicht kopiert**, sondern aus
  `ernaehrung/data/` importiert — sie liegen ohnehin in dessen lazy Chunk.
- **Motion** über `useReducedMotion`-geschützte wow-Bausteine; die
  Shell-`DomainAtmosphaere` nicht im Modul duplizieren —
  keine Ad-hoc-Animationen.
- **Viewport-feste Modulnavigation:** Der Seitenübergang entfernt nach dem
  Blur-Fade den CSS-Filter vollständig (`transitionEnd: filter:none`).
  `blur(0px)` darf nicht stehen bleiben, weil es sonst einen Containing Block
  erzeugt und mobile Fixed-Navigation/Dialoge aus dem Viewport verschiebt.
- **Verifizierter Offline-Kern:** 38 gehashte Dateien (~2,14 MiB), inklusive
  aller zehn Fitness-Views, Ernährung und Gym. Three.js ist wegen des
  vorhandenen Gym-Ziels enthalten; Atlas/MapLibre bleiben lazy außerhalb.

---

## 10. Zentrale Makrologik als reine, getestete Utilities (keine Berechnung in der UI)

Alle Kalorien-/Makro-Rechnungen leben in `calculations/makros.ts` und `calculations/ziele.ts` —
**rein**, ohne React/DOM/DB-Imports, **injizierbare** Werte, deterministisch, mit Vitest neben
der Datei (`makros.test.ts`, `ziele.test.ts`; `vitest.config.ts` erkennt `*.test.ts` und
`__tests__/`). Die UI ruft nur diese Funktionen auf und rendert deren Ergebnis.

**Kern-Formel (Seed-Ziele):**

```
kcal(P, KH, F) = P*4 + KH*4 + F*9            // Kalorien aus Makros in Gramm
```

Standard-Ziele (`data/seedZiele.ts`, aus `PLAN_META.ziele`): **4000 kcal/Tag, 200 g Protein,
125 g Fett (Bereich 120–130 g), Rest-KH ≈ 518,75 g**. Gegenprobe:
`200*4 + 518.75*4 + 125*9 = 800 + 2075 + 1125 = 4000` ✓.

**Vorgesehene reine Funktionen (Signaturen, Detail in DATA-MODEL/CALC-SPEC):**

- `kcalAusMakros(protein, kh, fett): number` — `P*4 + KH*4 + F*9`.
- `restKh(zielKcal, protein, fett): number` — löst KH aus Ziel-kcal:
  `(zielKcal - protein*4 - fett*9) / 4` (→ 518,75 bei den Seed-Werten). NaN/negativ → 0 (guards).
- `tagesSumme(mahlzeiten): {protein, kh, fett, kcal}` — Aggregation über Verzehr/Plan-Einträge.
- `abweichung(ist, ziel): {protein, kh, fett, kcal}` — Differenz Ist↔Soll (Vorzeichen erhalten).
- `fettImZielband(fett): boolean` — 120 ≤ g ≤ 130.
- `zielKcalKonsistent(ziel): boolean` — prüft `kcal ≈ P*4 + KH*4 + F*9` (Rundungstoleranz).

**Tests** decken: Formel-Roundtrip (Ziele ⇄ Rest-KH), Fettband-Grenzen (119/125/131),
Guards (NaN/negativ/0), Tagessumme über leere/gemischte Listen, Abweichungs-Vorzeichen.
Verifikations-Kadenz je Phase: `cd app && npx tsc -b && npx oxlint . && npx vitest run` grün →
`npx vite build` → `react/` neu + `sw.js`-Bump (React: `SHELL`/`ASSETS` in `app/public/sw.js`,
aktuell `v51`; Root-`CACHE` getrennt als `babat-red-v306`) → `smoke.mjs` (ein neuer Tab, Route exakt
`health/fitness`) → `node tools/validators/check-structure.mjs`.

---

## 11. Zusammenfassung der Architektur-Entscheidungen

1. Natives health-Domänen-Modul unter `app/src/apps/health/fitness/`, **ein Tab `fitness`** mit
   modul-internem View-Umschalter (10 Ansichten) + Deep-Link-Suffix, **kein** neuer Space —
   einmalige 6-Punkt-Verdrahtung (Abschnitt 2), korrekt in `DOMAINS` für den
   `erzwingeApp`-Lock (Abschnitt 3).
2. `ernaehrung` wird **eingegliedert** (Plan/Rezepte/Einkauf/Meal-Prep als Fitness-Unteransichten
   über die bestehenden Services/Views), **nicht** dupliziert; alter Tab bleibt gültig (Abschnitt 6).
3. Verzehr-Ist, parametrierbare Ziele, Vorrat, Fortschritt, Wasser/Check-ins sind der **neue**
   Mehrwert — gekoppelt an die bestehenden Quellen der Wahrheit (`db.gesundheit`, `db.redOs.gym`).
4. Makrologik ist **reine, getestete Utility** (`calculations/`), nie in der UI gerechnet.
5. Local-first, backup-/consent-konform (KI-tabu ohne `consent.health`-Freigabe), lazy geladen,
   kein Boot-Chunk-Bloat, kein xlsx/Bild-Ballast, Wiederverwendung vor Neubau.

**Offene Punkte (zu entscheiden):** sichtbar/versteckt-Status des Alt-Tabs `ernaehrung`;
Finance-Übernahme-Idempotenz (`refId?`-Feld vs. Flag); Badge-Anlass; ob ein
Excel→TS-Reproduzierbarkeits-Skript nachgereicht wird; ob 2a (RedErnaehrung wiederverwenden)
oder 2b (dünne eigene Views) für die Ernährungs-Unteransichten.
