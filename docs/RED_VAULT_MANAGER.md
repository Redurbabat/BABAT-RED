# RED Vault-Manager — Regeln für das Second Brain

> Verbindliche Doktrin für die KI-gestützte Pflege des Knowledge-Space von
> BABAT RED (In-App-„Obsidian": `app/src/features/wissen/`, Notizen in
> `DB.redOs.notizen`) und für den Export in einen echten Obsidian-Vault
> (`⬇️ Obsidian`-Export → `services/VaultExport.ts`).

## Oberste Regel

Der Vault ist die einzige Quelle der Wahrheit. Jede Information, die dauerhaft
gebraucht wird, gehört als Notiz in den Vault — nicht nur in einen Chat.

## Grundregeln

- **Keine Duplikate:** Vor dem Anlegen prüfen, ob eine passende Notiz existiert
  (`findeNotiz`, `sucheNotizen`, `findeDuplikate`). Vorhandene Notiz aktualisieren
  statt eine zweite anzulegen.
- **Sinnvolle, eindeutige Titel.** Der Titel ist die Wikilink-Adresse.
- **Keine Informationsinseln:** Jede Notiz soll mindestens eine `[[Verbindung]]`
  zu einer thematisch passenden Notiz haben, sofern sinnvoll. Neue Verbindungen
  in BEIDEN Notizen ergänzen.
- **Tags & Frontmatter konsequent** nutzen (Typ, Thema, Quelle).
- **Quellen dokumentieren.**
- **An der richtigen Stelle einordnen** (Ordnerstruktur unten).

## Struktur (nummerierter Vault)

```
00 Inbox        Unsortiertes, schnell erfasst
01 Wissen       Dauerhaftes Wissen (Konzepte, Fakten, Areas/Resources)
02 Projekte     Aktive Vorhaben mit Ziel
03 Personen     Menschen (Kontakte, Beziehungen)
04 Unternehmen  Firmen/Organisationen
05 KI           Prompts, Agenten, KI-Notizen
06 Finanzen     Finanz-Wissen (kein Kontostand — sensibel)
07 Gesundheit   Gesundheits-Wissen (keine Diagnosen — sensibel)
08 Vorlagen     Templates
99 Archiv        Abgeschlossenes/Veraltetes
```

Der In-App-Space nutzt aktuell PARA (Inbox/Projekte/Bereiche/Ressourcen/Archiv);
der Export mappt PARA → nummerierte Struktur. Ausbau der In-App-Ordner auf die
volle nummerierte Struktur ist Stufe 2 (additiv, ohne bestehende Notizen zu
brechen).

## Beim Erstellen einer Notiz

1. Titel wählen. 2. Auf Duplikat prüfen. 3. Frontmatter setzen
(Typ/Tags/Quelle/Datum). 4. `[[Wikilinks]]` zu verwandten Notizen. 5. Tags.
6. Falls nötig, verwandte Notizen aktualisieren (Gegen-Link).

## Beim Bearbeiten

Neue Info zu einem Thema → vorhandene Notiz finden → aktualisieren → neue
Verbindungen anlegen → Links prüfen → Zusammenfassung anpassen.

## Projekte

Projekt-Notizen mit Wissen, Personen, Aufgaben (`- [ ]`), Dateien,
Entscheidungen und Quellen verknüpfen.

## Sicherheit (gilt hier besonders)

- Sensible Bereiche (Finanzen-Details, Gesundheit, Passwörter, Tagebuch)
  nur auf ausdrücklichen Auftrag als Wissen ablegen; keine echten Kontostände,
  Diagnosen oder Geheimnisse in Klartext-Notizen erfinden.
- Unsicheres mit `(?)` markieren. Fakten und Vermutungen trennen.

## Langfristiges Ziel

Aus dem Vault ein vollständiges Second Brain bauen, das sich mit jeder
Unterhaltung verbessert: konsistent, verlinkt, ohne Informationsinseln.

## Obsidian-Brücke

Zwei Wege, beide erzeugen echte `.md`-Dateien mit YAML-Frontmatter, erhaltenen
`[[Wikilinks]]`/`#tags` und der nummerierten Ordnerstruktur:

1. **`⬇️ Obsidian` (überall):** Export als entpackbares `.zip` (`VaultExport.ts`).
2. **`📁 Ordner-Sync` (Chrome/Edge, empfohlen für „immer aktuell auf dem
   Laptop"):** Einmal den Obsidian-Vault-Ordner wählen (File System Access API,
   Handle in IndexedDB gemerkt), danach „In Ordner synchronisieren" → RED OS
   schreibt die aktuellen `.md`-Dateien **direkt in den lokalen Ordner**
   (`VaultSync.ts`). Notizen bleiben lokal, kommen NIE auf GitHub.

**Orphan-Erkennung (Doktrin „keine Informationsinseln"):** `isolierteNotizen()`
zeigt Notizen ohne ausgehende Links UND ohne Backlinks direkt im Wissens-Space
zum Verlinken an.

## Zwei-Wege-Sync: Import (Obsidian → RED OS) ✅

`⬆️ Aus Obsidian importieren` (überall, `VaultImport.ts`): `.md`-Dateien/-Ordner
zurück in RED holen. Frontmatter (YAML) wird geparst (`parseFrontmatter`), der
PARA-Ordner aus dem Datei-/Ordnernamen rückwärts abgeleitet, Duplikat-Schutz
über den Titel. Ordner-Sync (schreiben) bleibt Chrome/Edge; der Import läuft
über die normale Datei-Auswahl in jedem Browser.

## AI-parsebare Notizen: Properties + Typen ✅ (PDF B1)

Notizen tragen echte, geparste Properties im Frontmatter statt nur abgeleiteter
Keys: `typ` (`daily · meeting · project · research · decision · book · person ·
topic`), `status`, `projekt`, `review-date`. `parseFrontmatter()` /
`setzeFrontmatterFeld()` in `WissenService.ts`; Export mergt Body-Frontmatter
verlustfrei (`VaultExport.ts`). Type-Templates (Meeting/Research/Decision) über
`seedVorlagen`.

## Reasoning-Loop: RED schreibt strukturierte Notizen zurück ✅ (PDF B3)

Der Kern der PDF-Vision — die **Rückkopplungsschleife**. Bereich **RED Reasoning**
(Brain-Domäne, Tab `reasoning`, `ReasoningService.ts` + `RedReasoning.tsx`). RED
liest Notizen/abgeleitete Daten und schreibt strukturierte Notizen zurück:

- **🌅 Morning Brief** → heutige Daily-Notiz (`baueEntdeckungen` + `offeneAufgaben`).
- **📊 Weekly Review** → Weekly-Notiz (`baueWochenZusammenfassung`).
- **⚖️ Decision Journal** → typisierte Entscheidungs-Notiz (`typ: decision`).
- **🤝 Meeting Cleanup** → Zusammenfassung/Entscheidungen/Action Items/Offene Fragen.
- **🧹 Vault Cleanup** → Diagnose Duplikate/Waisen/veraltet/Ghost-Links in EINER
  Ansicht (`vaultDiagnose`).

Rein deterministisch (Templates + Ableitungen), KI-Veredelung optional über die
Agenten. `setzeAbschnitt` schreibt `## Abschnitte` idempotent (kein Doppel bei
Wiederholung). **Privat:** liest/schreibt nur `redOs.notizen` — Tagebuch, Tresor,
Intima bleiben unberührt.

Offene Stufen: Frontmatter-Editor im UI, nummerierte Ordner auch im App-Space
(Personen/Unternehmen/…), Auto-Verlinkungs-Vorschläge, Import-Vorschau/Merge-UI,
Research-Intake- und Argument-Builder-Workflows.
