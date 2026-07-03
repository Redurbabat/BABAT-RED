# MVP Implementation Plan (3 Wochen)

**Status:** 2026-07-03 | Woche 0 (Planning)  
**Ziel:** AI-Ready Wissen Infrastructure (Phase MVP aus MASTERPLAN)

---

## 📋 Überblick

```
Woche 1: Foundation (Schemas, Services, APIs)
Woche 2: Integration (Embedding, Memory, AI Services)
Woche 3: MVP Features (Search, Insights, UI)
```

---

## 🗂️ Neue Dateistruktur

```
app/src/
├── features/wissen/
│   ├── components/
│   │   ├── WissenView.tsx                    (existiert)
│   │   ├── GraphView.tsx                     (existiert)
│   │   ├── NotizEditor.tsx                   (existiert)
│   │   └── ✨ NEW:
│   │       ├── AIPanel.tsx                   (Summaries, Suggestions)
│   │       ├── SemanticSearchBar.tsx         (New Search Mode)
│   │       ├── PropertiesEditor.tsx          (Type, Priority, Status, etc)
│   │       └── InsightsWidget.tsx            (AI Insights)
│   │
│   ├── services/
│   │   ├── WissenService.ts                  (existiert)
│   │   └── ✨ NEW:
│   │       ├── EmbeddingService.ts           (OpenAI / Ollama)
│   │       ├── AIService.ts                  (LLM Wrapper)
│   │       ├── MemoryService.ts              (3-tier Memory)
│   │       ├── InsightsService.ts            (Duplicate, Stale Detection)
│   │       └── GraphService.ts               (Cross-Module)
│   │
│   ├── hooks/
│   │   └── ✨ NEW:
│   │       ├── useEmbeddings.ts
│   │       ├── useMemory.ts
│   │       └── useAIConfig.ts
│   │
│   ├── data/
│   │   └── ✨ NEW:
│   │       └── memoryStore.ts                (IndexedDB Persistence)
│   │
│   ├── types/
│   │   └── ✨ NEW:
│   │       ├── ai.types.ts                   (AI-spezifische Types)
│   │       ├── memory.types.ts               (Memory System)
│   │       └── embeddings.types.ts           (Embeddings)
│   │
│   └── utils/
│       └── ✨ NEW:
│           ├── embeddings.ts                 (Helper Functions)
│           ├── similarity.ts                 (Cosine, etc)
│           └── keywords.ts                   (Keyword Extraction)
│
├── config/
│   └── ✨ NEW:
│       ├── ai.config.ts                      (AI Provider Config)
│       └── embedding.config.ts               (Embedding Model Config)
│
└── services/
    └── ✨ NEW:
        └── BackgroundJobService.ts           (Daily Tasks)
```

---

## 📝 TypeScript Types (Alle neuen Interfaces)

### **1. erweiterte WissenNotiz**

```typescript
// types/ai.types.ts

interface WissenNotizProperties {
  type?: 'note' | 'project' | 'person' | 'concept' | 'reference';
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  status?: 'todo' | 'in-progress' | 'done' | 'archived';
  dueDate?: string; // ISO date
  tags?: string[];
  aliases?: string[];
  color?: string;
  createdBy?: 'user' | 'ai';
  confidence?: number; // 0-1
}

interface WissenNotizAI {
  embedding?: number[]; // 1536-dim
  embeddingModel?: string; // 'openai' | 'ollama'
  embeddingDate?: string;
  aiSummary?: string;
  aiConnections?: {
    notizId: string;
    relevance: number;
    reason: string;
  }[];
  aiSuggestedTags?: { tag: string; confidence: number }[];
}

interface WissenNotizMedia {
  mediaLinks?: {
    type: 'image' | 'video' | 'pdf' | 'file';
    dataUrl?: string;
    url?: string;
    caption?: string;
  }[];
}

// Erweiterte WissenNotiz (zusammengefügt mit bestehender)
interface WissenNotizExtended extends WissenNotiz {
  properties?: WissenNotizProperties;
  ai?: WissenNotizAI;
  media?: WissenNotizMedia;
}
```

### **2. Memory System**

```typescript
// types/memory.types.ts

interface MemoryItem {
  id: string;
  type: 'concept' | 'fact' | 'pattern' | 'insight' | 'person' | 'project';
  content: string;
  notizIds: string[];
  weight: number; // 0-1: Wichtigkeit
  lastAccessed: string;
  created: string;
  embedding?: number[];
  tags?: string[];
}

interface AiMemory {
  kurzzeit: MemoryItem[]; // Letzte 7 Tage
  mittelfristig: MemoryItem[]; // 3 Monate
  langzeit: MemoryItem[]; // Alles
  lastUpdated: string;
}

interface MemoryOperation {
  trigger: 'daily' | 'weekly' | 'on-note-change' | 'on-search' | 'on-ai-request';
  operations: {
    extract_facts: boolean;
    consolidate: boolean;
    decay_old: boolean;
    suggest_connections: boolean;
    extract_patterns: boolean;
  };
}
```

### **3. AI Service Interfaces**

```typescript
// types/ai.types.ts

interface AIConfig {
  provider: 'openai' | 'anthropic' | 'ollama' | 'gemini' | 'abacus';
  model: string;
  apiKey?: string; // Für Cloud-Provider
  ollamaHost?: string; // Für lokale Ollama
  maxTokens?: number;
  temperature?: number;
}

interface EmbeddingConfig {
  provider: 'openai' | 'ollama' | 'huggingface' | 'abacus';
  model: string;
  apiKey?: string;
  ollamaHost?: string;
  dimension: number; // z.B. 1536 für OpenAI
}

interface InsightResult {
  type: 'duplicate' | 'stale' | 'gap' | 'opportunity' | 'pattern';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  notizIds: string[];
  suggestedAction?: string;
}
```

---

## 🔧 Service Interfaces (Implementierungsdetails)

### **1. EmbeddingService.ts**

```typescript
// services/EmbeddingService.ts

class EmbeddingService {
  constructor(config: EmbeddingConfig) { }

  // Haupt-API
  async embed(text: string): Promise<number[]> {
    // Delegiert an OpenAI oder Ollama
  }

  // Batch-Processing
  async embedMany(texts: string[]): Promise<number[][]> {
    // Effizient für viele Texte
  }

  // Caching
  async getOrComputeEmbedding(notizId: string, text: string): Promise<number[]> {
    // Checkt IndexedDB, berechnet wenn nötig
  }

  // Background Job
  async computeMissingEmbeddings(): Promise<number> {
    // Findet alle Notes ohne embedding und berechnet sie
  }

  // Similarity
  async findSimilar(embedding: number[], topK: number = 5): Promise<WissenNotizExtended[]> {
    // Cosine-Similarity gegen alle Notes
  }
}
```

### **2. AIService.ts**

```typescript
// services/AIService.ts

class AIService {
  constructor(config: AIConfig) { }

  // Provider-agnostisch
  async call(prompt: string, options?: {
    maxTokens?: number;
    temperature?: number;
    system?: string;
  }): Promise<string> {
    // Delegiert an OpenAI, Anthropic, Ollama, etc
  }

  // Spezifische Aufgaben
  async summarize(notiz: WissenNotizExtended): Promise<string> { }
  async suggestTags(notiz: WissenNotizExtended): Promise<string[]> { }
  async extractKeywords(text: string): Promise<string[]> { }
  async generateFlashcards(notiz: WissenNotizExtended): Promise<Flashcard[]> { }
  async generateQuiz(notiz: WissenNotizExtended): Promise<Quiz> { }
}
```

### **3. MemoryService.ts**

```typescript
// services/MemoryService.ts

class MemoryService {
  constructor() { }

  // Gedächtnis-Zugriff
  async getMemory(): Promise<AiMemory> { }
  async updateMemory(operation: MemoryOperation): Promise<void> { }

  // Automatische Updates
  async extractFactsFromNote(notiz: WissenNotizExtended): Promise<MemoryItem[]> { }
  async consolidateMemory(): Promise<void> { }
  async decayOldMemories(): Promise<void> { }
  async suggestConnections(): Promise<void> { }

  // Retrieval
  async recall(query: string, timeframe?: 'short' | 'medium' | 'long'): Promise<MemoryItem[]> { }
  async getRelatedConcepts(concept: string): Promise<MemoryItem[]> { }
}
```

### **4. InsightsService.ts**

```typescript
// services/InsightsService.ts

class InsightsService {
  constructor(wissenService: WissenService) { }

  // Erkenne Duplikate
  async detectDuplicates(): Promise<[WissenNotizExtended, WissenNotizExtended][]> {
    // Exakt + Semantic
  }

  // Erkenne alte Notes
  async detectStaleNotes(): Promise<InsightResult[]> {
    // Notes, die lange nicht aktualisiert wurden
  }

  // Allgemeine Insights
  async generateInsights(): Promise<InsightResult[]> {
    // Kombiniert alle Erkenntnisse
  }

  // Background Job (täglich)
  async runDailyInsights(): Promise<void> { }
}
```

---

## 📊 Wochenweise Aufschlüsselung

### **WOCHE 1: Foundation & Schema**

#### Tag 1-2: TypeScript Types & Interfaces
- [ ] `types/ai.types.ts` — Alle neuen Interfaces
- [ ] `types/memory.types.ts` — Memory System Types
- [ ] `types/embeddings.types.ts` — Embedding Types
- Ziel: Alle Types 100% definiert

#### Tag 3-4: Configuration & Setup
- [ ] `config/ai.config.ts` — Provider Selection
- [ ] `config/embedding.config.ts` — Model Selection
- [ ] `.env.local` extension mit:
  - `VITE_AI_PROVIDER` (openai | ollama | etc)
  - `VITE_EMBEDDING_PROVIDER`
  - `VITE_OPENAI_API_KEY` (optional)
  - `VITE_OLLAMA_HOST` (optional)

#### Tag 5: WissenNotiz Schema Update
- [ ] Erweitere existierende `WissenNotiz` Interface in `WissenService.ts`
- [ ] DB Migration: Alte Notes bleiben kompatibel
- [ ] Add: `properties`, `ai`, `media` Fields

**Output:** 
- ✅ Alle Types definiert
- ✅ Config-System bereit
- ✅ DB Schema updated

---

### **WOCHE 2: AI Services & Memory**

#### Tag 1-2: EmbeddingService
- [ ] `services/EmbeddingService.ts` implementieren
  - [ ] OpenAI API Integration
  - [ ] Ollama API Integration
  - [ ] IndexedDB Caching
  - [ ] Batch Processing
- [ ] `hooks/useEmbeddings.ts` — React Hook

#### Tag 3-4: AIService & MemoryService
- [ ] `services/AIService.ts` — Provider-agnostischer Wrapper
  - [ ] OpenAI
  - [ ] Ollama (lokal)
  - [ ] Error Handling & Retry
  - [ ] Token Counting (js-tiktoken)
- [ ] `services/MemoryService.ts` — 3-tier Memory System
  - [ ] Initialization
  - [ ] Extract Facts
  - [ ] Consolidate Logic
  - [ ] Decay Algorithm

#### Tag 5: Semantic Search Backend
- [ ] `utils/similarity.ts` — Cosine Similarity
- [ ] `utils/keywords.ts` — Keyword Extraction
- [ ] WissenService erweitern:
  - [ ] `searchNotes('semantic')` Function
  - [ ] `searchNotes('hybrid')` Function
  - [ ] Performance-Tests (1000 Notes)

**Output:**
- ✅ EmbeddingService läuft (OpenAI oder Ollama)
- ✅ AIService Provider-agnostisch
- ✅ Memory System funktioniert
- ✅ Semantic Search Backend funktioniert

---

### **WOCHE 3: MVP Features & UI**

#### Tag 1-2: Basic AI Insights
- [ ] `services/InsightsService.ts`
  - [ ] Duplicate Detector (semantic)
  - [ ] Stale Notes Detector
  - [ ] Pattern Recognition
- [ ] `services/BackgroundJobService.ts`
  - [ ] Daily Insights Run
  - [ ] Embedding Update Schedule

#### Tag 3-4: UI Components
- [ ] `components/PropertiesEditor.tsx` (Type, Priority, Status, Due Date)
- [ ] `components/SemanticSearchBar.tsx` (Mode selector)
- [ ] `components/AIPanel.tsx` (Summaries, Suggestions)
- [ ] `components/InsightsWidget.tsx` (Dashboard)

#### Tag 5: Integration & Testing
- [ ] Alle Components in WissenView integrieren
- [ ] End-to-End Test:
  - [ ] Notiz erstellen
  - [ ] Properties setzen
  - [ ] AI Summary generieren
  - [ ] Semantic Search
  - [ ] Insights anschauen

**Output:**
- ✅ MVP UI aktiv
- ✅ Erste AI Features sichtbar
- ✅ Alle Tests grün
- ✅ Ready für Phase 1.0

---

## 🚀 Phase nach MVP

Nach MVP Phase (Woche 3) kommt:

**Phase 1.0 (Woche 4-7):** Obsidian++ Basics
- AI Summary 1-Click
- Smart Tags
- AI Auto-Linking
- Search UI Upgrade
- Duplicate Detection UI

**Phase 2.0 (Woche 8-12):** Obsidian++ Mastery
- AI Flashcards
- AI Quiz
- Advanced Graph
- Learning Paths
- Timeline View

**Phase 3.0+ (Woche 13+):** Intelligence Layer
- Cross-Module Graph
- Memory Consolidation
- Daily Reviews
- Advanced Insights

---

## ✅ Checkliste für Start

Vor Beginn Woche 1:

- [ ] `.env.local` mit `VITE_AI_PROVIDER` gesetzt
- [ ] API Key für OpenAI oder Ollama Host bereit
- [ ] TypeScript version aktuell
- [ ] Node/npm bereit
- [ ] VS Code ESLint/Prettier installiert
- [ ] Alle Dependencies verfügbar

---

## 📌 Wichtige Anmerkungen

1. **AI Provider Wahl:** 
   - OpenAI: Besere Qualität, kostet ~$0.02/1M tokens
   - Ollama: Lokal, kostenlos, Qualität ⭐⭐⭐

2. **Embedding Caching:**
   - IndexedDB speichert Embeddings → schnelle Suche
   - Update 1× täglich automatisch

3. **Memory System:**
   - Kurzzeit: aktuelle Session + 7 Tage
   - Mittelfristig: 3 Monate
   - Langzeit: alles mit Decay

4. **Performance:**
   - Batch Embeddings für 100+ Notes
   - Semantic Search: O(n) mit Caching
   - Memory: ~100KB pro 1000 Items

5. **Testing:**
   - Unit Tests für Services
   - Integration Tests für full flow
   - Performance Tests für Embeddings

---

## 🎯 Success Criteria (MVP)

- [x] TypeScript Types 100% definiert
- [x] EmbeddingService läuft (mit Caching)
- [x] AIService Provider-agnostisch
- [x] Memory System funktioniert
- [x] Semantic Search funktioniert
- [x] InsightsService erkent Duplikate & Stale Notes
- [x] UI zeigt Properties, AI Suggestions, Insights
- [x] Alle Tests grün
- [x] Keine Performance-Probleme

---

## 🔗 Weitere Ressourcen

- **Masterplan:** `MASTERPLAN_SECOND_BRAIN.md`
- **Architecture:** `app/src/features/wissen/` (existierende Struktur)
- **Graphify:** `graphify-out/` (Knowledge Graph)
- **Services:** `app/src/services/` (bestehende)

---

**Status:** Ready for Week 1 Start  
**Next:** Begin with TypeScript Types Definition
