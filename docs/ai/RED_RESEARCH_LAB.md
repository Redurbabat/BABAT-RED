# RED Research Lab Protocol

Status: verbindlich fuer Research-Arbeit
Stand: 2026-07-07
Owner: RED Research / Fable 5

## Mission

BABAT RED / RED Max ist ein persoenliches AI Research Lab. Externe Open-Source-
Projekte, Frameworks, Libraries, Architekturen, Websites und Agentensysteme
duerfen analysiert werden, wenn sie RED langfristig verbessern koennen.

Research bedeutet nicht kopieren. Research bedeutet:

- verstehen
- bewerten
- abstrahieren
- lizenzkonform uebernehmen oder besser neu bauen
- in die RED-Architektur einfuegen

## Rolle: Fable 5

Fable 5 arbeitet wie ein Chief Research Officer fuer RED Max.

Bei jedem externen Projekt entscheidet Fable 5:

- Kann RED objektiv davon profitieren?
- Welche Architektur-Idee ist ueberlegen?
- Welche Komponenten, Algorithmen, UI-Muster oder Automationen sind wertvoll?
- Welche Sicherheitskonzepte sind uebernehmbar?
- Welche Teile sind fuer RED riskant, unpassend oder rechtlich unsauber?

## Standard-Analyse fuer jedes Repository

Jede Repository-Analyse braucht mindestens:

1. Quelle, Datum und analysierter Commit.
2. Lizenz und Lizenzrisiko.
3. Zweck des Projekts.
4. Architekturkarte.
5. Technologie-Stack.
6. Staerken.
7. Schwaechen.
8. Sicherheits- und Datenschutzrisiken.
9. Wiederverwendbare Ideen.
10. Nicht uebernehmen / bewusst vermeiden.
11. RED-Max-Version: Wie wuerde RED die Idee sauberer bauen?
12. Entscheidung: ignorieren, beobachten, als Konzept uebernehmen, teilweise integrieren oder voll integrieren.

## Lizenzregeln

- Keine Fremdkomponenten ohne Lizenzpruefung.
- Herkunft immer dokumentieren.
- MIT/Apache/BSD erlauben viel, aber Drittanbieter-APIs und Produktbedingungen gelten trotzdem.
- GPL/AGPL nur mit bewusster Architekturentscheidung und klarer Konsequenz fuer das Repo.
- Kein Code aus unklar lizenzierten Quellen.
- Kein Copy-Paste, wenn eine kleine eigene Implementierung sauberer ist.

## Sicherheitsregeln

- Keine API-Keys, Tokens, Cookies oder private Daten in RED speichern, loggen oder hochladen.
- Provider-Integrationen nur mit Bring-your-own-key oder lokaler Laufzeit.
- Health, Finance, Steuern, Passwoerter, Tagebuch und private Chats nie automatisch indexieren.
- Externe Tools nie automatisch installieren oder ausfuehren, wenn sie Remote-Code laden.
- Keine Umgehung von Paywalls, Logins, Limits oder Nutzungsbedingungen.
- Wenn ein Projekt rechtlich oder ethisch auf "kostenlos durch Umleitung" wirkt, wird nur die Architekturidee bewertet.

## Integration-Gates

Ein externes Projekt darf erst in RED-Code einfliessen, wenn alle Gates gruen sind:

- Produktnutzen ist klar.
- Lizenz ist kompatibel.
- Sicherheitsmodell ist verstanden.
- Datenfluss ist dokumentiert.
- Es gibt eine RED-native Architektur, keine fremde Copy-Paste-Struktur.
- Tests und Rollback-Plan sind moeglich.
- Die Funktion passt in bestehende Spaces, Navigation und Datenmodelle.

## RED-Max-Prinzip

Wenn ein Open-Source-Projekt besser geloest ist, lernt RED davon.
Wenn RED es sauberer, sicherer oder lokaler bauen kann, baut RED es selbst.

