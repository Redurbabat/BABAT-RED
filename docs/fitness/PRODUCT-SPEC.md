# Produkt-Spezifikation — RED Fitness (PHASE 0)

> **Audit-Stand:** 2026-07-25 · Basis `origin/main`
> `69f587de1a6fc2b75c83effc813a6f725d901d74`.
> Dieses Dokument beschreibt das Zielprodukt. Bei Abweichungen zwischen älteren
> Soll-Abschnitten und dem aktuellen Code gilt der folgende Ist-Stand.

---

## 0. Verifizierter Ist-Stand auf `main`

| Phase | Status | Beleg / Abgrenzung |
|---|---|---|
| 0 — Audit | **abgeschlossen und neu abgeglichen** | Acht Dokumente unter `docs/fitness/` plus `TASKS-FITNESS.md` vorhanden |
| 1 — Datenbasis | **technisches Fundament vorhanden, Abnahme offen** | Modelle, `RedOs.fitness?`, State-Service, Health-Adapter, Makro-/Mengenlogik und Zod-Schemas; 33 fokussierte Tests grün |
| 2 — Shell | **nutzbarer Haupt-Tab, Abnahme offen** | Ein Lazy-Tab `#/health/fitness`, zehn interne Ansichten und Health-Zuordnung vorhanden |
| 3–10 | **offen** | Die meisten Ansichten sind Platzhalter oder Links in bestehende Module |

Vor Phase 3 ist eine Stabilisierungswelle Pflicht. Release-Blocker sind:

- Backup- und Restore-Formate vereinheitlichen; vor jedem überschreibenden Import
  einen Snapshot anlegen und Arrays beim Modus „Zusammenführen“ nicht still ersetzen.
- Fitness-Sanitizer in echte Restore-Pfade hängen, mutationssichere Reads herstellen
  und eine nachvollziehbare, idempotente Migration mit Legacy-Fixtures ergänzen.
- Consent und aktive Ziele auf jeweils eine Quelle reduzieren; Wasseraufnahme und
  Wasserziel systemweit konsistent berechnen.
- Echte Unteransichts-Deep-Links samt Back/Forward, validierte Persistenzwerte,
  App-Modus-Normalisierung, 44-px-Mobile-Navigation und einen Health-Dashboard-Einstieg liefern.
- Die Shell-Domänenwelt und deren CSS-Tokens erben; keine zweite Aurora-Ebene und
  keine fest verdrahtete Korallfarbe im Modul.

Die nachfolgenden Abschnitte bleiben der verbindliche MVP-Zielkatalog. Eine beschriebene
Funktion gilt erst dann als implementiert, wenn `TASKS-FITNESS.md` sie ausdrücklich als
verifiziert markiert.

---

## 1. Vision & Scope

**RED Fitness** ist der Körper-Coach von BABAT RED: ein Ort, an dem Ernährung, Meal Prep, Einkauf, Vorrat und Training zusammenlaufen und der jeden Tag konkret sagt, *was jetzt zu tun ist* — was zu essen, was zu kaufen, was zu kochen, was zu trainieren, und ob die Makro- und Kalorienziele erreicht werden.

RED Fitness ist ein **natives Modul der bestehenden React/TS/Vite-PWA**, KEINE
separate App, kein Next.js, keine zweite PWA, keine neue Auth/DB. Es lebt unter
`app/src/apps/health/fitness/`, ist regulär in die **health-Domäne**
eingehängt und erbt deren aktuelle Domainwelt und CSS-Tokens.

**Verhältnis zum bestehenden `apps/health/ernaehrung`:** RED Fitness **gliedert das Ernährungsmodul ein und baut darauf auf — es dupliziert es NICHT.** Der 4000-kcal-Plan (`data/ernaehrungsplan.ts`, `ErnaehrungService.ts`, `ErnaehrungBridge.ts`) bleibt die Quelle für Plan-Daten, Zyklus-Logik und die Kalender-/Einkauf-/Rezept-Übernahme. RED Fitness ergänzt die heute fehlenden Bausteine: **Verzehr-Tracking (was wurde wirklich gegessen), Vorrat, Fortschritts-Kopplung an `db.gesundheit` und Training** — und stellt alles unter ein gemeinsames Dach mit einheitlicher Navigation. **(offen/zu entscheiden)** ob `ernaehrung` langfristig als eigener Tab bestehen bleibt oder vollständig in `fitness` aufgeht (empfohlen: zunächst beide, `ernaehrung` als eingebettete Ansicht wiederverwenden).

**Leitprinzipien (aus dem Repo-Boden):**
- **Local-first, kein Server.** Daten in `localStorage` (`meinOrganizer_v4`) + IndexedDB.
- **Backup nach Schutzklasse:** Cloud-E2E über `CloudService.ts` ist verschlüsselt; Voll-JSON-Backup und lokale Auto-Snapshots sind derzeit Klartext. Restore-Umschläge müssen vor Phase 3 vereinheitlicht und getestet werden.
- **Fitnessdaten sind KI-tabu ohne explizite Freigabe.** `darfAnKi(db, "health")` in `ConsentService.ts` ist **Default `health=false`** — Gesundheits-/Fitnessdaten gehen ohne Opt-in nirgends an externe KI; Datenpaket-Export nur bei `mitGesundheit`.
- **Additiv, nie Bestehendes brechen.** Kein Feld löschen, keine bestehende Quelle der Wahrheit duplizieren (`db.gesundheit`, `db.redOs.gym.logs`, `db.rezepte`, `db.kalender`, `db.einkaufsliste`).

**Scope MVP:** Ernährungs-Tagesführung + Makro-Tracking, 14-Tage-Plan (Wiederverwendung), Rezepte, Einkauf (7-Tage), Vorrat, Meal Prep, Fortschritt (Gewicht/Makros gegen Ziele), leichtes Training (Kopplung an Gym), Einstellungen (Ziele/Meal-Prep-Tage).

---

## 2. Die 10 Hauptansichten

Umschaltung über ein zentrales, typisiertes View-Manifest, Standard = **Heute**.
Jede Unteransicht besitzt einen Hash-Deep-Link. Die Health-Welt wird von der
Shell geerbt; das Modul rendert keine zweite Atmosphäre und hardcodiert keine
Domainfarbe.

### 2.1 Heute
Die Startansicht: „Was jetzt?". Zeigt Datum, aktuellen Zyklustag (`zyklusTag(datum)`), die Mahlzeiten des Tages als abhakbare Karten und **live die Makro-Balken (Protein/KH/Fett/kcal) gegen die Tagesziele** — gespeist aus dem, was bereits abgehakt/gegessen wurde, nicht nur aus dem Soll. Meal-Prep-Hinweis an So/Mi. Schnell-Buttons: „gegessen", „Wasser +250/+500", Sprung zu Einkauf/Plan. Erweitert die heutige `RedErnaehrung`-Heute-Ansicht um echtes Verzehr-Tracking.

### 2.2 Ernährung
Die kuratierte Nährwert-/Mahlzeiten-Sicht (heutiges `ernaehrung`-Modul eingebettet): Wochen- und „Alle Tage bis 31.12."-Übersicht des 14-Tage-Zyklus (`wocheAb`, `alleTageBisEnde`), Makro-Zusammensetzung je Tag, Gemüse-/Obst-Fokus. Reine Anzeige des Soll-Plans; Übernahme-Buttons in Kalender/Einkauf/Rezepte (`ErnaehrungBridge`).

### 2.3 Plan
Der Ernährungsplan als Ganzes: `PLAN_META` (Titel, Zeitraum `2026-07-23`–`2026-12-31`, Zyklus 14 Tage, Ziele), Zyklus-Navigator, Meal-Prep-Rhythmus. Hier wird der Plan **umgeschaltet oder parametrisiert** — Zeitraum, Kalorienziel, Meal-Prep-Tage. **(offen/zu entscheiden)** ob mehrere Pläne nebeneinander möglich sind (aktuell EIN statischer Plan im Code).

### 2.4 Rezepte
Die 18 Plan-Rezepte (`REZEPTE`, Codes B1–B3/L1–L6/D1–D6/S1–S3) mit Zutaten, Zubereitung, Makros und Quelle. „In meine Rezepte übernehmen" (`rezepteUebernehmen` → `db.rezepte` als `{id,name,kat,port,zeit,zutaten,anleitung}`, dedup). Filter/Suche über Kategorie und Makros. Anschluss an die globale Suche über RED Memory (Typ `rezept` existiert bereits).

### 2.5 Einkauf
Wochen-Einkaufsliste A (Tage 1–7) / B (Tage 8–14) — `einkaufFuer(datum)`, `EINKAUF_A` (40) / `EINKAUF_B` (37). Häkchen gerätelokal (`redOs.ernaehrungEinkauf`, `leseHaken/setzeHaken`). „Auf die Einkaufsliste übernehmen" (`einkaufAufListe` → `db.einkaufsliste`, dedup by Name). Neuer MVP-Baustein: **„Das fehlt noch"** = Einkauf minus Vorrat (siehe 2.6). Optional als Ausgabe übernehmen (siehe Nutzerflüsse).

### 2.6 Vorrat
**Neu im MVP.** Was ist an Zutaten/Portionen zu Hause? Manuell pflegbarer Bestand (Menge/Einheit, optional Haltbarkeit). Der Vorrat wird gegen die Wochen-Einkaufsliste gerechnet → „Das fehlt noch". Meal-Prep verbraucht Vorrat, Kochen reduziert Portionen. Datenort ist im vorhandenen Phase-1-Modell entschieden: `db.redOs.fitness.pantryItems` plus `pantryTransactions` (selbstheilend, `ros(db)` für Writes). Ein Reservierungsmodell für geplante Meal-Prep-Verbräuche fehlt noch.

### 2.7 Meal Prep
Die 5 Meal-Prep-Zeilen (`MEAL_PREP`: So/Mi Woche A, So/Mi Woche B, Täglich) mit Zeitpunkt, „für Tage", Kohlenhydrat-/Protein-/Gemüse-Komponente und Ablauf. Als Kalender-Termine übernehmbar (Modell B, stabile Id `fitness_prep_<datum>`). „Erledigt"-Abhaken füllt den Vorrat mit den vorgekochten Portionen.

### 2.8 Fortschritt
**Neu im MVP.** Kopplung an die zentrale Quelle der Wahrheit `db.gesundheit`: Gewichtsverlauf (`gewicht: {id,date,kg}`, `addGewicht`), Makro-/Kalorien-Ist gegen Ziel über Zeit (aus dem Verzehr-Log), Wasser (`addWasser`, Zielkonstante vereinheitlichen — siehe Nicht-Ziele), optional Schlaf/Schritte. Charts via Recharts + `chartTheme.ts` (Muster `GesundheitWoche.tsx`, `GymVerlaufChart.tsx`). **A11y:** Chart-Wrapper mit `role="img"`/`aria-label`-Zusammenfassung (schließt die im Audit gefundene Chart-a11y-Lücke).

### 2.9 Training
Leichte Trainings-Sicht, koppelt an das bestehende Gym-Modul: `GymService` (`db.redOs.gym.logs`, `GymLog {id,datum,uebungId,gewicht,wdh,saetze}`), Übungen/Pläne aus `data/uebungen.ts`/`trainingsplaene.ts`. RED Fitness dupliziert das Training NICHT, sondern zeigt „heutiges Training" und Kraft-PR und verlinkt in `gym`. Trainings-Termine optional in den Kalender (`fitness_training_<datum>`, ggf. `recur:"weekly"`).

### 2.10 Einstellungen
Ernährungsziele (kcal/Protein/Fett/KH), Meal-Prep-Tage (So+Mi), Wasserziel, Plan-Zeitraum, Einheiten. Alle Werte editierbar. Consent-Hinweis: Fitnessdaten sind KI-tabu ohne `health`-Opt-in. Backup-/Export-Hinweis. Import-Einstieg (CSV/Plan).

---

## 3. Mobile-Navigation

Innerhalb von RED Fitness eine feste 5-Punkt-Bottom-Nav (Muster App-weite Mobile-Nav, `min-height:44px`, `env(safe-area-inset-*)`):

**Heute · Plan · Einkauf · Fortschritt · Mehr**

„Mehr" öffnet die restlichen Ansichten (Ernährung, Rezepte, Vorrat, Meal Prep, Training, Einstellungen). Auf Desktop erscheinen alle 10 Ansichten als Umschalter-Chips. Der Health-Domänen-Rahmen (Sub-Nav, `data-domain="health"`, aktuelle `DomainAtmosphaere` und CSS-Tokens) wird über die korrekte 6-Punkt-Verdrahtung automatisch geerbt — **zwingend**, sonst `domainVonTab`-Fallback auf `home` (Audit-Befund B2).

---

## 4. Kern-Nutzerflüsse

### 4.1 Mahlzeit abhaken → Makros
Nutzer öffnet **Heute**, hakt eine Mahlzeit als „gegessen" ab → ein Verzehr-Eintrag wird geschrieben (date-basiert, `iso()`-Tagesgrenze, Muster `db.gesundheit`-Arrays) → die Makro-Balken (Protein/KH/Fett/kcal) aktualisieren sich sofort gegen die Tagesziele. Kalorien-Konsistenz: **kcal = P×4 + KH×4 + F×9** (eine gemeinsame Formel-Funktion).

### 4.2 Einkauf 7 Tage → „Das fehlt noch" → Vorrat
Nutzer wählt die aktuelle Woche (A/B) → sieht die 7-Tage-Einkaufsliste → RED zieht den **Vorrat** ab und zeigt „Das fehlt noch" → mit einem Klick auf die zentrale Einkaufsliste (`einkaufAufListe`, dedup). Nach dem Einkauf: gekaufte Posten in den **Vorrat** buchen.

### 4.3 Meal Prep
An So/Mi zeigt Heute den Meal-Prep-Hinweis → Nutzer öffnet **Meal Prep** → hakt eine Prep-Zeile als erledigt ab → die vorgekochten Portionen füllen den **Vorrat** und decken die „für Tage"-Spanne ab. Optional Prep-Termine im Kalender (`fitness_prep_<datum>`).

### 4.4 Wiegen
Nutzer trägt sein Gewicht ein → schreibt über `addGewicht(kg, date)` direkt in `db.gesundheit.gewicht` (KEINE zweite Quelle) → erscheint in **Fortschritt** und in der bestehenden Gesundheits-Übersicht. BMI via `calcBMI(groesse, kg)` (einzige Quelle).

### 4.5 Import
Nutzer importiert Plan-/Rezeptdaten. **MVP-Weg:** CSV über den bestehenden dependency-freien Pfad (`parseCsv`/`liesDateiAlsText` in `portabel.ts`). Der 4000-kcal-Plan selbst bleibt als Build-Zeit-Asset (`data/ernaehrungsplan.ts`, Muster Lexikon). **Kein xlsx-Parsing im Browser** (Audit bestätigt: 0 Treffer, keine Dependency) — xlsx nur über Build-Zeit-Konvertierung. Details in der Import-Spec.

---

## 5. Onboarding (7 Schritte, überspringbar)

Beim ersten Öffnen von RED Fitness ein leichter Wizard (jeder Schritt „Überspringen", ganz am Anfang „Alles überspringen"; Zustand gerätelokal, z. B. `redOs.fitnessOnboarding`):

1. **Willkommen** — was RED Fitness tut, Local-first- & Privacy-Hinweis (Fitnessdaten KI-tabu).
2. **Ziel wählen** — Halten / Aufbauen / Definieren; setzt sinnvolle Startwerte.
3. **Kalorien- & Makroziele** — Standardwerte vorbelegt (siehe §6), alle Felder änderbar.
4. **Körperdaten** — Größe (`db.gesundheit.groesse`) + Startgewicht (`addGewicht`), optional Zielgewicht (`gewichtZiel`). Alles optional.
5. **Meal-Prep-Tage** — Standard So + Mi, frei wählbar.
6. **Plan übernehmen** — 14-Tage-Plan aktivieren; optional Rezepte/erste Woche in Kalender/Einkauf übernehmen.
7. **Erinnerungen & KI** — optionale Tages-Erinnerung (`addErinnerung`) + expliziter Consent-Schalter für KI-Auswertung (Default aus). Abschluss → Heute.

---

## 6. Ernährungsziele (Standardwerte + alles änderbar)

Seed-Standardwerte (aus `PLAN_META.ziele` + Auftrag):

| Ziel | Standardwert | Bereich/Hinweis |
|------|--------------|-----------------|
| Kalorien | **4000 kcal/Tag** | frei änderbar |
| Protein | **200 g/Tag** | frei änderbar |
| Fett | **125 g/Tag** | Zielbereich **120–130 g** |
| Kohlenhydrate | **≈ 518,75 g/Tag** | Rest-KH, ergibt sich rechnerisch |
| Meal Prep | **Sonntag + Mittwoch** | frei wählbar |
| Wasser | **(offen/zu entscheiden)** | EINE Konstante festlegen — Audit: heute divergent 2000 vs. 3000 ml |

**Kalorien-Formel (verbindlich, eine Quelle):** `kcal = Protein×4 + KH×4 + Fett×9`. Gegenprobe Seed: 200×4 + 518,75×4 + 125×9 = 800 + 2075 + 1125 = **4000 kcal** ✓.

**Alle Werte sind in §2.10 Einstellungen und im Onboarding-Schritt 3 änderbar.** Bei Änderung eines Ziels bleiben die übrigen konstant; KH kann optional als „Rest auf kcal" automatisch nachgezogen werden **(offen/zu entscheiden)**. Ziele liegen im vorhandenen Phase-1-Modell in `db.redOs.fitness.nutritionGoals`. Vor Phase 3 wird ein einziges kanonisches Aktivziel festgelegt; aktuell konkurrieren `NutritionGoal.aktiv`, `settings.aktivesZielProfilId` und `profile.aktivesZielProfilId`.

---

## 7. Nicht-Ziele & Disclaimer

- **Keine medizinische, ernährungswissenschaftliche oder Trainings-Beratung.** RED Fitness ist ein persönliches Organisations- und Tracking-Werkzeug. Werte und Pläne sind Richtwerte, keine ärztliche Empfehlung. Sichtbarer Hinweis in Einstellungen und Onboarding (Muster „nur informativ" aus `PromilleService`).
- **Keine Diagnose, keine Kalorienvorgabe als Gesundheitsversprechen.** Der 4000-kcal-Plan ist ein hinterlegter Beispielplan, kein für alle passendes Ziel.
- **Keine automatische Schreibung in Finanzen/Kalender/Gesundheit ohne sichtbaren Klick.** Jede Übernahme ist klick-getrieben (Muster `addEintrag`/`einkaufAufListe`).
- Fitnessdaten gehen nur bei explizitem `health`-Consent an KI. Cloud-Backup
  ist E2E-verschlüsselt; manuelle Voll-Backups und lokale Snapshots sind
  dagegen Klartext und benötigen eine sichtbare Warnung.
- **Kein Doppel bestehender Systeme:** Tracking bleibt in `db.gesundheit`, Training in `db.redOs.gym`, Rezepte in `db.rezepte` — RED Fitness liest/schreibt dort, ersetzt sie nicht.

---

## 8. MVP-Abnahmekriterien (35-Punkte-Checkliste)

**Navigation & Rahmen**
- [ ] 1. Tab `fitness` ist über die volle 6-Punkt-Verdrahtung eingehängt (TabId, LEGACY_TAB_TO_SPACE→`health`, moduleRegistry, navigationRegistry health-Domäne, VALID_TABS, smoke.mjs).
- [ ] 2. `domainVonTab("fitness").id === "health"` (kein `home`-Fallback); Breadcrumb, Sub-Nav und aktuelle Health-Domainwelt korrekt, ohne harte Modulfarbe.
- [ ] 3. `#/health/fitness` und `#/health/fitness/<view>` laden kanonisch;
      Back/Forward, Titel, Boot/hashchange und `erzwingeApp` bleiben konsistent.
- [ ] 4. Mobile-Nav Heute/Plan/Einkauf/Fortschritt/Mehr, Touch-Ziele ≥44px, kein Horizontal-Overflow auf 360–390px.
- [ ] 5. RED Fitness erscheint automatisch im App-Umschalter und in der Health-Kachel.

**Heute & Makros**
- [ ] 6. Heute zeigt Datum, Zyklustag, Tages-Mahlzeiten und Makro-Balken gegen Ziele.
- [ ] 7. Mahlzeit „gegessen" abhaken schreibt einen date-basierten Verzehr-Eintrag (`iso()`).
- [ ] 8. Makro-Balken aktualisieren sich sofort aus dem Verzehr-Log.
- [ ] 9. Kalorien werden überall via `kcal = P×4 + KH×4 + F×9` gerechnet (eine Funktion).
- [ ] 10. Wasser +250/+500 schreibt über `addWasser`; EINE Wasserziel-Konstante.

**Plan & Ernährung**
- [ ] 11. 14-Tage-Zyklus korrekt (`zyklusTag` robust vor Planstart), Woche/Alle-Tage-Ansicht.
- [ ] 12. Plan-Ziele stammen aus zentralem Fitness-State, nicht isoliert aus `PLAN_META`.
- [ ] 13. Meal-Prep-Hinweis erscheint an So/Mi.

**Rezepte**
- [ ] 14. 18 Rezepte mit Zutaten/Makros/Quelle sichtbar.
- [ ] 15. „In meine Rezepte übernehmen" schreibt dedupliziert in `db.rezepte`.
- [ ] 16. Rezepte in der globalen Suche (RED Memory) auffindbar.

**Einkauf & Vorrat**
- [ ] 17. Wochen-Einkaufsliste A/B korrekt (`einkaufFuer`), Häkchen persistieren (`redOs.ernaehrungEinkauf`).
- [ ] 18. „Auf Einkaufsliste übernehmen" schreibt dedupliziert in `db.einkaufsliste`.
- [ ] 19. Vorrat pflegbar (Menge/Einheit) in eigenem Fitness-State.
- [ ] 20. „Das fehlt noch" = Einkauf minus Vorrat wird korrekt berechnet.
- [ ] 21. Gekaufte Posten in den Vorrat buchbar.

**Meal Prep**
- [ ] 22. 5 Meal-Prep-Zeilen mit Ablauf sichtbar.
- [ ] 23. Prep-Termine als echte, editier-/löschbare Kalender-Events (Modell B, stabile Id `fitness_prep_<datum>`, dedup gegen `db.kalender`).
- [ ] 24. Prep „erledigt" füllt den Vorrat.

**Fortschritt & Wiegen**
- [ ] 25. Wiegen schreibt über `addGewicht` in `db.gesundheit.gewicht` (keine zweite Quelle).
- [ ] 26. Gewichtsverlauf-Chart + Makro-/kcal-Ist gegen Ziel über Zeit.
- [ ] 27. BMI via `calcBMI` (einzige Quelle) angezeigt.
- [ ] 28. Charts nutzen `chartTheme.ts` und haben `role="img"`/`aria-label`-Zusammenfassung.

**Training**
- [ ] 29. Heutiges Training + Kraft-PR aus `db.redOs.gym.logs` (kein Doppel), Link nach `gym`.

**Einstellungen & Ziele**
- [ ] 30. Alle Ziele (kcal/P/F/KH), Meal-Prep-Tage, Wasserziel, Zeitraum editierbar und persistent.
- [ ] 31. Änderung eines Ziels lässt übrige konsistent; Disclaimer sichtbar.

**Onboarding, Privacy, Qualität**
- [ ] 32. 7-Schritte-Onboarding, jeder Schritt und das Ganze überspringbar; Zustand persistent.
- [ ] 33. Fitnessdaten KI-tabu ohne `health`-Consent (`darfAnKi`);
      direkte `redOs.fitness`-Daten bleiben aus dem Datenpaket, und Bridges nach
      Kalender/Einkauf/Rezepte werden separat auf semantische Leaks getestet.
      Cloud-Backup bleibt verschlüsselt; Klartext-Backups warnen sichtbar.
- [ ] 34. Verifikations-Gate grün: `tsc -b` + `oxlint` 0 Fehler, `vitest run` grün (reine Service-Logik mit injizierter DB/fakeRng), `vite build`, `smoke.mjs` inkl. `"health/fitness"`, `check-structure.mjs`.
- [ ] 35. Bei Laufzeitänderungen `react/`-Build mitcommittet und
      `app/public/sw.js` gebumpt; Root-`sw.js` nur bei Vanilla-Änderungen.
      Beide Worker löschen ausschließlich ihre eigenen Cache-Namespaces.

---

## 9. Nicht im ersten MVP (nur vorbereiten)

Die folgenden Punkte werden im Datenmodell/an der Architektur **nur so vorbereitet**, dass sie später ohne Bruch andocken — im MVP aber **nicht** gebaut:

- **Barcode-Scanner** für Lebensmittel — später via Kamera; Vorrats-/Verzehr-Schema so gestalten, dass ein externer Produktschlüssel additiv passt.
- **Externe Nährwert-/Lebensmittel-APIs** (z. B. OpenFoodFacts) — RED betreibt nichts selbst; ein optionaler Sidecar-/API-Andock (Muster `SidecarService`) ist später denkbar, nicht MVP.
- **Wearables/Fitness-Tracker** (Schritte/Herzfrequenz/Schlaf automatisch) — heute nur manuelle Erfassung (`db.gesundheit.schritte` etc.); Import-Punkt offen halten.
- **Foto-Erkennung von Mahlzeiten** — KI-Bildanalyse; bleibt außen vor, Verzehr-Log bleibt manuell.
- **Selfservice-xlsx-Import** — bleibt Build-Zeit-Weg; erst bei echtem generischem Bedarf als bewusster, freigegebener Dependency-Entscheid.
- **KI-Coach/Auswertung** — nur mit explizitem `health`-Consent, als spätere additive Schicht über dem bestehenden `kiChat`-Choke-Point.

Diese Liste ist bewusst kurz gehalten: alles hier ist „vorbereiten, nicht bauen", damit der MVP klein, ehrlich und local-first bleibt.
