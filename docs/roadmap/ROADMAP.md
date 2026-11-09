# Verbindliche Aufgaben — BABAT RED

Stand: 2026-10-30 · Nutzerauftrag: alle sieben empfohlenen Strukturverbesserungen.

Dies ist die einzige priorisierte Aufgabenquelle. `WOCHE.md` protokolliert
Ergebnisse; `BACKLOG-500.md` und ältere Audit-/Ideenlisten sind Referenzen,
keine konkurrierenden Arbeitsaufträge. Bei neuen Nutzeraufträgen diese Tabelle
aktualisieren. Eine laufende Welle zuerst abschliessen und verifizieren.

## Neuer Nutzerauftrag: RED Morph Plattform-Redesign (2026-11-08)

- **Priorität:** Bestehende elf Implementierungsdomänen, Daten und Routen bewahren; sichtbare Oberfläche für iPhone, Android, Tablet, Windows und macOS systematisch neu gestalten.
- **Welle 1 / aktueller Feature-Branch:** globaler RED-Morph-Shell-Adapter für Desktop/Tablet/Telefon, kontrastierte Graphit-/Rot-/Stein-Themen, mobile Dock-Materialien und native iPhone-Tools. Draft-PR zur Prüfung; keine Änderung an main oder Live-Deployment.
- **Verifikation:** Statische Plattform-Vertragstests und Codemagic-Swift-Parse ergänzt. Browser-Build, Performance, Accessibility, Simulator und echtes iPhone bleiben getrennte Freigabegates; eine unsignierte IPA ist nicht installierbar.
- **Weitere Wellen:** alle elf Produkt-Apps in priorisierten Modulen überarbeiten; danach plattformspezifische Tablet-/Desktop-Arbeitsweisen, native Packaging-Fragen und signierte iPhone-Abnahme.
- **Ausführlicher Vertrag:** [RED Morph Plattform 2026-11](../design/RED_MORPH_PLATTFORM_2026-11.md).

## Neuer Nutzerauftrag: iPhone Clean Studio (Codemagic, 2026-11-01)

- **Implementiert im Feature-Branch:** native Ordnerfreigabe, Vorschau, explizites Start-Sortieren, Rückgängig, lokale Dateityp-Kategorien und optionales Jev-Schlüsselfeld ohne persistierte Geheimnisse.
- **Prüf-Gate:** Swift-Kategorie-Tests und statische Sicherheitsprüfungen; vollständiger Xcode-/Codemagic-Build und Prüfung am echten iPhone stehen noch aus.
- **Umfangsgrenze:** bestehende iOS-WebView-Hülle, kein Android-Build und keine Änderung an der Cloudflare-Webapp. Details: [Clean Studio iOS](../architecture/CLEAN_STUDIO_IOS.md).

## iPhone-Erweiterung: Safe Areas und Apple Health (2026-11-01)

- **UI:** Statusleiste/Dynamic Island freigehalten; native Aktionen „Dateien“ und „Apple Health“ erhalten mit `safeAreaInset` ihren eigenen Bereich unter der bestehenden Web-Navigation. Die Web-App und ihre Daten bleiben unverändert.
- **HealthKit:** nativer Leseberechtigungsdialog für Schritte, aktive Energie, Ruhepuls und Schlaf; sieben Tage lokale Trends und Durchschnitte; kein Health-Upload, keine Diagnose. Details: [iPhone-Shell + HealthKit](../architecture/IOS_NATIVE_HEALTH_SHELL.md).
- **Abnahmekriterien:** Codemagic-Tests und Swift-Kompilierung grün; **signierter iPhone-Test** mit HealthKit-Profil, Berechtigungsablehnung, Dynamic Island und Dock-Gesten erforderlich. Bis dahin keine Behauptung einer erfolgreich installierbaren HealthKit-App.

## Jetzt: Strukturkonsolidierung

| Paket | Umfang | Abschlusskriterium |
| --- | --- | --- |
| S1 — Orientierung | Aufgabenquellen, Strukturübersicht und App-Map abgleichen | README/Handoff/Verlauf verweisen hierher; physische und sichtbare Domänen klar getrennt |
| S2 — Registry | Statischer Katalog im Kernel, Kompatibilitätsadapter für Badges und alte Imports | Keine Runtime-Navigation im Produktkatalog; Bestand, Labels, Sichtbarkeit und private Klassifikation durch Tests erhalten |
| S3 — Schutz | Vorhandenen Strukturvalidator in CI aufnehmen | `npm run test:structure` läuft lokal und in jedem CI-Lauf; aktuelle App-Map passt zum Code |
| S4 — Zuständigkeiten | Schema, Wissensgraph, KI-Ansicht, Lexis und CSS zerlegen | Alte Schema-Exports, Datenformen, Routen, Engine-Cleanup, Formularentwürfe und CSS-Reihenfolge bleiben erhalten; TypeScript/Lint/Tests/Build bestehen |
| S5 — Überschneidungen | Reader, Statistik und Konjugation fachlich zuordnen | Zuständigkeiten und Datenhaltung dokumentiert; bestehende Spezialansichten und Inhalte erreichbar; keine automatische Datenzusammenführung |

Implementierungs- und Prüfstatus: [Strukturkonsolidierung](../architecture/STRUKTUR_KONSOLIDIERUNG.md).
Die Implementierung S1–S5 ist abgeschlossen; Verifikation und bereits in `main`
bestehende Prüfblocker stehen im verlinkten Bericht. Merge und Deployment sind
noch nicht erfolgt.

## Jetzt: Prüfblocker beseitigen (Fortsetzung)

| Paket | Umfang | Abschlusskriterium |
| --- | --- | --- |
| T1 — Touch Kit | Fehlende Skill-Dateien aus dem gepinnten Stand zurückholen, legitime Dock-Anpassungen erhalten und nachgewiesene Test-/Darstellungsfehler korrigieren | Vollsuite ohne ausgeschlossene Tests; ursprüngliche Upstream-Hashes plus exakt belegte Patches geprüft; Herkunftswächter in CI |
| T2 — Startkosten | Überflüssige Tailwind-Quellen ausschliessen, schwere optionale Bedienelemente erst bei Bedarf laden und den Papierkorb vom schweren Wissensdienst entkoppeln | Bestehende JS-/CSS-Bundlebudgets ohne Erhöhung einhalten; Profile, Musik, Tastaturbedienung und gespeicherte Queue im Browser geprüft |

T1 und T2 sind umgesetzt und verifiziert: 4016 Unit-Tests, Herkunftswächter,
Bundlebudgets und die neuen Browserprüfungen bestehen. Nachweise:
[Test- und Bundle-Reparatur](../architecture/TEST_UND_BUNDLE_REPARATUR.md).

**T3 — als Nächstes:** Die weiterhin fehlschlagende Laufzeit-Performanceprüfung
profilieren: Long Tasks und Layout-Shifts an den konkreten Bereichsstarts
beheben. Der unveränderte main-Build scheitert ebenfalls; Grenzwerte bleiben
verbindlich. Keine pauschale Produktivfreigabe aus den bestandenen Grössenbudgets ableiten.

## Danach

### Aktiver Nutzerauftrag 31. Oktober 2026: alle offenen PRs abgleichen

Die bestätigte Strategie lautet „Fehlende Funktionen gezielt übertragen“.
Aktueller Nachweis und verbleibende Lücken:
[PR-Konsolidierung](../reports/PR-KONSOLIDIERUNG-2026-10-31.md).
Neue Dock- und Paket-PRs sind lokal integriert; die Juli-PRs werden gegen die
heutigen Fachmodule geprüft und fehlende Funktionen additiv portiert.
Kein blindes Zurücksetzen alter Architektur, keine destruktive Datenreparatur.
Main-Push ist ausdrücklich freigegeben; bekannte Performance-/Windows-Befunde
dürfen dokumentiert bleiben, neue Regressionen nicht. Finale Gesamtabnahme
und vollständige PR-Bereinigung stehen noch aus.

Fortsetzung: Zwischenstand extern über #557 auf main (`62c609136`). Kalender
#391 wird in geprüften Teilpaketen in die heutige Oberfläche portiert, nicht
als alter 297-Dateien-Unterbau zurückgebracht. Teil A: verlustfreie Entwürfe,
Serienausnahmen, optionale Details und kompatibler Export; 4068 Unit-Tests grün.
Restwerkzeuge, Browser-Gegenprüfungen und die acht Alt-PR-Abnahmen laufen.

Teil B: optionale Datumsphrasen, kombinierte Filter, Anheftungen/Verlauf und
Serien-Datumsreparaturen; 4090 Unit-Tests und sechs Kalender-Browserprofile
bestanden. #379/#396 nach zusätzlicher Atlas-/Musik-Abnahme als bereits
umgesetzt geschlossen; sechs Alt-PRs noch offen. Weitere Kalenderwerkzeuge,
Lern-/Synapse-UI und semantischer Restabgleich bleiben aktiv.

Lern-/Synapse-UI nun in vier echten Browserprofilen geprüft. Weitere echte
Lernlücken JSON-Kartenset-Import, Facharchiv und Kantenstatistik umgesetzt;
4106 Unit-Tests und vier Browserprofile inklusive Fokus-/Farbgegenprobe,
ungültigem JSON und Speichermangel grün. Breiter App-Smoke überschritt bei
Weltkarte 45 Sekunden; unveränderter main zeigt denselben Befund, noch keine
Gesamtfreigabe. Lernpaket `da39306c0` auf Arbeitsbranch gesichert; begonnene
Datumsabsicherungen aus #386 mit Gegenproben korrigiert; abschliessend 4119
Unit-Tests, Build und zwei Browserprofile grün. Weitere Features wegen
sofortigem Main-Push-Auftrag zurückgestellt. Betreiber bestätigt ausdrücklich
die dokumentierte Ausnahme für historischen Secret-Scan, Weltkarten-Smoke
und offene native Abnahme für diesen Push; Rest-PR-Abgleich bleibt offen.
[Zuordnung alter Lernfunktionen](../reports/PR385-LERN-ABGLEICH-2026-10-31.md).

Fortsetzung nach Main-Push `3cecbaf32`: #380 nach vollständigem Dokument-/CI-
Nachweis als ersetzt geschlossen; fünf Alt-PRs noch offen. Synapse-Restports
für Wiederentdecken, Traum-/Icon-Modus, bestätigten Opt-in-Klang, Lazy-Badge
und explizites Teilen modular ergänzt; 4139 Unit-Tests, TypeScript,
Web-/Offlinebuild und fünf finale Browserprofile auf Arbeitsbranch grün.
Die letzte Ausnahme war auf den abgeschlossenen Push begrenzt.
[Synapse-Zuordnung und Prüfungen](../reports/PR398-SYNAPSE-ABGLEICH-2026-10-31.md).

### Nutzerauftrag 31. Oktober 2026: gemeinsamer Codemagic-/Refactor-Branch

Die bestätigte Zusammenführung vereint die sechs neueren Struktur-/Test-Commits
bis `5af7dbcfe` mit der iPhone-Build-Ergänzung `180dcd926` auf
`codex/babat-red-codemagic-ios-20261031`. Keine neue Produktfunktion,
kein main-Merge und kein Deployment. Abnahme: beide Ausgangsstände vollständig
enthalten, TypeScript/Build/Unit- und Browserprüfungen, identischer lokaler und
gepushter Commit. Nachweise und weiterhin offene native/Performance-Freigaben:
[Codemagic](../mobile/CODEMAGIC.md) und
[Test-/Bundle-Bericht](../architecture/TEST_UND_BUNDLE_REPARATUR.md).

### Weitere Wartung

- Die dokumentierten Legacy-Styles schrittweise auf die bestehenden Design-Tokens
  migrieren; je Modul visuell prüfen. Die vorliegende Welle verschiebt Regeln ohne
  Farb-, Selektor- oder Reihenfolgeänderung.
- Weitere grosse Views nur bei konkretem Änderungsbedarf zerlegen. Das gilt auch
  für den nun eigenständigen Canvas-Renderer; Dateigrösse allein rechtfertigt
  keine neue Abstraktionsschicht.

## Später / Ideen

Learning-/Sprachausbau, Atlas-Lernwelle, Wochensynthese und weitere Produktideen
werden vor Umsetzung mit dem tatsächlichen Code abgeglichen. Alte offene
Checkboxen belegen keinen aktuellen Funktionsmangel. Alte Merge-Aufträge und
Abhängigkeitsfreigaben werden nicht ungeprüft wiederholt.

Historie: [Roadmap vom August](../archiv/ROADMAP-2026-08-01.md),
[Backlog-Verlauf](../../BACKLOG-500.md), [Arbeitsprotokoll](../../WOCHE.md).
