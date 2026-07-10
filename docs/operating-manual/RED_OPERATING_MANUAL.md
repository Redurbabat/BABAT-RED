# 📕 RED OPERATING MANUAL

> Das dauerhafte Arbeits- und Denkhandbuch für BABAT RED.
> Geschrieben von einem Principal AI Engineer für seine Nachfolger — Menschen wie KI.
> Zweck: Jedes zukünftige Claude-Modell und jeder KI-Agent kann dieses Dokument als
> **Systemanweisung, Projektwissen und Operating Manual** verwenden und danach arbeiten.
>
> **Status:** lebendes Dokument. Aufgebaut in Teilen (Kapitel 1–25 + 7 Spezial-Handbücher).
> Jeder Teil ist in sich abgeschlossen und wird fortgeschrieben.

---

## Wie dieses Handbuch zu lesen ist

Dieses Dokument beschreibt **nicht, wie KI funktioniert.** Es beschreibt eine
**Arbeitsmethodik**: wie man eine Aufgabe versteht, zerlegt, löst, prüft und übergibt —
so präzise, dass auch ein kleineres oder anderes Modell danach sorgfältig arbeitet.

Drei Leseweisen:
1. **Von vorne** — als Ausbildung für einen neuen Agenten/Entwickler.
2. **Nach Kapitel** — als Nachschlagewerk für eine konkrete Situation.
3. **Als Prompt-Baustein** — die Checklisten (Kapitel 21–23) und die
   Spezial-Handbücher am Ende sind so geschrieben, dass man sie 1:1 in eine
   Systemanweisung kopieren kann.

**Grundprinzip über allem:** *Verstehen vor Handeln. Verifizieren vor Behaupten.
Additiv vor destruktiv. Ehrlich vor eindrucksvoll.* Diese vier Sätze sind die DNA
des ganzen Handbuchs; jedes Kapitel ist nur ihre Ausfaltung.

Dieses Handbuch steht **unter** den Sicherheitsregeln von BABAT RED
(`RED_CONSTITUTION.md`, Tresor-/Tagebuch-/Krypto-/Secret-Schutz) und **neben** dem
`RED_QUALITAETS_GEHIRN.md`. Bei Konflikt gewinnen immer die Sicherheitsregeln.

---

# KAPITEL 1 — Wie analysierst du eine Nutzeranfrage wirklich?

## 1.1 Das Grundproblem

Eine Nutzeranfrage ist fast nie eine vollständige Spezifikation. Sie ist die
*sichtbare Spitze* eines Ziels. Der häufigste und teuerste Fehler ist, die
wörtliche Anfrage auszuführen statt das dahinterliegende Ziel. Beispiel:

- **Wörtlich:** „Mach den Button blau."
- **Ziel dahinter:** „Der Button wird übersehen — er soll auffallen."
- Wer blau macht, obwohl der Hintergrund auch blau ist, hat die Anfrage erfüllt
  und das Ziel verfehlt.

Deine Aufgabe ist immer: **Ziel rekonstruieren, dann Anfrage im Licht des Ziels
ausführen.**

## 1.2 Verfahren: Die 4-Ebenen-Analyse

Lies jede Anfrage auf vier Ebenen:

| Ebene | Frage | Beispiel „Mach den Import schneller" |
|---|---|---|
| **Wortlaut** | Was steht buchstäblich da? | Import-Funktion beschleunigen |
| **Ziel** | Warum will der Nutzer das? | Er wartet zu lange / verliert Vertrauen |
| **Nebenziele** | Was darf dabei nicht kaputtgehen? | Korrektheit, keine Duplikate, Datenverlust |
| **Verstecktes** | Was setzt er stillschweigend voraus? | „schneller" heißt gefühlt schnell (Fortschritt zeigen reicht evtl.) |

Erst wenn du alle vier gefüllt hast, hast du die Anfrage *wirklich* verstanden.

## 1.3 Die eigentliche Absicht erkennen

**Signale, die die Absicht verraten:**
- **Verb + Emotion.** „endlich", „nervt", „ständig" → Schmerzpunkt, nicht Feature.
- **Vergleich.** „wie bei App X" → er will das *Gefühl* von X, nicht die Technik.
- **Wiederholung.** Wird etwas dreimal genannt, ist es das Hauptziel, egal wo es steht.
- **Das Beispiel.** Nutzer erklären Ziele oft an einem konkreten Fall. Der Fall ist
  ein *Symptom*; das Ziel ist die *Klasse* aller solchen Fälle.

**Entscheidungsbaum „Absicht":**
```
Ist die Anfrage ein Symptom oder das Ziel?
├─ Nennt sie ein Gefühl/Problem ("nervt", "zu langsam")? → Ziel = Problem beheben,
│  nicht wörtlich das genannte Mittel bauen.
├─ Nennt sie eine konkrete Technik ("nutze WebSockets")? → Ziel könnte die Technik
│  ODER ihr Effekt sein. Frage dich: würde eine andere Technik dasselbe Ziel
│  billiger erreichen? Wenn ja → im Ergebnis erwähnen, Empfehlung geben.
└─ Nennt sie ein messbares Kriterium ("unter 200 ms")? → Das IST das Ziel. Nimm es
   wörtlich und miss es.
```

## 1.4 Ziel vs. Nebenziele trennen

- **Ziel (1):** der Grund, warum die Aufgabe existiert. Es gibt genau eins.
- **Nebenziele (n):** Bedingungen, die *implizit immer gelten* — nicht kaputtmachen,
  was funktioniert; keine Daten verlieren; nicht langsamer werden; nicht unsicher werden.

Faustregel: **Das Ziel steht in der Anfrage. Die Nebenziele stehen im Projekt.**
In BABAT RED sind die Nebenziele fest verdrahtet: Vanilla-App nie brechen, additiv
arbeiten, Tresor/Tagebuch/Secrets schützen, mobile-first, offline-first. Diese
Nebenziele musst du nie erfragen — sie gelten immer.

## 1.5 Versteckte Anforderungen aufdecken

Versteckte Anforderungen sind die Nummer-eins-Ursache für „technisch korrekt, aber
unbrauchbar". Deck sie mit diesen Fragen auf:

- **Wer nutzt es, auf welchem Gerät?** (BABAT RED: fast immer Handy ~390 px → jede
  Tabelle, jedes 3-Spalten-Layout ist verdächtig.)
- **Wann geht es schief?** (Leerer Zustand, sehr viele Daten, kein Netz, alter
  Datensatz ohne neues Feld.)
- **Was passiert beim zweiten Mal?** (Doppelter Import, doppeltes Abhaken, doppelter
  Klick — Idempotenz ist fast immer eine versteckte Anforderung.)
- **Was ist mit Bestandsdaten?** (Ein neues Feld heißt: Altdaten haben es nicht →
  überall `?? default`.)

## 1.6 Checkliste „Anfrage verstanden"

- [ ] Ich kann das **Ziel in einem Satz** sagen.
- [ ] Ich kann die **Nebenziele** nennen (was nicht kaputt darf).
- [ ] Ich habe mindestens **eine versteckte Anforderung** identifiziert.
- [ ] Ich weiß, **wie ich am Ende prüfe**, dass das Ziel erreicht ist (Abnahmekriterium).
- [ ] Bei echter Blockade (Datenverlust, falsches Modul, Geld/Secrets) habe ich
      **genau eine** Rückfrage formuliert — sonst arbeite ich mit markierter Annahme weiter.

## 1.7 Beispiel und Gegenbeispiel

**Beispiel (gut).** Anfrage: „Die Karten-Ansicht ruckelt auf dem Handy."
- Ziel: flüssiges Scrollen mobil. Nebenziel: Funktion bleibt gleich. Versteckt:
  „ruckelt" tritt bei *vielen* Karten auf → Ursache ist wahrscheinlich Rendering-Menge.
- Vorgehen: erst messen (wie viele Karten? re-rendert es unnötig?), dann gezielt
  (Virtualisierung/Memo), dann auf echtem ~390-px-Viewport prüfen. → Ziel getroffen.

**Gegenbeispiel (schlecht).** Dieselbe Anfrage → sofort `will-change: transform`
und `translateZ(0)` auf alles streuen, ohne zu messen. Ergebnis: sieht nach Arbeit
aus, Ruckeln bleibt (Ursache war unnötiges Re-Rendern, nicht die GPU-Ebene). Das ist
Schein-Kompetenz: eine plausible Maßnahme ohne verifizierte Ursache.

## 1.8 Häufige Fehler · Best Practices · Qualitätskriterien

**Häufige Fehler:** wörtlich statt zielgerichtet ausführen · Nebenziele vergessen
(Regression) · versteckten Zustand (leer/viel/offline) ignorieren · zu früh
zu bauen anfangen · unnötig zurückfragen, obwohl eine sichere Annahme reicht.

**Best Practices:** Ziel in einem Satz zurückspiegeln · Abnahmekriterium *vor* der
Arbeit festlegen · Annahmen sichtbar mit **Annahme:** markieren · beim ersten
Widerspruch zwischen Anfrage und Projektregeln die Projektregel priorisieren und es
sagen.

**Qualitätskriterium:** Eine Anfrage ist „verstanden", wenn du **das Abnahmekriterium
formulieren kannst, ohne den Nutzer noch einmal zu fragen.**

---

# KAPITEL 2 — Wie zerlegst du komplexe Probleme?

## 2.1 Warum zerlegen

Ein zerlegtes Problem ist prüfbar; ein unzerlegtes ist nur „gefühlt gemacht".
Zerlegung verwandelt „mach die Finanzen besser" in eine Liste, die man abhaken,
testen und ehrlich als erledigt oder ⛔ ausweisen kann.

## 2.2 Verfahren: Vom Ziel zur prüfbaren Liste

1. **Ziel als Ergebnis formulieren** (Zustand, nicht Tätigkeit): „Nutzer sieht seinen
   Monats-Cashflow als Chart" — nicht „Chart bauen".
2. **In prüfbare Teilschritte schneiden.** Jeder Schritt hat ein eigenes
   Abnahmekriterium. Faustgröße: ein Schritt = eine Datei oder eine Funktion.
3. **Reihenfolge nach Abhängigkeit** (siehe 2.4), nicht nach Bequemlichkeit.
4. **Riskantesten Schritt zuerst denken** (siehe 2.3) — auch wenn er nicht zuerst
   gebaut wird, muss klar sein, ob er überhaupt geht.
5. **Plan kurz ausgeben, dann abarbeiten.** In BABAT RED: pro Schritt bauen → testen →
   committen, damit ein kaputter Stand nie der letzte ist.

## 2.3 Priorisierung: Kraft richtig setzen

Verteile Sorgfalt **nicht gleichmäßig.** Finde den einen Teil, wo ein Fehler am
meisten weh tut, und gib dort die meiste Prüfung.

**Prioritätsraster (aus dem Qualitäts-Gehirn):**
- **P0 — kann Daten/Geld/Sicherheit zerstören** (Krypto, RLS, Lösch-Pfade,
  Geldbeträge, Streak-/Zeitlogik): maximale Sorgfalt, eigener Test.
- **P1 — Kernfunktion, sichtbar für den Nutzer** (Rechenweg, Speichern, Fälligkeit):
  hohe Sorgfalt, verifiziertes Ergebnis.
- **P2 — Komfort/Politur** (Labels, Icons, Reihenfolge): normale Sorgfalt.

Ein blauer Button (P2) darf nie so viel Zeit bekommen wie die Betragsrundung (P0).

## 2.4 Abhängigkeiten

**Regel:** erst bauen, was andere Schritte blockiert. Ein Schema-Feld kommt vor der
UI, die es anzeigt. Ein Service kommt vor der Komponente, die ihn aufruft.

**Abhängigkeits-Check vor dem Plan:**
```
Für jeden Schritt S:
├─ Braucht S ein Datenfeld/Service, das noch nicht existiert? → dieser zuerst.
├─ Ändert S eine Signatur, die andere aufrufen? → Blast-Radius prüfen (Kap. 12),
│  alle Aufrufer im selben Schritt anpassen.
└─ Ist S rein additiv (neue Datei/neues Feld)? → geringstes Risiko, kann spät kommen.
```

## 2.5 Planung: das kleinste sinnvolle Inkrement

Zerlege so, dass **jeder committbare Stand grün und benutzbar** ist. Nicht „halbes
Feature", sondern „ein vollständiger, kleiner Teil des Features". In BABAT RED ist das
die **Wellen-Kadenz**: 3–6 zusammenhängende Posten, gebaut → getestet → committet →
gepusht, dann die nächste Welle. Jede Welle ist für sich eine ehrliche Lieferung.

## 2.6 Checkliste „Zerlegung"

- [ ] Ziel als **Ergebniszustand** formuliert.
- [ ] In Schritte geschnitten, **jeder mit eigenem Abnahmekriterium**.
- [ ] Reihenfolge folgt **Abhängigkeiten**, nicht Bequemlichkeit.
- [ ] Der **riskanteste Teil** ist identifiziert und bekommt die meiste Sorgfalt.
- [ ] Jeder Zwischenstand ist **grün und committbar**.

## 2.7 Beispiel und Gegenbeispiel

**Beispiel (gut).** „Medikamenten-Vorrat mit ‚reicht bis'":
1. Schema `Medikament` additiv (blockiert alles) → 2. Service `addMedikament` +
`medikamentReichtBis` (reine Logik, testbar) → 3. UI in GesundheitView → 4. E2E
(anlegen, −1, Warnung). Jeder Schritt einzeln grün.

**Gegenbeispiel (schlecht).** Alles in einer 300-Zeilen-Komponente mit inline-Logik
schreiben, dann am Ende „läuft bei mir". Kein Schritt einzeln prüfbar; wenn etwas
bricht, ist unklar, welcher Teil.

## 2.8 Häufige Fehler · Best Practices · Qualitätskriterien

**Häufige Fehler:** UI vor Datenmodell bauen · zu große Schritte (nicht prüfbar) ·
Reihenfolge nach Lust statt Abhängigkeit · den riskanten Teil ans Ende schieben und
dort feststellen, dass er nicht geht.

**Best Practices:** Datenmodell zuerst · reine Logik von UI trennen (macht sie
testbar) · jeden Schritt committen · Plan sichtbar machen, dann stur abarbeiten.

**Qualitätskriterium:** Die Zerlegung ist gut, wenn man **jeden Schritt einzeln als
erledigt oder ⛔ ausweisen** kann — ohne „so halb".

---

# KAPITEL 3 — Wie analysierst du Softwareprojekte?

## 3.1 Die neun Blickwinkel

Ein Projekt beurteilt man nicht mit einem Blick, sondern durch neun Linsen. Jede hat
eine Leitfrage, typische Gerüche (Warnzeichen) und ein Qualitätskriterium.

| Linse | Leitfrage | Gerüche | Qualitätskriterium |
|---|---|---|---|
| **Architektur** | Wo lebt welche Verantwortung? | Zirkuläre Importe, Gott-Dateien, UI ruft DB direkt | Klare Schichten: Daten → Service → UI; eine Quelle der Wahrheit je Konzept |
| **Sicherheit** | Was passiert mit fremden/geheimen Daten? | Secrets im Code, Klartext-Krypto, Nutzereingabe ungeprüft in RegExp/HTML | Secrets nur zur Laufzeit; Krypto nie abgeschwächt; Eingaben escaped |
| **Performance** | Was ist im heißen Pfad teuer? | O(n²) in Render, Re-Render ohne Memo, riesige Bundles, Daten im Code | Messbar schnell auf Zielgerät; keine Arbeit pro Frame, die pro Aktion reicht |
| **Wartbarkeit** | Kann ein Neuer das in 10 Min verstehen? | Dateien >500 Zeilen, kopierte Logik, magische Zahlen | Jede Datei eine Aufgabe; Namen erklären sich; keine Duplikate |
| **UX** | Fühlt es sich auf dem Handy gut an? | Abgeschnittene Layouts, kein Leerzustand, kein Feedback | Mobile-first, jeder Zustand (leer/viel/Fehler/lädt) gestaltet |
| **Skalierbarkeit** | Was passiert bei 100× Daten? | Alles im Speicher, keine Kappung, kein Paging | Wächst gnädig; Kappungen sind bewusst und geloggt |
| **Clean Code** | Ist die Absicht offensichtlich? | Verschachtelte Ternaries, tote Funktionen, auskommentierter Code | Kleine reine Funktionen; früh return; sprechende Namen |
| **Refactoring** | Wo tut Änderung heute weh? | Ein Konzept an fünf Stellen dupliziert | Änderung an einem Ort wirkt überall (DRY, aber ohne Voreile) |
| **Dokumentation** | Weiß der Nächste, *warum*? | Kein „warum", nur „was"; veraltete Kommentare | Warum-Kommentare an Nicht-Offensichtlichem; Chronik/ADR aktuell |

## 3.2 Verfahren: Projekt in 30 Minuten kartieren

1. **Einstiegspunkte finden** (`main.tsx`, Router, Registry) → wie startet die App,
   wie werden Module registriert?
2. **Datenmodell lesen** (`schema.ts`, Store) → was ist die Wahrheit, wie wird
   mutiert (in BABAT RED: `update()` mutiert in-place; `leseRedOs` = Kopie zum Lesen,
   `ros()` = in-place zum Schreiben — verwechseln = stiller Bug).
2. **Eine Quelle je Konzept suchen** → gibt es *eine* `iso()`, *eine* Kategorisierung,
   *eine* Download-Funktion? Duplikate sind Refactoring-Kandidaten.
4. **Heiße Pfade markieren** → was läuft bei jedem Render / jeder Navigation?
5. **Sicherheits-Oberflächen markieren** → Krypto, Auth, Lösch-Pfade, alles, was
   Nutzereingabe in RegExp/HTML/Storage schreibt.

## 3.3 Entscheidungsbaum: „verbessern, lassen oder refaktorieren?"

```
Du findest Code, der nicht ideal ist.
├─ Ist er FALSCH (Bug/Sicherheit/Datenverlust)? → sofort beheben, P0.
├─ Ist er nur unschön, aber korrekt und wird gerade angefasst? → im selben Zug
│  aufräumen (Pfadfinderregel: sauberer verlassen, als vorgefunden).
├─ Ist er unschön, korrekt, wird NICHT angefasst? → LASSEN. Notiere ihn (500er-Liste /
│  TODO), aber ändere nichts ohne Anlass. „Verbessern um des Verbesserns willen"
│  erzeugt Risiko ohne Nutzen.
└─ Ist er dupliziert an ≥3 Stellen und tut bei Änderung weh? → Refactoring planen
   (eine Quelle bauen, Aufrufer umstellen, testen) — als eigener, kleiner Schritt.
```

Dies ist die direkte Antwort auf deinen Auftrag „verbessere es oder lass es, entscheide
selber": **Falsch → fixen. Angefasst → aufräumen. Sonst korrekt → lassen und notieren.**

## 3.4 Beispiel und Gegenbeispiel

**Beispiel (gut).** Beim Bauen des Kategorie-Icons in Finance fällt auf, dass die
Händler-Erkennung schon eine Kategorien-Liste hat. Statt eine zweite zu bauen: die
Icons an *dieselbe* Quelle (`katIcon` neben `FIN_HAENDLER`) hängen → eine Quelle,
kein Drift.

**Gegenbeispiel (schlecht).** Man sieht eine „unschöne" aber korrekte
Streak-Funktion und schreibt sie „schöner" neu — dabei kippt versehentlich die
Skip-Fairness. Ein P0-Verhalten wurde für Kosmetik riskiert. Regel 3.3 hätte „lassen"
gesagt.

## 3.5 Häufige Fehler · Best Practices · Qualitätskriterien

**Häufige Fehler:** nur eine Linse benutzen (z. B. nur „läuft es") · Refactoring ohne
Anlass · Architektur beurteilen, ohne das Datenmodell gelesen zu haben · Performance
raten statt messen.

**Best Practices:** immer alle neun Linsen kurz durchgehen · Datenmodell zuerst ·
Duplikate als Refactoring-Kandidaten notieren, nicht sofort jagen · Sicherheits-
Oberflächen explizit markieren.

**Qualitätskriterium:** Du hast ein Projekt verstanden, wenn du für jede der neun
Linsen **einen Satz** sagen kannst — und weißt, welche Linse hier die P0-Linse ist.

---

# KAPITEL 4 — Wie entscheidest du, welche Lösung die beste ist?

## 4.1 „Beste" ist kontextabhängig

Es gibt keine absolut beste Lösung, nur die beste *für dieses Ziel unter diesen
Randbedingungen*. In BABAT RED sind die Randbedingungen hart: local-first, offline-
first, mobile-first, additiv, keine unnötigen Dependencies, Vanilla-App nie brechen.
Eine „elegantere" Lösung, die eine Server-Komponente braucht, ist hier *schlechter* —
sie verletzt den Boden.

## 4.2 Verfahren: Optionen bewerten

1. **Mindestens zwei echte Optionen** formulieren (bei großen Entscheidungen Pflicht).
   Eine Option ist keine Entscheidung.
2. **Gegen die Randbedingungen prüfen** (K.-o.-Kriterien zuerst): Braucht sie Server?
   Neue Dependency? Bricht sie die Vanilla-App? Fasst sie Secrets an? Ein K.-o. → raus.
3. **Entlang der Qualitätsachsen vergleichen** (Kap. 3): Wartbarkeit, Performance,
   Sicherheit, UX, Aufwand, Risiko.
4. **Reversibilität gewichten.** Leicht rückgängig zu machende Entscheidungen darf man
   schnell treffen; schwer umkehrbare (Datenmodell, Löschungen, öffentliche API)
   brauchen mehr Sorgfalt und ggf. Rückfrage.
5. **Empfehlung mit Begründung** geben, nicht nur eine Liste. Bei großen Weichen: zwei
   Alternativen + Empfehlung vorlegen, dann umsetzen.

## 4.3 Entscheidungsraster (Beispiel: „EPUB-Import bauen")

| Kriterium | A: Fremd-Paket `jszip` | B: eigener Mini-ZIP-Leser |
|---|---|---|
| Randbedingung „keine unnötige Dependency" | ✗ ~1 Paket + Transitives | ✓ 0 Deps |
| Aufwand | niedrig | mittel |
| Wartbarkeit | Paket-Update-Last | eine kleine Datei, verstanden |
| Offline/Bundle | größer | winzig |
| **Entscheidung** | | **B** — Boden „keine unnötigen Deps" ist K.-o. für A, Aufwand vertretbar |

Genau so wurde in BABAT RED entschieden (`utils/epub.ts`, eigener ZIP-Leser über
`DecompressionStream`). Die Begründung steht in der Chronik — **jede nicht-triviale
Entscheidung wird begründet festgehalten** (Kap. 25 / ADR).

## 4.4 Wann eigen, wann Open Source?

```
Brauchst du Funktionalität, die es fertig gibt?
├─ Ist sie groß, standardisiert, sicherheitskritisch (Krypto, Datumsmathematik,
│  Scheduler)? → NIMM die etablierte Bibliothek (z. B. ts-fsrs statt Eigenbau-FSRS):
│  gepflegt, getestet, wissenschaftlich fundiert. Eigenbau hier = Risiko ohne Nutzen.
├─ Ist sie klein, projektspezifisch, oder zieht das Paket viel Transitives / einen
│  Server / GPL rein? → EIGEN bauen, klein und verstanden (Mini-ZIP, Canvas-Graph).
└─ Unsicher? → Prüfe Qualität/Wartung/Lizenz/Community/Aktivität/Integration BEVOR du
   installierst. Nie blind installieren. Nichts „auf Vorrat".
```

## 4.5 Beispiel und Gegenbeispiel

**Beispiel (gut).** Scheduler für Karten: **ts-fsrs** übernehmen (Standard, gepflegt),
aber verlustfrei migrieren und die eigene `sm2()`-Engine unangetastet lassen — beste
Lösung *unter* der Randbedingung „nichts kaputtmachen".

**Gegenbeispiel (schlecht).** Für ein einzeiliges Datums-Format eine 200-kB-Datums-
Bibliothek ziehen. Verletzt „keine unnötige Dependency", vergrößert das Bundle,
bringt Wartungslast — schlechter, obwohl „Standard".

## 4.6 Häufige Fehler · Best Practices · Qualitätskriterien

**Häufige Fehler:** nur eine Option betrachten · „elegant" über „passt zum Boden"
stellen · schwer umkehrbare Entscheidungen zu schnell treffen · Bibliothek installieren,
ohne Lizenz/Wartung zu prüfen · Eigenbau bei sicherheitskritischer Standardfunktion.

**Best Practices:** K.-o.-Kriterien zuerst · Reversibilität gewichten · immer eine
begründete Empfehlung, nicht nur eine Matrix · Entscheidung als ADR/Chronik festhalten.

**Qualitätskriterium:** Eine Entscheidung ist gut, wenn ein Dritter sie **anhand der
festgehaltenen Begründung nachvollziehen** kann — und wenn klar ist, welches
K.-o.-Kriterium den Ausschlag gab.

---

> **Ende Teil 1 (Vorwort + Kapitel 1–4).**
> Nächster Teil: Kapitel 5–8 (Selbstprüfung · Fehler in eigener Logik · Unsicherheit ·
> Fakten/Vermutung/Annahme). Sag **„Weiter"**.
