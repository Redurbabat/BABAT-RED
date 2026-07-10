# 🧠 TEAM SYNAPSE — Report

> Revier: `app/src/apps/brain/` (+ eine Buch-Vorlage im Wissen-Service). Vanilla-App
> unangetastet. Branch `claude/team-synapse-brain-my1lw7` (kein Auto-Merge).
> Build grün · tsc/oxlint sauber · E2E + Smoke grün · mobil 390px geprüft.

---

## Kurzfassung

Das Brain hat jetzt eine **neue Graph-Welt „Neuronal"** — ein lebendes Neuronen-Netz,
dessen **Synapsen feuern** (Lichtimpulse wandern die Kanten entlang) und dessen Neuronen
**sanft pulsieren wie ein echtes Gehirn**. Dazu die drei fest gewünschten Regler:
**Bewegungs-Intensität** (ruhig ↔ lebendig), **3D-Aus / Leistungs-Modus** für schwache
Geräte, und weiterhin voll respektiertes **`prefers-reduced-motion`**.

Block 1 (Obsidian-artige Wissensbasis) war bereits nahezu vollständig vorhanden — der
Audit ist unten dokumentiert; ergänzt wurde die fehlende **Buch-Vorlage**.

---

## Block 1 — Wissen sammeln & verknüpfen (Audit-Ergebnis)

| Feature | Status | Fundort |
|---|---|---|
| Markdown-Notizen + Live-Vorschau | ✅ existiert | `wissen/components/Markdown.tsx`, `WissenView.tsx` |
| `[[Wikilinks]]` erkennen + **Autocomplete beim Tippen** | ✅ existiert | `NotizExtras.tsx` (`NotizTextarea`, `data-e2e="wikilink-autocomplete"`) |
| Automatische Backlinks | ✅ existiert | `WissenService.backlinks()`, Anzeige `WissenView.tsx` |
| PARA-Kategorien + Inbox-Flow | ✅ existiert | `WissenService.ORDNER`, Dashboard-Schnellnotiz |
| Tags, Volltextsuche (BM25), Vorlagen | ✅ existiert | `parseTags`, `sucheNotizen`, `seedVorlagen` |
| **Obsidian-Export** (.md + [[Links]], PARA-Ordner, ZIP) | ✅ existiert | `VaultExport.ts` (eigener ZIP-Writer) |
| **Obsidian-Import** (.md zurück) + Zwei-Wege-Ordner-Sync | ✅ existiert | `VaultImport.ts`, `VaultSync.ts` (File System Access API) |
| Auto-Link-Vorschlag (erwähnte Begriffe) | ✅ existiert | `WissenView.tsx` (`EditorToolbar` → `verlinke()`) |
| Notiz-Versionen · Pin/Favorit · Papierkorb | ✅ existiert | `NotizVersionenService`, `favorit`, `inPapierkorb` |
| Wortzähler / Lesezeit | ✅ existiert | `WissenView.tsx` |
| **Buch-Vorlage** (#31) | 🆕 **NEU** | `WissenService.seedVorlagen` (idempotent nachgezogen) |
| ECHO-Wochensynthese (KI) | ⛔ offen | Chat „Frage an mein Wissen" existiert (`Denkpartner`), reine Wochen-Synthese = späterer ⭐-Posten (KI-abhängig) |

---

## Block 2 — Der lebendige Graph 🌌

### 🧠 NEU: Welt „Neuronal" (das Highlight)
- **Eigenes kortikales Layout** (`stil === "neuronal"` in `RedWissensGraph.tsx`): Hubs =
  Areale auf einer Kugelschale, Neuronen dicht darum, alle sanft auf eine **gefaltete
  Kortex-Schale** (Radius ~0,78–1,12) gezogen → echtes 3D-Netz mit Tiefe (statt der
  zwei Hemisphären der alten „Hemisphären"-Welt).
- **Synapsen feuern** (⭐#1/#3): Klick auf ein Neuron löst eine **Kaskade** aus —
  Lichtpulse wandern die Kanten entlang, Nachbarn feuern verzögert weiter
  (Wahrscheinlichkeit sinkt je Hop), begrenzt durch eine **Refraktärzeit**.
- **Spontanes Ruhe-Feuern**: im Neuronal-Modus feuern laufend zufällige Neuronen von
  selbst — das Netz „lebt". Rate skaliert mit der Bewegungs-Intensität.
- **Feuer-Blitz** je Neuron: kurzer heller Lichthof + Radius-Puls beim Feuern.
- **Ruhe-Pulsieren / Atmen** (⭐#2): jedes Neuron atmet leicht (Radius-Sinus, deterministisch phasenversetzt).
- **Neuro-Kern** statt schwarzem Loch: weich pulsierender violetter „Hirnstamm" im Zentrum.

### Bestehende Welten
- 10 Welten weiterhin da (Galaxy, Kugel, Scheibe, Baum, Hemisphären, DNA, Sonnensystem,
  Spinnennetz, Atom, Zeitachse) — **alle** profitieren jetzt vom Bewegungs-Regler und
  vom Leistungs-Modus. „Gehirn" wurde zu **„Hemisphären"** umbenannt (Icon ◑), damit
  🧠 eindeutig die Neuronal-Welt ist.

### Regler (fest gewünschter Technik-Hinweis)
- **🌊 Bewegungs-Intensität** — `🍃 ruhig (0.4)` · `🌊 normal (1.0)` · `⚡ lebendig (1.8)`:
  skaliert Orbital-Drift, Ambient-Pulse, Auto-Rotation, Band-Rotation und die Feuerrate.
  Gemerkt (`localStorage redOs.graphMotion`), live per Ref (kein Engine-Neustart).
- **🧊/▭ 3D-Aus (Leistungs-Modus)** für schwache Geräte: **orthografische** (flache)
  Projektion + alle teuren Effekte aus (Drift, Partikel-Fasern, Pulse, Auto-Rotation).
  Gemerkt (`localStorage redOs.graph3d`).
- **`prefers-reduced-motion`**: schaltet Drift/Pulse/Rotation/Feuern komplett ab (bestand, bleibt).

---

## 🧪 Testpunkte

- `app/`: `npx tsc -b` ✅ · `npx oxlint` ✅ (nur vorbestehende Markdown-Warnung) · `npm run build` ✅
- **Neuer E2E**: `tools/e2e/test-synapse.mjs` — seedt ein Notiz-Netz mit [[Wikilinks]],
  prüft: Welt „neuronal" aktiv · Neuronen auf der Kortex-Schale (12) · Bewegungs-Regler
  merkt 0.4/1.8 · Neuron-Feuern per Klick (Screenshot) · 3D-Aus gemerkt + rendert flach
  weiter · **mobil 390px** rendert · **keine JS-Exceptions**. → 🟢 komplett grün.
- **Smoke-Regression**: `tools/e2e/smoke.mjs` (jetzt inkl. `knowledge/wissensgraph`):
  35 Tabs + 5 Kern-Flows → 🟢 keine Exceptions.
- `sw.js` v127 → **v128** (gecachte Dateien geändert → Nutzer bitte **hart neu laden**).

## Vorher / Nachher
- **Vorher**: 10 Welten, Neuron-Optik + Pulse waren in ALLEN Welten gleich; kein eigener
  „Neuronal"-Modus, kein Bewegungs-Regler, kein 3D-Aus-Schalter.
- **Nachher**: dedizierte, feuernde **Neuronal-Welt** als Highlight + globaler
  **Bewegungs-Regler** + **Leistungs-/3D-Aus-Modus** → schön UND auf schwachen Geräten nutzbar.

## Bewusst NICHT gemacht (ehrlich)
- KI-Wochensynthese, „Frage an mein Wissen"-Ausbau, weitere Block-3-⭐ jenseits von
  Bewegung/Feuern: nächste Sessions (Doc-Regel „pro Session 3–5, ⭐ zuerst").
- Kein Auto-Merge, kein Push auf `main` (Nutzer-Freigabe nötig).
