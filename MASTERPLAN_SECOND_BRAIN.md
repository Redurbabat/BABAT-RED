# MASTERPLAN — BABAT RED als "Zweites Gehirn"

> **Vision:** BABAT RED wird nicht nur ein persönliches Betriebssystem. Es wird das beste Wissensmanagement-System der Welt — kombiniert die beste Obsidian-Funktionalität mit KI-Features, die Obsidian NICHT hat.

**Status:** 2026-07-03 | Phase 5+ Planning | Knowledge Graph Ready | AI Ready

---

## 📋 Inhaltsverzeichnis

1. [Ist-Analyse](#ist-analyse)
2. [Feature-Gaps & Empfehlungen](#feature-gaps--empfehlungen)
3. [Datenstrukturen & Schemas](#datenstrukturen--schemas)
4. [AI Memory System](#ai-memory-system)
5. [Semantic Search & Embeddings](#semantic-search--embeddings)
6. [Knowledge Graph Architektur](#knowledge-graph-architektur)
7. [Obsidian++ Features](#obsidian--features)
8. [Technologie-Stack](#technologie-stack)
9. [Integrations-Plan](#integrations-plan)
10. [Priorisierte Roadmap](#priorisierte-roadmap)

---

## Ist-Analyse

### ✅ Was bereits existiert

| Feature | Status | Lage |
|---------|--------|------|
| **Markdown Notes** | ✅ MVP | `app/src/features/wissen/` |
| **Wikilinks [[...]]** | ✅ Implementiert | WissenService.ts |
| **Tags #tag** | ✅ Implementiert | parseTags(), alleTags() |
| **Backlinks** | ✅ Implementiert | backlinks() |
| **PARA Folders** | ✅ Implementiert | ORDNER (Inbox/Projects/Areas/Resources/Archive) |
| **Graph View** | ✅ MVP | GraphView.tsx + layoutGraph() |
| **Daily/Weekly Notes** | ✅ Implementiert | holeOderErstelleDaily/Weekly() |
| **Templates** | ✅ MVP | DAILY_TEMPLATE, WEEKLY_TEMPLATE |
| **Full-Text Search** | ✅ Basic | sucheNotizen() (keine Semantic Search) |
| **AI Agents** | ✅ Phase 5 | `/brain/agents/` (10 Agenten) |
| **Ollama Integration** | ✅ Phase 5 | Lokal oder Cloud KI |
| **RED OS** | ✅ Phase 5 | Knowledge + Learning + AI Spaces |
| **Graphify** | ✅ Vorhanden | `graphify-out/` Knowledge Graph |

### ❌ Was fehlt (für echtes "Zweites Gehirn")

| Feature | Wichtigkeit | Aufwand | Impact |
|---------|-------------|---------|--------|
| **Semantic Search** | 🔴 HOCH | Mittel | Qualität der Suche +1000% |
| **AI Auto-Linking** | 🔴 HOCH | Mittel | Automatische Wissensgraph-Vervollständigung |
| **AI Memory System** | 🔴 HOCH | Hoch | Macht echtes "zweites Gehirn" möglich |
| **Embeddings** | 🔴 HOCH | Mittel | Ermöglicht semantische Operationen |
| **AI Summaries** | 🟠 MITTEL | Klein | Schnelle Übersichten |
| **Smart Tags** | 🟠 MITTEL | Klein | Bessere Kategori sierung |
| **AI Flashcards** | 🟠 MITTEL | Klein | Lernoptimierung |
| **Properties/Metadata** | 🟠 MITTEL | Mittel | Strukturierte Daten in Notes |
| **Canvas Mode** | 🟡 NIEDRIG | Mittel | Visuelle Projekt-Planung |
| **Callouts** | 🟡 NIEDRIG | Klein | Visuelle Highlights |
| **Embedded Media** | 🟡 NIEDRIG | Mittel | Bilder/Videos in Notes |
| **PDF Annotation** | 🟡 NIEDRIG | Hoch | Document Management |
| **Audio Notes** | 🟡 NIEDRIG | Mittel | Voice-to-Text |
| **Advanced Graph UI** | 🟠 MITTEL | Hoch | Better visualization, clustering, filtering |
| **Cross-Module Links** | 🔴 HOCH | Hoch | Finanzen → Learning → Projects → Code |
| **Timeline View** | 🟠 MITTEL | Mittel | Chronologische Übersicht |
| **Duplicate Detection** | 🟠 MITTEL | Klein | AI-gestützte Duplikat-Erkennung |
| **Graph Coloring** | 🟡 NIEDRIG | Klein | Visuelle Cluster-Erkennung |
| **Daily Review** | 🟠 MITTEL | Klein | Automatische Tages-Auswertung |
| **Weekly/Monthly Reviews** | 🟠 MITTEL | Mittel | Automatische Reflexion |

---

## Feature-Gaps & Empfehlungen

### 🟢 Obsidian-Features wir BEREITS haben

```
✅ Notes (Markdown)
✅ Folders (PARA)
✅ Tags
✅ Backlinks
✅ Bidirectional Links (Wikilinks)
✅ Graph View
✅ Daily Notes
✅ Templates
✅ Local First (IndexedDB)
```

### 🟡 Obsidian-Features, die WIR hinzufügen sollten

| Feature | Warum? | Wie? |
|---------|--------|------|
| **Properties** | Strukturierte Metadaten (Type, Priority, Due Date, etc.) | Schema-Field in WissenNotiz + YAML-Header |
| **Callouts** | Visuelle Hervorhebung (> [!INFO], > [!WARNING]) | Markdown extension in Markdown.tsx |
| **Canvas** | Freie Positionierung von Blöcken für Brainstorming | Neue Canvas-Komponente (D&D) |
| **Embedded Media** | Bilder/Videos direkt in Notes | Upload to IndexedDB, show as `![alt](data:)` |
| **Better Search** | Regex, Operators (file:, tag:, line:) | sucheNotizen() erweitern |
| **Alias** | Alternative Titel für Notizen | `aliases: [...]` in Properties |

### 🟢 Obsidian++ Features (besser als Obsidian!)

Diese Features existieren in Obsidian nicht oder sind viel schwächer:

| Feature | Obsidian | BABAT RED Goal | Impact |
|---------|----------|----------------|--------|
| **AI Summary** | ❌ Nein (nur via Plugins) | ✅ Eingebaut | 1-Klick Zusammenfassung beliebiger Notizen |
| **AI Auto-Linking** | ❌ Nein | ✅ Eingebaut | Automatisch verwandte Notizen erkennen |
| **AI Memory** | ❌ Nein | ✅ Eingebaut | Langfristige Wissensverwaltung |
| **Semantic Search** | ❌ Nur via Copilot (Plugin) | ✅ Eingebaut | "Wie lerne ich React?" vs "react" |
| **AI Flashcards** | ❌ Nur via Plugins | ✅ Eingebaut | Auto-generierte Lernkarten |
| **AI Quiz** | ❌ Nein | ✅ Eingebaut | Automatische Tests generieren |
| **AI Timeline** | ❌ Nein | ✅ Eingebaut | Visuelle Zeitachse mit Insights |
| **Graph Communities** | 🟡 Exists (Obsidian 1.6) | ✅ Erweitert | Farbliche Cluster, Smart Grouping |
| **Smart Tags** | ❌ Nein | ✅ Eingebaut | Automatische Tag-Vorschläge |
| **Duplicate Detection** | ❌ Community Plugin | ✅ Eingebaut | AI-gestützte Duplikat-Erkennung |
| **Learning Paths** | ❌ Nein | ✅ Eingebaut | KI erzeugt Lernpfade |
| **Cross-Module Knowledge Graph** | ❌ Nein | ✅ Eingebaut | Alle 22 Module verbunden |

---

## Datenstrukturen & Schemas

### 📊 Erweiterte WissenNotiz (Properties)

```typescript
interface WissenNotiz {
  // Bestehend
  id: string;
  titel: string;
  inhalt: string;
  ordner: WissenOrdner;
  favorit: boolean;
  vorlage: boolean;
  erstellt: string;
  geaendert: string;

  // NEU: Properties (wie Obsidian YAML-Header)
  properties?: {
    type?: 'note' | 'project' | 'person' | 'concept' | 'reference';
    priority?: 'low' | 'normal' | 'high' | 'urgent';
    status?: 'todo' | 'in-progress' | 'done' | 'archived';
    dueDate?: string; // ISO date
    tags?: string[]; // Strukturiert, nicht aus Inhalt geparst
    aliases?: string[]; // Alternative Titel
    color?: string; // Farbkodierung
    createdBy?: string; // Mensch oder AI?
    confidence?: number; // 0-1: wie sicher ist diese Note
  };

  // NEU: Embedding für Semantic Search
  embedding?: number[]; // 1536-dim OpenAI / Ollama
  embeddingModel?: string; // 'openai' | 'ollama-embedding'
  embeddingDate?: string;

  // NEU: AI Metadata
  aiSummary?: string;
  aiConnections?: {
    notizId: string;
    relevance: number; // 0-1
    reason: string; // Warum verwandt?
  }[];
  aiSuggestedTags?: { tag: string; confidence: number }[];

  // NEU: Media
  mediaLinks?: {
    type: 'image' | 'video' | 'pdf' | 'file';
    dataUrl?: string; // IndexedDB
    url?: string; // Cloud
    caption?: string;
  }[];
}
```

### 🧠 AI Memory System

```typescript
interface AiMemory {
  // Kurzzeit (aktuelle Session, max 7 Tage)
  kurzzeit: MemoryItem[];

  // Mittelfristig (letzte 3 Monate)
  mittelfristig: MemoryItem[];

  // Langzeit (alles)
  langzeit: MemoryItem[];
}

interface MemoryItem {
  id: string;
  type: 'concept' | 'fact' | 'pattern' | 'insight' | 'person' | 'project';
  content: string;
  notizIds: string[]; // Source notes
  weight: number; // 0-1: Wichtigkeit
  lastAccessed: string;
  created: string;
  embedding?: number[];
  tags?: string[];
}
```

### 📍 Cross-Module Knowledge Graph

```typescript
interface GraphNode {
  id: string; // 'wissen:note-id' | 'finanzen:category' | 'lernen:karte' etc
  type: 'note' | 'project' | 'person' | 'concept' | 'finance' | 'learning' | 'code' | 'agent';
  module: string; // 'wissen', 'finanzen', 'lernen', etc
  title: string;
  description?: string;
  embedding?: number[];
  metadata?: Record<string, unknown>;
}

interface GraphEdge {
  from: string;
  to: string;
  type: 'mentions' | 'references' | 'related' | 'causes' | 'depends' | 'implements';
  weight: number; // 0-1: Stärke der Verbindung
  confidence?: number; // 0-1: Sicherheit der Connection
  createdByAI?: boolean;
}

interface KnowledgeGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
  communities: {
    id: string;
    name: string;
    nodeIds: string[];
    color: string;
  }[];
}
```

---

## AI Memory System

### 🧠 Konzept: Dreistufiges Gedächtnis

```
┌─────────────────────────────────────────────┐
│  Langzeit (Persistent, Embeddings)          │
│  - Alle Konzepte, Fakten, Patterns          │
│  - Mit Semantic Search erreichbar           │
└─────────────────────────────────────────────┘
         ↑                          ↑
         │                          │
         └──────────┬───────────────┘
                    │ Decay über Zeit
         ┌──────────┴───────────────┐
         ↓                          ↓
    ┌──────────────┐         ┌──────────────┐
    │ Mittelfrist  │         │  Kurzzeit    │
    │ (3 Monate)   │←───────→│  (Session)   │
    └──────────────┘         └──────────────┘
         ↑                          ↑
         │                          │
         └──────────┬───────────────┘
                    │ Aktive Nutzung
             (Umwandlung basierend auf
              Häufigkeit & Relevanz)
```

### 🔄 Automatische Gedächtnis-Updates

```typescript
interface MemoryOperation {
  trigger: 'daily' | 'weekly' | 'on-note-change' | 'on-search' | 'on-ai-request';
  operation:
    | 'extract_facts'       // Notizen → Fakten
    | 'consolidate'         // Ähnliche Items mergen
    | 'decay_old'           // Alte Items schwächer
    | 'suggest_connections' // AI findet Verbindungen
    | 'extract_patterns';   // KI erkennt Patterns

  schedule: {
    daily: ['extract_facts', 'suggest_connections'];
    weekly: ['consolidate', 'decay_old', 'extract_patterns'];
  };
}
```

### 🤖 Memory-Agent (aus brain/agents/)

```
RED Memory Agent:
├─ Liest täglich alle Notizen
├─ Extrahiert Konzepte, Fakten, Patterns
├─ Verdichtet ähnliche Items
├─ Erkennt Duplika te
├─ Erzeugt Smart-Tags
├─ Findet Zusammenhänge (Semantic)
├─ Warnt vor veralteten Notizen
├─ Aktualisiert Embeddings
└─ Schlägt Verbindungen vor
```

---

## Semantic Search & Embeddings

### 🔍 Suchlogik: 3 Modi

```typescript
type SearchMode = 'keyword' | 'semantic' | 'hybrid';

function search(query: string, mode: SearchMode = 'hybrid') {
  if (mode === 'keyword') {
    // Aktuell: sucheNotizen() — einfache String-Suche
    return sucheNotizen(notizen, query);
  }

  if (mode === 'semantic') {
    // Neu: Query → Embedding → ähnliche Notes finden
    const queryEmbedding = await embed(query);
    return notizen
      .filter(n => n.embedding)
      .map(n => ({
        note: n,
        similarity: cosineSimilarity(queryEmbedding, n.embedding!)
      }))
      .filter(r => r.similarity > 0.6)
      .sort((a, b) => b.similarity - a.similarity)
      .map(r => r.note);
  }

  if (mode === 'hybrid') {
    // Kombiniert beide: Keyword-Treffer + ähnliche
    const keywordResults = sucheNotizen(notizen, query);
    const semanticResults = search(query, 'semantic');
    return [...new Set([...keywordResults, ...semanticResults])];
  }
}
```

### 🔢 Embeddings: Welche Modelle?

| Modell | Kosten | Qualität | Offline | Empfehlung |
|--------|--------|----------|---------|------------|
| **OpenAI text-embedding-3-small** | $0.02 / 1M tokens | ⭐⭐⭐⭐⭐ | ❌ | ✅ Production |
| **Ollama mistral-embed** | 🆓 Local | ⭐⭐⭐ | ✅ | ✅ Privacy-First |
| **Hugging Face Sentence-Transformers** | 🆓 Local | ⭐⭐⭐ | ✅ | ✅ Alternative |
| **Anthropic (Claude)** | Eingebaut in API | ⭐⭐⭐⭐ | ❌ | 🤔 Könnte später kommen |

**Strategie:**
- Nutzer kann wählen: Cloud (OpenAI) oder Offline (Ollama)
- Embeddings im IndexedDB cachen
- Automatisches Update: 1× täglich oder bei neuen Notizen

---

## Knowledge Graph Architektur

### 🕸️ Graphify Integration (bereits vorhanden!)

BABAT RED hat bereits **Graphify** (`graphify-out/`). Das ist fantastisch!

**Was können wir damit machen:**

```bash
# 1. Query: "Wie hängt Finanzen mit Lernen zusammen?"
graphify query "relationship between finanzen and lernen"

# 2. Path: "Welche Notizen verbinden ReactJS und Projekte?"
graphify path "react" "projekte"

# 3. Explain: "Was ist ein Agent?"
graphify explain "Agent"
```

**Wie wir es erweitern:**

1. **Alle 22 Module ins Graph:** Nicht nur Notes, sondern auch:
   - Finanzen (Kategorien, Transaktionen, Budgets)
   - Lernen (Kurse, Lernkarten, Prüfungen)
   - Projekte (Meilensteine, Tasks)
   - Code (GitHub Commits, Pull Requests)
   - Personen (Kontakte, Beziehungen)

2. **AI-gestützte Kanten:** Not nur "mentions", sondern auch:
   - "causes" (Diese Note verursacht eine Ausgabe)
   - "enables" (Diese Wissenslücke blockiert dieses Projekt)
   - "contradicts" (Widerspruch zu anderer Note)

3. **Communities/Cluster:** Graph-Färbung
   - Cluster 1: "Finanzielle Planung" (Budget, Sparen, Investitionen)
   - Cluster 2: "Lernreise: React" (Tutorials, Projekte, Prüfungen)
   - Cluster 3: "Work Projects" (Baustelle, Tasks, Timeline)

### 🎨 Graph UI Verbesserungen

```typescript
interface GraphViewSettings {
  // Visualisierung
  layout: 'force' | 'hierarchy' | 'circular' | 'radial';
  nodeSize: 'degree' | 'importance' | 'custom';
  nodeColor: 'type' | 'community' | 'module' | 'custom';
  edgeWidth: 'weight' | 'confidence' | 'custom';

  // Filter
  showOnlyType?: GraphNodeType;
  showOnlyModule?: string;
  showOnlyCommunity?: string;
  hideArchivedNotes?: boolean;
  minSimilarity?: number; // 0-1

  // Interaktivität
  enableDrag: boolean;
  enableZoom: boolean;
  enableSearch: boolean;
  enableFilter: boolean;
  onNodeClick?: (node: GraphNode) => void;
}
```

---

## Obsidian++ Features

### 1. 🤖 AI Summary (1-Click)

```typescript
async function summarizeNote(notiz: WissenNotiz): Promise<string> {
  // Nutzt Claude API oder lokale Ollama
  const response = await callAI(
    `Fasse diese Notiz in 2-3 Sätzen zusammen:\n\n${notiz.inhalt}`,
    { maxTokens: 150 }
  );
  // In Notiz speichern unter note.aiSummary
  return response.text;
}
```

### 2. 🔗 AI Auto-Linking

```typescript
async function suggestConnections(notiz: WissenNotiz): Promise<{
  notizId: string;
  relevance: number;
  reason: string;
}[]> {
  // 1. Semantic Search
  const queryEmbedding = await embed(notiz.titel);
  const similar = findSimilarNotes(queryEmbedding);

  // 2. Keyword Extraction
  const keywords = await extractKeywords(notiz.inhalt);

  // 3. Tag-basierte Verbindungen
  const byTag = findByTags(keywords);

  // 4. Kombinieren & Ranking
  return [...similar, ...byTag]
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, 5);
}
```

### 3. 📚 AI Flashcards

```typescript
async function generateFlashcards(notiz: WissenNotiz): Promise<Flashcard[]> {
  const response = await callAI(
    `Erstelle 5 Flashcards aus dieser Notiz im JSON-Format:
    {
      "cards": [
        {"question": "...", "answer": "..."},
        ...
      ]
    }
    
    Inhalt:
    ${notiz.inhalt}`,
    { model: 'claude' }
  );

  // Speichern unter learning/flashcards
  return JSON.parse(response.text).cards;
}
```

### 4. 🎯 AI Quiz Generator

```typescript
async function generateQuiz(notiz: WissenNotiz): Promise<Quiz> {
  const response = await callAI(
    `Erstelle ein 5-Fragen-Quiz basierend auf dieser Notiz.
    Format: JSON mit questions (single-choice, multiple-choice oder free-text)`,
    { model: 'claude' }
  );

  return parseQuizJson(response.text);
}
```

### 5. 📅 AI Timeline

```typescript
interface TimelineEvent {
  date: string;
  title: string;
  description: string;
  importance: number;
  relatedNotes: string[];
}

async function extractTimeline(notizen: WissenNotiz[]): Promise<TimelineEvent[]> {
  // KI extrahiert Daten/Ereignisse aus Notizen
  const events = await callAI(
    `Extrahiere alle Daten/Ereignisse aus diesen Notizen:
    ${notizen.map(n => `# ${n.titel}\n${n.inhalt}`).join('\n\n')}

    Format: JSON mit [{ date, title, description, importance }]`
  );

  return sortByDate(parseEvents(events));
}
```

### 6. 🏆 Smart Tags

```typescript
async function suggestSmartTags(notiz: WissenNotiz): Promise<string[]> {
  // 1. Existing Tags
  const currentTags = parseTags(notiz.inhalt);

  // 2. KI-Vorschläge
  const suggested = await callAI(
    `Welche Tags passen zu dieser Notiz? (max 5, keine Überlappung mit ${currentTags.join(',')})
    Titel: ${notiz.titel}
    Inhalt: ${notiz.inhalt}`,
    { model: 'claude' }
  );

  // Format: tag1, tag2, tag3...
  return parseTags(suggested.text);
}
```

### 7. 📈 Duplicate Detection

```typescript
async function detectDuplicates(notizen: WissenNotiz[]): Promise<[WissenNotiz, WissenNotiz][]> {
  const duplicates: [WissenNotiz, WissenNotiz][] = [];

  // 1. Exakte & Levenshtein-Ähnlichkeit
  const exactMatches = findeDuplikate(notizen); // Existierend

  // 2. Semantic Ähnlichkeit
  for (let i = 0; i < notizen.length; i++) {
    for (let j = i + 1; j < notizen.length; j++) {
      const sim = cosineSimilarity(
        notizen[i].embedding,
        notizen[j].embedding
      );
      if (sim > 0.85) {
        duplicates.push([notizen[i], notizen[j]]);
      }
    }
  }

  return [...new Set(duplicates)];
}
```

### 8. 🚀 Learning Paths

```typescript
interface LearningPath {
  title: string;
  goal: string;
  steps: {
    order: number;
    title: string;
    notizId?: string;
    description: string;
    estimatedTime: number; // Minuten
  }[];
}

async function generateLearningPath(topic: string): Promise<LearningPath> {
  // 1. Finde alle relevanten Notizen zum Topic
  const relatedNotes = await search(topic, 'semantic');

  // 2. KI sortiert in logische Reihenfolge
  const response = await callAI(
    `Erstelle einen Lernpfad für: "${topic}"
    
    Verfügbare Ressourcen:
    ${relatedNotes.map(n => `- ${n.titel}: ${n.inhalt.slice(0, 100)}`).join('\n')}

    Format: JSON mit steps (title, description, estimatedTime)`,
    { model: 'claude' }
  );

  return parsePathJson(response.text);
}
```

### 9. 🤝 Cross-Module Insights

```typescript
interface Insight {
  type: 'connection' | 'gap' | 'opportunity' | 'warning' | 'pattern';
  title: string;
  description: string;
  modules: string[]; // Z.B. ['wissen', 'finanzen', 'lernen']
  relatedNotes: string[];
  action?: string;
}

async function generateInsights(db: DB): Promise<Insight[]> {
  // Beispiel: "Du lernst React, aber hast kein Projekt dafür"
  const insights: Insight[] = [];

  const learning = db.redOs?.learning?.items || [];
  const projects = db.redOs?.projects || [];

  const reactLearning = learning.filter(l =>
    l.titel.toLowerCase().includes('react')
  );

  if (reactLearning.length > 0 && projects.length === 0) {
    insights.push({
      type: 'opportunity',
      title: 'Praktiziere React',
      description: 'Du lernst React, könnte ein Projekt dir helfen?',
      modules: ['lernen', 'wissen'],
      relatedNotes: reactLearning.map(r => r.id),
      action: 'Neues Projekt erstellen'
    });
  }

  return insights;
}
```

---

## Technologie-Stack

### 💾 Datenbank-Entscheidungen

| Layer | Aktuell | Zu bewerten | Empfehlung |
|-------|---------|-------------|------------|
| **Local Storage** | IndexedDB | ✅ Behalten | ✅ Best für PWA |
| **Cloud Sync** | Supabase PostgreSQL | ✅ Behalten | ✅ Gut für Backup |
| **Embeddings DB** | - | Neo4j / Weaviate | 🤔 Später evaluieren |
| **Vector Search** | - | Milvus / Qdrant | 🤔 Wenn Embeddings viele |
| **Graph DB** | Graphify (lokal) | ✅ Neo4j optional | ✅ Graphify genügt |

### 🤖 AI Models

```typescript
// Strategie: Nutzer entscheidet, wir supporten mehrere

interface AIConfig {
  provider: 'openai' | 'anthropic' | 'ollama' | 'gemini';
  model: string;
  apiKey?: string; // Für OpenAI/Anthropic
  ollamaHost?: string; // Für lokale Ollama
}

const supportedModels = {
  openai: ['gpt-4-turbo', 'gpt-3.5-turbo'],
  anthropic: ['claude-3-opus', 'claude-3-sonnet'],
  ollama: ['mistral', 'llama2', 'neural-chat'],
  gemini: ['gemini-pro'],
};
```

### 🔗 Integration-Punkte

```
┌─────────────────────────────────────────────┐
│           BABAT RED UI (React)              │
└──────────┬──────────────────────────────────┘
           │
    ┌──────┴──────────────────────┐
    │                             │
┌───▼────────────┐      ┌────────▼──────────┐
│  Frontend Hooks │      │   Services Layer  │
│  (useDB, etc)  │      │  (WissenService)  │
└───┬────────────┘      └────────┬──────────┘
    │                            │
┌───▼─────────────────────────────▼──┐
│         Store / Redux-like         │
│   (dbStore mit Mutators)           │
└───┬──────────────────────────────┬─┘
    │                              │
┌───▼──────────────┐      ┌────────▼──────────────┐
│   IndexedDB      │      │  Supabase / Cloud    │
│  (Local State)   │      │  (Sync & Backup)     │
└──────────────────┘      └──────────────────────┘

┌──────────────────────────────────────────────────┐
│             AI Integration Layer                 │
│  (Neue Module)                                   │
├──────────────────────────────────────────────────┤
│  EmbeddingService  │  AIService  │  MemoryService │
└────┬──────────────────┬─────────────┬────────────┘
     │                  │             │
  ┌──▼────┐    ┌───────▼──┐  ┌──────▼──┐
  │Ollama  │    │OpenAI    │  │Graphify │
  │(Local) │    │(Cloud)   │  │ (Graph) │
  └────────┘    └──────────┘  └─────────┘
```

### 📦 Neue Dependencies (nach Bedarf)

```json
{
  "dependencies": {
    "react": "^18.2",
    "vite": "^5.0",
    "tailwind": "^3.3",
    "framer-motion": "^10.0",
    "zustand": "^4.0",

    // AI Integration
    "openai": "^4.0",          // OpenAI API
    "js-tiktoken": "^1.0",      // Token counting
    
    // Vector/Embeddings (optional für später)
    // "weaviate-client": "^1.0",
    // "milvus2-sdk-node": "^2.0",
    
    // Graph Visualization
    // "vis-network": "^9.0",   // Alternative zu custom layout
    // "d3": "^7.0",            // Falls Force-Layout komplexer wird
    
    // Rich Markdown
    "remark": "^15.0",
    "remark-gfm": "^4.0",      // GitHub Flavored Markdown
    "rehype-react": "^8.0",    // Convert to React

    // Persistence
    "idb": "^8.0",             // Better IndexedDB wrapper
    "quill": "^2.0",           // Rich Text Editor (optional)
  }
}
```

---

## Integrations-Plan

### 🔄 Cross-Module Knowledge Graph

**Vision:** Alles mit allem verbunden

```
┌─────────────────────────────────────────┐
│        BABAT RED Knowledge Universe       │
├─────────────────────────────────────────┤
│                                         │
│  🧠 Wissen (Notes, Concepts)            │
│       ↓ ↑                               │
│  📚 Lernen (Courses, Flashcards)        │
│       ↓ ↑                               │
│  💼 Projekte (Tasks, Timeline)          │
│       ↓ ↑                               │
│  💰 Finanzen (Budget, Ziele)            │
│       ↓ ↑                               │
│  👤 Personen (Kontakte, Teams)          │
│       ↓ ↑                               │
│  💻 Code (GitHub, Commits)              │
│       ↓ ↑                               │
│  🤖 Agents (RED AI, Memory)             │
│                                         │
└─────────────────────────────────────────┘
```

**Concrete Links:**
- Note "React Basics" → Flashcard "What is useState?" → Project "Todo App"
- Expense "AWS Cloud" → Note "Cloud Computing" → Learning "AWS Course"
- Person "John" → Meeting Note → Project "Team App"
- GitHub Commit → Note mit Code Snippet → Flashcard Quiz

### 🏗️ Architektur-Integration

**Wie neue AI-Features in bestehende Structure passen:**

```
app/src/
├── features/
│   └── wissen/
│       ├── components/
│       │   ├── WissenView.tsx          (existiert)
│       │   ├── GraphView.tsx           (existiert)
│       │   └── ✨ NEW:
│       │       ├── AIPanel.tsx         (Summaries, Suggestions)
│       │       ├── SemanticSearch.tsx  (New Search Mode)
│       │       └── MemoryInsights.tsx  (AI Insights)
│       │
│       ├── services/
│       │   ├── WissenService.ts        (existiert)
│       │   └── ✨ NEW:
│       │       ├── EmbeddingService.ts (Embeddings)
│       │       ├── AIService.ts        (LLM Calls)
│       │       ├── MemoryService.ts    (AI Memory)
│       │       └── GraphService.ts     (Cross-Module Graph)
│       │
│       └── data/
│           └── ✨ NEW:
│               └── memoryStore.ts      (Memory Persistence)
│
├── hooks/
│   └── ✨ NEW:
│       ├── useEmbeddings.ts            (Embedding Cache)
│       ├── useMemory.ts                (AI Memory Access)
│       └── useAIServices.ts            (AI Config)
│
└── utils/
    └── ✨ NEW:
        ├── embeddings.ts               (Embedding Functions)
        ├── similarity.ts               (Cosine, etc)
        └── keywords.ts                 (Keyword Extraction)
```

---

## Priorisierte Roadmap

### Phase MVP (2-3 Wochen) — "AI-Ready Wissen"

**Ziel:** Wissen für echte KI-Features vorbereiten (keine fancy UI, pure Infrastructure)

- [ ] **1.1** WissenNotiz Schema erweitern (Properties, embedding Feld, aiSummary)
- [ ] **1.2** EmbeddingService: Integrate OpenAI oder Ollama
  - [ ] Embedding-Caching in IndexedDB
  - [ ] Batch-Processing für Performance
  - [ ] Background Job: "Fehlende Embeddings berechnen"
- [ ] **1.3** MemoryService: 3-stufiges Gedächtnis implementieren
  - [ ] kurzzeit / mittelfristig / langzeit in DB
  - [ ] Daily Decay: alte Items schwächer werden
  - [ ] Fact-Extraction aus Notizen
- [ ] **1.4** AIService Wrapper: OpenAI & Ollama Support
  - [ ] Provider-Agnostische Interface
  - [ ] Token-Counting
  - [ ] Error Handling & Retry
- [ ] **1.5** Semantic Search Backend (kein UI yet!)
  - [ ] searchNotes('semantic') Function
  - [ ] Hybrid Search (keyword + semantic)
  - [ ] Performance-Test (1000 Notes)
- [ ] **1.6** Basic AI Insights (1-2 einfache)
  - [ ] Duplicate Detector
  - [ ] Stale Notes Detector
  - [ ] Run Daily as Background Job

**Output:** Infrastructure is ready; KI läuft, aber wenig UI noch

---

### Phase 1.0 (3-4 Wochen) — "Obsidian++ Basics"

**Ziel:** Erste AI-Features sichtbar für Nutzer

- [ ] **2.1** AI Summary (1-Click)
  - [ ] Button in NotizEditor: "📝 Zusammenfassung"
  - [ ] Display under note
  - [ ] Cache in DB
- [ ] **2.2** Smart Tags
  - [ ] AI suggests 3-5 tags
  - [ ] Side panel: "Suggested Tags"
  - [ ] Add with 1 click
- [ ] **2.3** AI Auto-Linking (Phase 1)
  - [ ] After every note change: scan for connections
  - [ ] Show "🔗 AI suggested 3 connections"
  - [ ] Accept/Ignore (creates Wikilinks)
- [ ] **2.4** Semantic Search UI
  - [ ] Search bar mode picker: "Keyword / Semantic / Hybrid"
  - [ ] Display similarity score
  - [ ] A/B Test gegen Keyword Search
- [ ] **2.5** Properties Editor
  - [ ] Add "Type, Priority, Status, Due Date, Aliases"
  - [ ] Render in note header
  - [ ] Use for filtering/sorting
- [ ] **2.6** Duplicate Detection UI
  - [ ] Run daily, show warnings
  - [ ] "Merge" or "Mark as Related" buttons
  - [ ] Dashboard widget

**Output:** AI wird sichtbar & hilft dem Nutzer

---

### Phase 2.0 (4-5 Wochen) — "Obsidian++ Mastery"

**Ziel:** Weitere AI Features + Better Graph + Learning Integration

- [ ] **3.1** AI Flashcards (Integration mit Lernen-Modul)
  - [ ] "📚 Generate Flashcards" button
  - [ ] Add to learning/flashcards
  - [ ] SM-2 Integration
- [ ] **3.2** AI Quiz Generator
  - [ ] "📋 Generate Quiz" button
  - [ ] 5-10 Fragen auto-generiert
  - [ ] Quiz-Results speichern
- [ ] **3.3** Advanced Graph UI
  - [ ] Layout options (force, hierarchy, circular)
  - [ ] Color by: Type / Community / Module
  - [ ] Filter: by type, module, community
  - [ ] Search in graph
  - [ ] Timeline view
- [ ] **3.4** Learning Paths
  - [ ] "🚀 Create Learning Path for [topic]"
  - [ ] AI erzeugt steps mit Notes & Flashcards
  - [ ] Progress tracking
  - [ ] Recommendations
- [ ] **3.5** Cross-Module Insights
  - [ ] Dashboard widget: "Smart Insights"
  - [ ] Beispiel: "You learn React but have no project"
  - [ ] Actionable recommendations
- [ ] **3.6** AI Timeline
  - [ ] Extract dates from notes
  - [ ] Chronological view
  - [ ] Importance coloring
  - [ ] Show related notes

**Output:** BABAT RED ist echtes "Zweites Gehirn"

---

### Phase 3.0 (4-5 Wochen) — "Intelligence Layer"

**Ziel:** Deep cross-module integration + Advanced AI Features

- [ ] **4.1** Full Cross-Module Graph
  - [ ] All 22 modules → Nodes
  - [ ] Finanzen: Categories, Transactions, Goals
  - [ ] Lernen: Courses, Flashcards, Exams
  - [ ] Projekte: Tasks, Milestones
  - [ ] Code: Repos, Commits, Issues
  - [ ] Personen: Contacts, Relationships
  - [ ] All connected in Graphify
- [ ] **4.2** AI Memory Consolidation
  - [ ] Weekly review: extract key facts
  - [ ] Monthly review: identify patterns
  - [ ] Identify forgotten concepts
  - [ ] Recommend review schedule
- [ ] **4.3** Advanced Duplicate Detection
  - [ ] Semantic + Syntactic
  - [ ] Merge suggestion
  - [ ] Conflict resolution
- [ ] **4.4** Daily Review Automation
  - [ ] Trigger: "Review your day"
  - [ ] Show: top 5 insights
  - [ ] Auto-summarize notes
  - [ ] Generate action items
- [ ] **4.5** Weekly/Monthly Reviews
  - [ ] Auto-generate review notes
  - [ ] Top achievements
  - [ ] Patterns & insights
  - [ ] Goals progress
- [ ] **4.6** AI Content Suggestions
  - [ ] "What should you learn next?"
  - [ ] "You spend too much on X"
  - [ ] "You haven't coded in Y days"

**Output:** Intelligence weaved throughout the system

---

### Phase 4.0+ (Ongoing) — "Long-Term Vision"

**Ziel:** Obsidian als Konkurrenz überflügeln

- [ ] **5.1** Graph Communities mit Colors
  - [ ] Auto-detect groups (React, Finances, Health)
  - [ ] Color + name each
  - [ ] Filter by community
- [ ] **5.2** Advanced Search (Operators)
  - [ ] `file:wissen`, `tag:#react`, `before:2026-01`
  - [ ] Combine: `file:wissen tag:#react before:2026-01`
- [ ] **5.3** Canvas Mode (Obsidian-like)
  - [ ] Freie Positionierung von Notes
  - [ ] D&D zum Erstellen von Links
  - [ ] Brainstorming Tool
- [ ] **5.4** Callouts & Rich Formatting
  - [ ] > [!INFO], > [!WARNING], etc
  - [ ] Code syntax highlighting
  - [ ] Math rendering (LaTeX)
- [ ] **5.5** Embedded Media
  - [ ] Images, Videos in Notes
  - [ ] Store in IndexedDB
  - [ ] Progressive loading
- [ ] **5.6** Audio Notes (Voice-to-Text)
  - [ ] Record → Transcribe → Create Note
  - [ ] Use Ollama Whisper or APIs
- [ ] **5.7** PDF Annotation
  - [ ] Upload PDFs
  - [ ] Highlight & annotate
  - [ ] Extract to notes
- [ ] **5.8** Plugin System (später)
  - [ ] Allow user scripts
  - [ ] Community plugins
  - [ ] Custom AI workflows

---

## 📊 Success Metrics

| Metric | Target | Wie messen? |
|--------|--------|-------------|
| **Notiz-Volumen** | 1.000+ Notes | DB Count |
| **Avg. Search Quality** | Top 3 Results richtig | User Feedback |
| **AI Suggestions Accepted** | >60% | Click tracking |
| **Duplicate Rate** | <2% | Monthly audit |
| **Graph Insights** | >10/Woche | Dashboard widget |
| **Learning Paths Used** | >50% of users | Session tracking |
| **Offline Functionality** | 100% | SW cache tests |
| **Page Load Time** | <500ms | Lighthouse |

---

## 🎯 Entscheidungen & Fragen für Nutzer

**Vor Phase MVP muss beantwortet sein:**

1. **AI Provider:** OpenAI (best quality, $) oder Ollama (free, local)?
   - → Empfehlung: OpenAI for embeddings + optional Ollama for privacy
   
2. **Graph DB:** Graphify (schon vorhanden) oder Neo4j?
   - → Empfehlung: Graphify genügt, später Neo4j optional

3. **Embeddings Model:** text-embedding-3-small oder mistral-embed?
   - → Empfehlung: Nutzer-Wahl, default: OpenAI

4. **Mobile Support:** Tauri Desktop zuerst oder Web-Mobile?
   - → Empfehlung: Web-Mobile zuerst (PWA), Tauri später

5. **Data Privacy:** Alle Embeddings lokal speichern?
   - → Empfehlung: Ja, nur optional Cloud Sync

---

## 📝 Zusammenfassung

### BABAT RED wird...

| Aspekt | Status | Ziel |
|--------|--------|------|
| **Knowledge Base** | ✅ 80% | ✅ 100% mit Properties, Media |
| **AI Integration** | ✅ 10% (Agents) | ✅ 90% mit Embeddings, Memory, Insights |
| **Graph** | ✅ 40% (basic) | ✅ 100% mit Communities, Cross-Module |
| **Semantic Search** | ❌ 0% | ✅ 100% |
| **AI Features** | ❌ 0% | ✅ 95% (All except Canvas/PDF) |
| **vs Obsidian** | 🟡 Equal | ✅ Superior (AI) |
| **Production Ready** | 🟡 Phase 5 | ✅ Phase 2.0 (3+ months) |

### Der Plan

```
Now         MVP(2w)      1.0(4w)       2.0(4w)       3.0(4w)
│───────────│─────────────│──────────────│─────────────│
Research  Infrastructure  Basic UI     Advanced AI   Intelligence
          + AI Backend    + Insights    + Graph       + Mastery

                                                   "BABAT RED =
                                                   Better than
                                                   Obsidian"
```

---

**Next Steps:**
1. Nutzer genehmigt Roadmap & Entscheidungen
2. Phase MVP starts
3. Wöchentliche Updates im CLAUDE.md

Made with ❤️ for a Second Brain that learns.
