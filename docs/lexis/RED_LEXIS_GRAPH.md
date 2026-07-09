# 🕸 RED Lexis Graph Engine

> Lern-Wissensnetz mit typisierten Knoten, Voraussetzungs-DAG und abgeleiteten
> Lernpfaden. Prinzip nach Marble os-taxonomy, **clean-room** umgesetzt
> (siehe [OS_TAXONOMY_LEXIS](../architecture/OS_TAXONOMY_LEXIS.md)).
> Local-first, ohne KI voll funktionsfähig. Tab `lexisgraph` (Learning-Domäne).

## Datenmodell (`redOs.lexisGraph`, additiv + self-heal)

**Knoten** (`LexisGraphNode`) — ein Micro-Topic:

| Feld | Bedeutung |
|---|---|
| `id` | `lgn_…` (Seeds: `lgn_seed_…`, deterministisch) |
| `type` | `konzept · vokabel · grammatik · lektion · pruefung · thema · faehigkeit · lernziel` — „Voraussetzung" ist eine **Relation**, kein Typ |
| `title/description` | Kurztitel + 1–2 Sätze |
| `language/level/tags` | z. B. `kurmanci` / `A1` / `["grammatik"]` |
| `mastery` | 0–100; **bei `ref.art==="wort"` ABGELEITET** aus dem echten SRS-Stand (`srsWdh` → 0/34/67/100), nie doppelt gespeichert |
| `ref?` | `{art:"wort"\|"grammatik"\|"pruefung"; refId}` — verknüpft statt dupliziert |
| `createdAt/updatedAt` | ISO |

**Kanten** (`LexisGraphEdge`): `id, from, to, relation, strength (hard|soft), explanation`.

## Relations-Semantik

| Relation | Bedeutung | Beispiel |
|---|---|---|
| `prerequisite_of` | A muss vor B sitzen (**DAG — Zyklen werden abgewiesen**) | Alphabet → Basisvokabular |
| `related_to` | thematisch verwandt (ungerichtet gedacht) | Zahlen ↔ Alltag |
| `part_of` | A ist Baustein von B | Familie → Basisvokabular |
| `example_of` | A ist Beispiel für B | „Ez baş im" → bûn-Sätze |
| `tests` | A prüft B | Prüfung → Thema |
| `improves` | A verbessert B | Reader → Wortschatz |
| `blocks` | A blockiert B (Warn-Relation) | Wissenslücke → Lernziel |
| `unlocks` | A schaltet B explizit frei | Meilenstein → neues Thema |

`strength`: **hard** = Pflicht (fließt in Empfehlungen/Freischaltung ein),
**soft** = hilfreich (wird angezeigt, blockiert nicht). `explanation` = die
Marble-Idee „reason": jede Kante begründet sich selbst.

## Service-API (`apps/learning/lexisgraph/services/LexisGraphService.ts`)

- CRUD: `getNodes/getEdges` (lesen via `leseRedOs`-Kopie) · `addNode/updateNode/
  deleteNode` (löscht Kanten mit) · `addEdge` (blockt Selbst-Kanten, Duplikate,
  `prerequisite_of`-Zyklen) · `removeEdge` — alle Mutatoren via `ros(db)` in-place.
- Abfragen: `getPrerequisites` / `getUnlockedBy` (direkte Nachbarn mit Kante) ·
  `getLearningPath(db, ziel)` = transitive Voraussetzungen → **Kahn-Topologie**,
  Grundlagen zuerst, Ziel am Ende · `getWeakNodes` (mastery < 50, schwächste
  zuerst) · `getNextRecommendedNodes` (selbst < 80, alle **harten** Prereqs ≥ 80).
- `masteryVon(db, node)` — EINE Quelle für Mastery (leitet Wort-Refs ab).
- `seedGraph()` — Kurmancî-A1-Start-DAG (15 Knoten, 17 Kanten,
  `data/seedKurmanci.ts`), idempotent (nur wenn leer).
- Schwellen: `MEISTER_SCHWELLE=80`, `SCHWACH_SCHWELLE=50`.

## UI (`RedLexisGraph.tsx`, mobile-first, bewusst KEIN 3D)

Empfehlungs-Leiste → Filter (Sprache/Level/Typ) → Karten-Liste mit
Mastery-Balken → Detail (Beschreibung, Voraussetzungen mit 🟢/🔴-Ampel +
Begründung, „Schaltet frei", ✅ Als gelernt markieren, ＋ Voraussetzung,
🧭 Lernpfad als geordnete Checkliste, ＋ Knoten). Wort-Ref-Knoten verweisen
auf das Lexis-Training statt „gelernt"-Knopf.

## Integration (verknüpft, nicht gedoppelt)

- **Vokabeln**: Knoten mit `ref.art="wort"` → Mastery = echter `srsWdh`-Stand.
- **Grammatik/Prüfungen**: `ref.art="grammatik"/"pruefung"` (GRAMM-IDs bzw.
  `pruefungen`-IDs) — Referenz für Sprung/Anzeige.
- **RED Brain/Universum**: der Universum-Graph zeigt weiter ALLE Daten;
  der Lern-Graph ist die didaktische Sicht (Voraussetzungen statt Ähnlichkeit).
- **AI-Tutor (optional, später)**: Agenten können `getWeakNodes` +
  `getNextRecommendedNodes` in den System-Prompt bekommen (Muster
  Lernstand→reber) — der Graph funktioniert ohne KI vollständig.

## Future
Auto-Knoten aus Lexis-Themen (1 Klick „Thema → Knoten") · Kanten-Vorschläge aus
`related_to`-Heuristik (gemeinsame Tags) · Marble-Import-Paket als optionales
Asset mit ODbL-Attribution · Graph-Mini-Ansicht (Canvas 2D) für Desktop.
