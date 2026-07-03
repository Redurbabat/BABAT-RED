# BABAT RED — Komplette Architektur v2.0 (Next-Gen)

> **Senior Architect Review** — Ein persönliches KI-Betriebssystem, moderner als Notion, Obsidian & ChatGPT.
> 
> **Phase:** Evolution → Next.js-basierte Monorepo mit TypeScript, Premium-Motion und AI-Agent-System.

---

## 📊 Executive Summary

### Vision
RED ist kein einfaches Tool — es ist ein **persönliches digitales Betriebssystem**. Es integriert:
- 📓 Wissensmanagement (Markdown, Wikis, Tags, Graph)
- 🧠 Lernen (SM-2, Spaced Repetition, Quiz)
- 💼 Produktivität (Ziele, Gewohnheiten, Kalender)
- 💰 Finanzen (Budget, Schulden, Sparziele)
- 🤖 KI-Agenten (10+ spezialisierte Agenten)
- 🔒 Sicherheit (E2E-Verschlüsselung, 2FA, Offline)

### Technologie-Stack (Entscheidung)
| Bereich | Technology | Grund |
|---------|-----------|-------|
| **Frontend** | React 19 + TypeScript 6 | Schnell, typsicher, Ecosystem |
| **Framework** | Vite (aktuell), Next.js (optional Phase) | Vite: schneller Dev-Loop; Next.js: wenn Server-Rendering nötig |
| **Styling** | Tailwind CSS v4 + CSS Variables | Utility-first, Theme-System |
| **Motion** | Framer Motion (aktuell: Motion.dev) | Premium Animations, 60fps |
| **State** | Zustand + Context API | Lightweight, Composition-friendly |
| **Database** | Supabase (PostgreSQL) + IndexedDB | Cloud-Sync + Offline-First |
| **Auth** | Supabase Auth (JWT + OAuth) | Sichere Sessions, Biometric Support |
| **AI** | Claude API + Ollama (lokal optional) | Hybrid: Cloud + Local |
| **Desktop** | Tauri (Phase 4) | Rust-Performance, System-Access |
| **Deployment** | Vercel (Web) + Self-Hosted Option | CDN, Zero-Config, Control |

---

## 📁 Ordnerstruktur (Feature-Based Architecture)

```
RED/
├── app/                           # React Vite App (Current Production)
│   ├── src/
│   │   ├── app/                   # App Shell & Routing
│   │   │   ├── App.tsx
│   │   │   ├── RedOsShell.tsx
│   │   │   ├── redOsRouter.ts     # SPA Router
│   │   │   ├── redOsSpaces.ts     # Workspace Definition
│   │   │   ├── RedOsDashboard.tsx
│   │   │   └── RedOsCommandPalette.tsx
│   │   │
│   │   ├── features/              # Feature Modules (Zanzibar-Style)
│   │   │   ├── wissen/            # Knowledge Management
│   │   │   │   ├── components/
│   │   │   │   │   ├── WissenView.tsx
│   │   │   │   │   ├── Markdown.tsx
│   │   │   │   │   ├── GraphView.tsx
│   │   │   │   │   ├── Wikilinks.tsx
│   │   │   │   │   ├── DailyNote.tsx
│   │   │   │   │   └── NoteTemplate.tsx
│   │   │   │   ├── services/
│   │   │   │   │   ├── WissenService.ts     # CRUD + Search
│   │   │   │   │   ├── GraphService.ts      # Backlinks, Relationships
│   │   │   │   │   ├── MarkdownService.ts   # Parsing, Rendering
│   │   │   │   │   └── SearchService.ts     # Full-text Search
│   │   │   │   ├── hooks/
│   │   │   │   │   ├── useWissen.ts
│   │   │   │   │   └── useSearch.ts
│   │   │   │   ├── types/
│   │   │   │   │   ├── Note.ts
│   │   │   │   │   ├── Tag.ts
│   │   │   │   │   └── Graph.ts
│   │   │   │   ├── utils/
│   │   │   │   │   ├── markdownParser.ts
│   │   │   │   │   ├── wikilinks.ts
│   │   │   │   │   └── slugify.ts
│   │   │   │   ├── data/
│   │   │   │   │   └── templates.ts        # Vorlagen
│   │   │   │   └── __tests__/
│   │   │   │       ├── WissenService.test.ts
│   │   │   │       └── markdownParser.test.ts
│   │   │   │
│   │   │   ├── agenten/            # AI Agent System
│   │   │   │   ├── components/
│   │   │   │   │   ├── RedAiView.tsx
│   │   │   │   │   ├── AgentSelector.tsx
│   │   │   │   │   ├── ConversationThread.tsx
│   │   │   │   │   ├── AgentMemory.tsx
│   │   │   │   │   └── AutomationPanel.tsx
│   │   │   │   ├── services/
│   │   │   │   │   ├── AgentService.ts      # Agent Orchestration
│   │   │   │   │   ├── OllamaService.ts     # Local AI Integration
│   │   │   │   │   ├── ClaudeService.ts     # Claude API Integration
│   │   │   │   │   ├── MemoryService.ts     # Short/Mid/Long-term Memory
│   │   │   │   │   ├── AutomationService.ts # Agent Actions
│   │   │   │   │   └── PromptService.ts     # Prompt Management
│   │   │   │   ├── agents/                  # Agent Definitions
│   │   │   │   │   ├── CEO.ts              # Strategic Planning
│   │   │   │   │   ├── CTO.ts              # Technical Architecture
│   │   │   │   │   ├── Designer.ts         # UI/UX Design
│   │   │   │   │   ├── Developer.ts        # Code Generation
│   │   │   │   │   ├── Finance.ts          # Financial Analysis
│   │   │   │   │   ├── Teacher.ts          # Learning Plans
│   │   │   │   │   ├── Research.ts         # Information Gathering
│   │   │   │   │   ├── ProjectManager.ts   # Task Planning
│   │   │   │   │   ├── QA.ts               # Quality Assurance
│   │   │   │   │   └── Security.ts         # Security Audits
│   │   │   │   ├── hooks/
│   │   │   │   │   ├── useAgent.ts
│   │   │   │   │   ├── useMemory.ts
│   │   │   │   │   └── useAutomation.ts
│   │   │   │   ├── types/
│   │   │   │   │   ├── Agent.ts
│   │   │   │   │   ├── Memory.ts
│   │   │   │   │   ├── Automation.ts
│   │   │   │   │   └── Message.ts
│   │   │   │   ├── data/
│   │   │   │   │   ├── agents.ts            # Agent Configs
│   │   │   │   │   ├── prompts.ts           # System Prompts
│   │   │   │   │   └── capabilities.ts      # Agent Capabilities
│   │   │   │   └── utils/
│   │   │   │       ├── tokenCounter.ts
│   │   │   │       ├── streaming.ts
│   │   │   │       └── agentSelector.ts
│   │   │   │
│   │   │   ├── lernen/             # Learning Module
│   │   │   │   ├── components/
│   │   │   │   │   ├── LernenView.tsx
│   │   │   │   │   ├── Flashcards.tsx
│   │   │   │   │   ├── SM2Algorithm.tsx
│   │   │   │   │   ├── QuizGenerator.tsx
│   │   │   │   │   └── LearningStats.tsx
│   │   │   │   ├── services/
│   │   │   │   │   ├── LernenService.ts
│   │   │   │   │   ├── FlashcardsService.ts
│   │   │   │   │   └── SM2Service.ts
│   │   │   │   ├── types/
│   │   │   │   │   ├── Card.ts
│   │   │   │   │   ├── Quiz.ts
│   │   │   │   │   └── Progress.ts
│   │   │   │   └── hooks/
│   │   │   │       └── useSpacedRepetition.ts
│   │   │   │
│   │   │   ├── finanzen/           # Finance Module
│   │   │   │   ├── components/
│   │   │   │   │   ├── FinanzenView.tsx
│   │   │   │   │   ├── FinanzUebersicht.tsx
│   │   │   │   │   ├── FinanzAnalyse.tsx
│   │   │   │   │   ├── CsvImport.tsx
│   │   │   │   │   ├── BudgetTracker.tsx
│   │   │   │   │   ├── SchuldenTracker.tsx
│   │   │   │   │   └── SparzielTracker.tsx
│   │   │   │   ├── services/
│   │   │   │   │   ├── FinanzenService.ts
│   │   │   │   │   ├── SchuldenService.ts
│   │   │   │   │   ├── SparzielService.ts
│   │   │   │   │   └── AnalyticsService.ts
│   │   │   │   ├── types/
│   │   │   │   │   ├── Transaction.ts
│   │   │   │   │   ├── Budget.ts
│   │   │   │   │   └── SavingsGoal.ts
│   │   │   │   └── hooks/
│   │   │   │       ├── useFinance.ts
│   │   │   │       └── useBudget.ts
│   │   │   │
│   │   │   ├── home/               # Dashboard
│   │   │   │   ├── components/
│   │   │   │   │   ├── HomeView.tsx
│   │   │   │   │   ├── WidgetGrid.tsx
│   │   │   │   │   ├── Widget.tsx
│   │   │   │   │   ├── QuickStats.tsx
│   │   │   │   │   └── UpcomingEvents.tsx
│   │   │   │   ├── services/
│   │   │   │   │   ├── HomeService.ts
│   │   │   │   │   └── WidgetService.ts
│   │   │   │   ├── types/
│   │   │   │   │   ├── Widget.ts
│   │   │   │   │   └── Dashboard.ts
│   │   │   │   └── data/
│   │   │   │       └── widgets.ts
│   │   │   │
│   │   │   ├── [other-features]/   # Schule, Kalender, Gewohnheiten, etc.
│   │   │   │   ├── components/
│   │   │   │   ├── services/
│   │   │   │   ├── types/
│   │   │   │   ├── hooks/
│   │   │   │   └── data/
│   │   │   │
│   │   │   └── cloud/              # Cloud Sync & Backup
│   │   │       ├── components/
│   │   │       │   └── CloudSync.tsx
│   │   │       ├── services/
│   │   │       │   ├── CloudService.ts
│   │   │       │   └── CryptoService.ts    # E2E Encryption
│   │   │       └── types/
│   │   │           └── CloudData.ts
│   │   │
│   │   ├── components/             # Shared UI Components
│   │   │   ├── red-os/
│   │   │   │   ├── RedOsUi.tsx      # Core UI
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   ├── Topbar.tsx
│   │   │   │   ├── BottomNav.tsx
│   │   │   │   ├── CommandPalette.tsx
│   │   │   │   └── ContextMenu.tsx
│   │   │   │
│   │   │   ├── motion/             # Animation Components
│   │   │   │   ├── MotionShell.tsx
│   │   │   │   ├── PremiumMotionMockups.tsx
│   │   │   │   ├── motionTokens.ts
│   │   │   │   ├── transitions.ts
│   │   │   │   └── gestures.ts
│   │   │   │
│   │   │   ├── ui/                 # Atomic UI Components
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Card.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   ├── Tabs.tsx
│   │   │   │   ├── Badge.tsx
│   │   │   │   ├── Dropdown.tsx
│   │   │   │   ├── Select.tsx
│   │   │   │   ├── Checkbox.tsx
│   │   │   │   ├── Toggle.tsx
│   │   │   │   └── Tooltip.tsx
│   │   │   │
│   │   │   ├── charts/
│   │   │   │   ├── PieChart.tsx
│   │   │   │   ├── BarChart.tsx
│   │   │   │   ├── LineChart.tsx
│   │   │   │   └── HeatmapChart.tsx
│   │   │   │
│   │   │   ├── Toast.tsx
│   │   │   └── Loading.tsx
│   │   │
│   │   ├── database/               # State Management & DB
│   │   │   ├── store.ts            # Zustand Store (Global State)
│   │   │   ├── schema.ts           # Database Schema (TypeScript)
│   │   │   ├── migrations/
│   │   │   │   ├── 001_initial.ts
│   │   │   │   └── 002_phase3_backup.ts
│   │   │   └── indexeddb/
│   │   │       ├── database.ts     # IndexedDB Setup
│   │   │       └── migrations.ts   # Schema Migrations
│   │   │
│   │   ├── hooks/                  # Custom React Hooks
│   │   │   ├── useDB.ts            # Database Hook
│   │   │   ├── useToast.ts         # Toast Notifications
│   │   │   ├── useLocalStorage.ts
│   │   │   ├── useAsync.ts
│   │   │   ├── useDebounce.ts
│   │   │   ├── useKeyboard.ts
│   │   │   └── useTheme.ts
│   │   │
│   │   ├── utils/                  # Utility Functions
│   │   │   ├── format.ts           # Format utilities
│   │   │   ├── date.ts             # Date helpers
│   │   │   ├── crypto.ts           # Encryption
│   │   │   ├── validation.ts       # Input validation
│   │   │   ├── api.ts              # API client
│   │   │   └── constants.ts        # App constants
│   │   │
│   │   ├── styles/                 # Global Styles
│   │   │   ├── theme.css           # CSS Variables (Dark/Light)
│   │   │   ├── animations.css      # Animation keyframes
│   │   │   ├── typography.css      # Font definitions
│   │   │   └── globals.css         # Global styles
│   │   │
│   │   ├── index.css               # Main CSS
│   │   ├── main.tsx
│   │   └── vite-env.d.ts
│   │
│   ├── public/                     # Static assets
│   │   ├── favicon.ico
│   │   ├── manifest.json           # PWA Manifest
│   │   └── offline.html            # Offline page
│   │
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── package.json
│
├── packages/                       # Monorepo Packages (Phase 4+)
│   ├── shared/                     # Shared Code
│   │   ├── src/
│   │   │   ├── types/
│   │   │   │   ├── common.ts       # Shared Types
│   │   │   │   └── api.ts
│   │   │   ├── utils/
│   │   │   │   ├── encryption.ts
│   │   │   │   └── validation.ts
│   │   │   └── constants.ts
│   │   └── package.json
│   │
│   ├── ui/                         # Component Library
│   │   ├── src/
│   │   │   ├── components/         # Atomic Components
│   │   │   ├── hooks/
│   │   │   ├── types/
│   │   │   └── styles/
│   │   └── package.json
│   │
│   └── database/                   # Database Layer
│       ├── src/
│       │   ├── schema.ts
│       │   ├── migrations/
│       │   └── seeds/
│       └── package.json
│
├── apps/                           # Multiple Apps (Phase 4+)
│   ├── web/                        # Next.js Web App (Optional evolution)
│   │   ├── src/
│   │   │   ├── app/                # Next.js 15 App Router
│   │   │   │   ├── (auth)/
│   │   │   │   ├── (workspace)/
│   │   │   │   ├── api/            # API Routes
│   │   │   │   ├── layout.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── features/
│   │   │   ├── components/
│   │   │   └── lib/
│   │   └── next.config.js
│   │
│   ├── desktop/                    # Tauri Desktop (Phase 4)
│   │   ├── src/
│   │   ├── tauri/
│   │   └── tauri.conf.json
│   │
│   └── mobile/                     # React Native (Phase 6)
│       ├── src/
│       └── app.json
│
├── api/                            # Backend Services (Optional)
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.ts
│   │   │   ├── knowledge.ts
│   │   │   ├── agents.ts
│   │   │   ├── finance.ts
│   │   │   └── sync.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts
│   │   │   ├── errorHandler.ts
│   │   │   └── cors.ts
│   │   ├── services/
│   │   │   ├── agentService.ts
│   │   │   ├── syncService.ts
│   │   │   └── notificationService.ts
│   │   └── main.ts
│   └── package.json
│
├── docs/                           # Documentation
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── AI_AGENTS.md
│   ├── DATABASE.md
│   ├── DEPLOYMENT.md
│   └── CONTRIBUTING.md
│
├── supabase/                       # Database Scripts
│   ├── migrations/
│   │   ├── 001_schema.sql
│   │   ├── 002_auth.sql
│   │   ├── 003_agents.sql
│   │   └── 004_backup.sql
│   ├── seeds/
│   │   └── agents.sql
│   └── functions/
│       ├── sync_handler.sql
│       └── backup_handler.sql
│
└── [Root Level Files]
    ├── package.json                # Monorepo Root
    ├── pnpm-workspace.yaml
    ├── turbo.json                  # Turborepo Config
    ├── VISION.md
    ├── ARCHITECTURE.md
    ├── ROADMAP.md
    ├── CHANGELOG.md
    └── README.md
```

---

## 🏗️ Komponentenstruktur (Atomic Design)

### Levels der Komponentenhierarchie

```typescript
// LEVEL 1: ATOMS (Basis-UI-Elemente)
Button.tsx
Input.tsx
Label.tsx
Badge.tsx
Icon.tsx
Spinner.tsx

// LEVEL 2: MOLECULES (Einfache Kombinationen)
FormField.tsx         // Label + Input + Error
SearchInput.tsx       // Input + Icon + Clear
Avatar.tsx           // Image + Fallback + Status
Card.tsx             // Container + Shadow + Padding
Tooltip.tsx          // Trigger + Popover + Arrow
Dropdown.tsx         // Button + Menu + Items

// LEVEL 3: ORGANISMS (Komplexe Kombos)
Navbar.tsx           // Logo + Nav + User Menu + Search
Sidebar.tsx          // Nav + Workspace Switcher
Modal.tsx            // Dialog + Header + Body + Footer
Table.tsx            // Headers + Rows + Pagination
Form.tsx             // Multiple Inputs + Validation + Submit
Dashboard.tsx        // Multiple Widgets + Grid Layout
CommandPalette.tsx   // Search + Results + Preview

// LEVEL 4: FEATURES (Business Logic)
FinanzenOverview.tsx // Combine organisms + services
LernenModule.tsx     // Flashcards + Progress + AI suggestions
AgentChat.tsx        // Messages + Input + Agent selector
```

### Komponenten-Design-Regeln

```typescript
// ✅ RICHTIG: Prop-basiert, komposierbar, unabhängig
export interface ButtonProps {
  variant: 'primary' | 'secondary' | 'ghost';
  size: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  disabled = false,
  onClick,
  children,
}) => {
  // Keine globalen Effekte
  // Keine API-Calls
  // Nur UI-Logik
  return (
    <button className={`btn btn-${variant} btn-${size}`}>
      {children}
    </button>
  );
};

// ✅ Story in Storybook (später)
export const Primary = () => <Button variant="primary">Click me</Button>;
```

---

## 🔧 TypeScript Best Practices

### 1. Strict Type Safety

```typescript
// tsconfig.json (STRICT MODE)
{
  "compilerOptions": {
    "strict": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitAny": true,
    "noImplicitThis": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

### 2. Feature Type Organization

```typescript
// src/features/wissen/types/Note.ts
export interface Note {
  id: string;
  title: string;
  content: string;
  tags: Tag[];
  createdAt: Date;
  updatedAt: Date;
  backlinks?: string[];
  pinned: boolean;
}

export interface Tag {
  id: string;
  name: string;
  color?: string;
}

export interface NoteFilter {
  tags?: string[];
  search?: string;
  sortBy?: 'created' | 'updated' | 'title';
  sortOrder?: 'asc' | 'desc';
}
```

### 3. Service Layer Pattern

```typescript
// src/features/finanzen/services/FinanzenService.ts
export interface IFinanzenService {
  getTransactions(filter: TransactionFilter): Promise<Transaction[]>;
  addTransaction(tx: CreateTransactionInput): Promise<Transaction>;
  deleteTransaction(id: string): Promise<void>;
  getAnalytics(period: DateRange): Promise<FinanceAnalytics>;
}

export class FinanzenService implements IFinanzenService {
  constructor(
    private db: Database,
    private logger: Logger,
  ) {}

  async getTransactions(filter: TransactionFilter): Promise<Transaction[]> {
    try {
      return await this.db.transactions.find(filter);
    } catch (error) {
      this.logger.error('Failed to fetch transactions', error);
      throw new ServiceError('FETCH_FAILED', 'Could not fetch transactions');
    }
  }

  // ... other methods
}
```

### 4. Custom Hooks Pattern

```typescript
// src/hooks/useDB.ts
interface UseDBResult<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
}

export const useDB = <T>(
  query: () => Promise<T>,
  deps: unknown[] = [],
): UseDBResult<T> => {
  const [data, setData] = React.useState<T | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<Error | null>(null);

  const refresh = React.useCallback(async () => {
    setLoading(true);
    try {
      const result = await query();
      setData(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }, [query]);

  React.useEffect(() => {
    refresh();
  }, deps);

  return { data, loading, error, refresh };
};
```

### 5. Error Handling & Generics

```typescript
// src/utils/api.ts
export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 500,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const apiCall = async <T,>(
  url: string,
  options?: RequestInit,
): Promise<T> => {
  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      throw new ApiError(
        `HTTP_${response.status}`,
        `API Error: ${response.statusText}`,
        response.status,
      );
    }
    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('NETWORK_ERROR', 'Network request failed');
  }
};
```

---

## 🤖 AI Agent System

### Agent Architecture

```typescript
// src/features/agenten/types/Agent.ts
export interface Agent {
  id: string;
  name: string;
  role: AgentRole;
  description: string;
  systemPrompt: string;
  capabilities: Capability[];
  tools: AgentTool[];
  memoryType: 'short' | 'mid' | 'long';
  temperature: number;
  maxTokens: number;
}

export type AgentRole = 
  | 'CEO'          // Strategic planning
  | 'CTO'          // Architecture decisions
  | 'Designer'     // UI/UX suggestions
  | 'Developer'    // Code generation
  | 'Finance'      // Financial analysis
  | 'Teacher'      // Learning paths
  | 'Research'     // Information gathering
  | 'ProjectManager' // Task planning
  | 'QA'           // Quality checks
  | 'Security';    // Security audits

export interface Capability {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
}

export interface AgentTool {
  name: string;
  description: string;
  handler: (input: unknown) => Promise<unknown>;
}
```

### Agent Service Implementation

```typescript
// src/features/agenten/services/AgentService.ts
export class AgentService {
  private agents: Map<string, Agent> = new Map();
  private memory: MemoryService;
  private claude: ClaudeService;

  async chat(
    agentId: string,
    message: string,
    context?: AgentContext,
  ): Promise<AgentResponse> {
    const agent = this.agents.get(agentId);
    if (!agent) throw new Error(`Agent ${agentId} not found`);

    // 1. Retrieve memory context
    const recentMemory = await this.memory.retrieve(
      agentId,
      message,
      agent.memoryType,
    );

    // 2. Build system prompt with context
    const systemPrompt = this.buildSystemPrompt(agent, recentMemory);

    // 3. Call Claude with streaming
    const response = await this.claude.chat({
      systemPrompt,
      messages: [{ role: 'user', content: message }],
      temperature: agent.temperature,
      maxTokens: agent.maxTokens,
    });

    // 4. Execute tools if needed
    if (response.toolCalls) {
      for (const toolCall of response.toolCalls) {
        const tool = agent.tools.find(t => t.name === toolCall.name);
        if (tool) {
          await tool.handler(toolCall.input);
        }
      }
    }

    // 5. Store in memory
    await this.memory.store(agentId, {
      userMessage: message,
      agentResponse: response.text,
      timestamp: new Date(),
    });

    return response;
  }

  private buildSystemPrompt(agent: Agent, memory: MemoryContext): string {
    return `You are ${agent.name}, a ${agent.role}.

Role: ${agent.description}

Capabilities: ${agent.capabilities.map(c => c.name).join(', ')}

Recent context:
${memory.summary}

Instructions:
- Be helpful, concise, and professional
- Consider the user's goals and context
- Suggest next steps when appropriate
- When in doubt, ask clarifying questions`;
  }
}
```

### Agent Memory System

```typescript
// src/features/agenten/services/MemoryService.ts
export interface Memory {
  id: string;
  agentId: string;
  type: 'short' | 'mid' | 'long';
  content: string;
  embedding: number[]; // For semantic search
  relevance: number;
  createdAt: Date;
  expiresAt?: Date; // For short-term memory
}

export class MemoryService {
  async store(agentId: string, data: MemoryData): Promise<void> {
    const embedding = await this.generateEmbedding(data.content);
    
    await this.db.memories.insert({
      agentId,
      type: this.determineMemoryType(data),
      content: JSON.stringify(data),
      embedding,
      createdAt: new Date(),
    });
  }

  async retrieve(
    agentId: string,
    query: string,
    type: 'short' | 'mid' | 'long',
  ): Promise<Memory[]> {
    const queryEmbedding = await this.generateEmbedding(query);
    
    return await this.db.memories.similaritySearch(
      queryEmbedding,
      {
        agentId,
        type,
        filter: { expiresAt: { $gt: new Date() } },
      },
      k: 5,
    );
  }

  private determineMemoryType(data: MemoryData): 'short' | 'mid' | 'long' {
    if (data.temporary) return 'short'; // Expires in 1 hour
    if (data.important) return 'long';  // Permanent
    return 'mid';                        // Expires in 7 days
  }

  private async generateEmbedding(text: string): Promise<number[]> {
    // Use Claude API embeddings or local Ollama
    return await this.embeddingService.embed(text);
  }
}
```

### Agent Automation System

```typescript
// src/features/agenten/services/AutomationService.ts
export interface Automation {
  id: string;
  name: string;
  trigger: TriggerConfig;
  agents: AgentAction[];
  enabled: boolean;
  createdAt: Date;
}

export interface AgentAction {
  agentId: string;
  action: string;
  params: Record<string, unknown>;
  onResult?: 'notify' | 'store' | 'execute';
}

export class AutomationService {
  async createAutomation(config: Automation): Promise<Automation> {
    // 1. Validate agents and actions
    for (const action of config.agents) {
      const agent = await this.agentService.getAgent(action.agentId);
      if (!agent.capabilities.includes(action.action)) {
        throw new Error(`Agent ${action.agentId} doesn't support ${action.action}`);
      }
    }

    // 2. Register trigger listener
    this.registerTrigger(config.trigger);

    // 3. Save to database
    return await this.db.automations.insert(config);
  }

  async executeAutomation(automationId: string): Promise<void> {
    const automation = await this.db.automations.findById(automationId);
    if (!automation.enabled) return;

    for (const action of automation.agents) {
      const response = await this.agentService.executeAction(
        action.agentId,
        action.action,
        action.params,
      );

      // Handle result
      if (action.onResult === 'notify') {
        await this.notificationService.send({
          title: `${automation.name} completed`,
          body: response.summary,
        });
      } else if (action.onResult === 'store') {
        await this.db.automationResults.insert({
          automationId,
          result: response,
          timestamp: new Date(),
        });
      }
    }
  }

  private registerTrigger(trigger: TriggerConfig): void {
    switch (trigger.type) {
      case 'time':
        schedule.scheduleJob(trigger.cron, () =>
          this.executeAutomation(trigger.automationId),
        );
        break;
      case 'event':
        this.eventBus.on(trigger.eventName, () =>
          this.executeAutomation(trigger.automationId),
        );
        break;
    }
  }
}
```

---

## 📊 Dashboard & Workspace Struktur

### Dashboard Widget System

```typescript
// src/features/home/types/Widget.ts
export interface Widget {
  id: string;
  type: WidgetType;
  title: string;
  size: 'small' | 'medium' | 'large';
  position: { x: number; y: number };
  config: Record<string, unknown>;
  refreshInterval?: number;
}

export type WidgetType =
  | 'stats'        // Key metrics
  | 'chart'        // Finance, learning progress
  | 'calendar'     // Upcoming events
  | 'notes'        // Recent notes
  | 'tasks'        // Todo list
  | 'weather'      // Weather widget
  | 'quick-actions' // Button grid
  | 'agenda'       // Daily schedule
  | 'focus'        // Focus/pomodoro timer
  | 'habit-ring'   // Habit tracker
  | 'ai-suggestion' // AI recommendations;

export interface DashboardConfig {
  workspaceId: string;
  layout: 'grid' | 'masonry' | 'kanban';
  widgets: Widget[];
  theme: 'light' | 'dark';
  gridSize: number; // px
}
```

### Widget Renderer

```typescript
// src/features/home/components/Widget.tsx
const WidgetComponents: Record<WidgetType, React.FC<WidgetProps>> = {
  stats: StatisticsWidget,
  chart: ChartWidget,
  calendar: CalendarWidget,
  notes: RecentNotesWidget,
  tasks: TaskListWidget,
  weather: WeatherWidget,
  'quick-actions': QuickActionsWidget,
  agenda: AgendaWidget,
  focus: FocusTimerWidget,
  'habit-ring': HabitRingWidget,
  'ai-suggestion': AISuggestionWidget,
};

export const Widget: React.FC<WidgetProps> = ({ widget, onRefresh }) => {
  const Component = WidgetComponents[widget.type];

  if (!Component) {
    return <div className="p-4 text-red-500">Unknown widget type</div>;
  }

  return (
    <motion.div
      layout
      className="widget bg-card rounded-lg border border-divider shadow-sm"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <div className="flex items-center justify-between p-4 border-b border-divider">
        <h3 className="font-semibold">{widget.title}</h3>
        <button onClick={() => onRefresh(widget.id)} className="icon-btn">
          <RefreshIcon />
        </button>
      </div>
      <Component config={widget.config} />
    </motion.div>
  );
};
```

### Workspace Configuration

```typescript
// src/app/redOsSpaces.ts
export interface Workspace {
  id: string;
  name: string;
  color: string;
  icon: string;
  modules: string[]; // Feature modules available
  settings: WorkspaceSettings;
}

export const WORKSPACES: Workspace[] = [
  {
    id: 'private',
    name: '🏠 Privat',
    color: 'pink',
    icon: 'home',
    modules: ['home', 'kalender', 'ziele', 'tagebuch', 'kontakte'],
    settings: { sidebarCollapsed: false },
  },
  {
    id: 'schule',
    name: '🎓 Schule',
    color: 'blue',
    icon: 'graduation-cap',
    modules: ['schule', 'lernen', 'flashcards'],
    settings: { sidebarCollapsed: false },
  },
  {
    id: 'arbeit',
    name: '🏗️ Arbeit',
    color: 'orange',
    icon: 'briefcase',
    modules: ['baustelle', 'statistik'],
    settings: { sidebarCollapsed: false },
  },
  {
    id: 'lernen',
    name: '📚 Lernen',
    color: 'purple',
    icon: 'book',
    modules: ['wissen', 'gewohnheiten', 'gesundheit', 'sprachen'],
    settings: { sidebarCollapsed: false },
  },
  {
    id: 'finanzen',
    name: '💰 Finanzen',
    color: 'green',
    icon: 'wallet',
    modules: ['finanzen', 'einkaufsliste'],
    settings: { sidebarCollapsed: false },
  },
];
```

---

## 🗄️ Database Struktur (Supabase PostgreSQL)

### Schema Overview

```sql
-- Auth & Users
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  theme 'light' | 'dark' | 'auto' DEFAULT 'auto',
  language TEXT DEFAULT 'de',
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Knowledge Base
CREATE TABLE notes (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  excerpt TEXT,
  is_pinned BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

CREATE TABLE note_tags (
  note_id UUID REFERENCES notes(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL,
  PRIMARY KEY (note_id, tag_id)
);

CREATE TABLE note_links (
  source_note_id UUID NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  target_note_id UUID NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT now(),
  PRIMARY KEY (source_note_id, target_note_id)
);

-- AI Agents & Memory
CREATE TABLE agent_conversations (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  agent_id TEXT NOT NULL,
  title TEXT,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

CREATE TABLE agent_messages (
  id UUID PRIMARY KEY,
  conversation_id UUID REFERENCES agent_conversations(id) ON DELETE CASCADE,
  role 'user' | 'assistant' TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE agent_memory (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  agent_id TEXT NOT NULL,
  type 'short' | 'mid' | 'long' NOT NULL,
  content TEXT NOT NULL,
  embedding vector(1536),
  relevance FLOAT,
  created_at TIMESTAMP DEFAULT now(),
  expires_at TIMESTAMP
);

-- Finance
CREATE TABLE transactions (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  amount DECIMAL(10,2) NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE budgets (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  category TEXT NOT NULL,
  limit DECIMAL(10,2) NOT NULL,
  period 'monthly' | 'yearly' NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

-- Learning
CREATE TABLE flashcards (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  deck_id UUID,
  difficulty FLOAT DEFAULT 2.5,
  interval INT DEFAULT 1,
  easiness FLOAT DEFAULT 2.5,
  last_review DATE,
  next_review DATE DEFAULT now(),
  created_at TIMESTAMP DEFAULT now()
);

-- Cloud Backup (E2E Encrypted)
CREATE TABLE user_backup_e2e (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  encrypted_data TEXT NOT NULL,
  iv BYTEA NOT NULL,
  salt BYTEA NOT NULL,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create indexes
CREATE INDEX idx_notes_user_id ON notes(user_id);
CREATE INDEX idx_notes_created_at ON notes(created_at DESC);
CREATE INDEX idx_agent_memory_embedding ON agent_memory USING ivfflat(embedding);
CREATE INDEX idx_transactions_user_date ON transactions(user_id, date);
```

---

## 🔌 API Struktur (Next.js Route Handlers)

### API Organization

```
app/api/
├── auth/
│   ├── login/route.ts
│   ├── logout/route.ts
│   ├── register/route.ts
│   └── refresh/route.ts
├── knowledge/
│   ├── notes/route.ts
│   ├── notes/[id]/route.ts
│   ├── search/route.ts
│   └── graph/route.ts
├── agents/
│   ├── chat/route.ts
│   ├── memory/route.ts
│   ├── automation/route.ts
│   └── [agentId]/route.ts
├── finance/
│   ├── transactions/route.ts
│   ├── analytics/route.ts
│   └── budgets/route.ts
├── sync/
│   ├── full/route.ts
│   ├── incremental/route.ts
│   └── backup/route.ts
└── health/route.ts
```

### Example API Route Implementation

```typescript
// app/api/agents/chat/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { AgentService } from '@/features/agenten/services/AgentService';
import { auth } from '@/lib/auth';
import { createServerClient } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate user
    const session = await auth.getSession(req);
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 },
      );
    }

    // 2. Parse request body
    const { agentId, message, conversationId } = await req.json();
    if (!agentId || !message) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 },
      );
    }

    // 3. Initialize services
    const supabase = createServerClient(req);
    const agentService = new AgentService(supabase);

    // 4. Stream response
    const response = new ReadableStream({
      async start(controller) {
        try {
          const stream = await agentService.chatStream(
            agentId,
            message,
            { userId: session.user.id, conversationId },
          );

          for await (const chunk of stream) {
            controller.enqueue(
              new TextEncoder().encode(
                `data: ${JSON.stringify(chunk)}\n\n`,
              ),
            );
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new NextResponse(response, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('[API Error]', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
```

---

## 🔐 Auth System (Supabase + JWT)

### Authentication Flow

```typescript
// src/lib/auth.ts
export class AuthService {
  private supabase: SupabaseClient;

  async signUp(email: string, password: string): Promise<AuthResponse> {
    const { data, error } = await this.supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) throw new AuthError(error.message);
    return { user: data.user, session: data.session };
  }

  async signIn(email: string, password: string): Promise<AuthResponse> {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw new AuthError(error.message);
    
    // Store session tokens
    await this.storeSession(data.session);
    return { user: data.user, session: data.session };
  }

  async signInWithBiometric(): Promise<AuthResponse> {
    const credential = await navigator.credentials.get({
      publicKey: {
        challenge: new Uint8Array(32),
        rpId: window.location.hostname,
        userVerification: 'preferred',
        allowCredentials: [],
      },
    });

    // Verify credential and get JWT
    const token = await this.verifyBiometricCredential(credential);
    return this.createSessionFromToken(token);
  }

  async logout(): Promise<void> {
    await this.supabase.auth.signOut();
    localStorage.removeItem('session');
  }

  private async storeSession(session: Session): Promise<void> {
    localStorage.setItem('session', JSON.stringify({
      access_token: session.access_token,
      refresh_token: session.refresh_token,
      expires_at: session.expires_at,
    }));
  }
}
```

### Protected Routes

```typescript
// src/app/layout.tsx
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.getSession();

  if (!session) {
    redirect('/auth/login');
  }

  return (
    <html>
      <body>
        <SessionProvider session={session}>
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
```

---

## 🎨 Theme System (CSS Variables + Context)

### Theme Definition

```typescript
// src/styles/theme.ts
export const darkTheme = {
  colors: {
    background: '#0a0e27',
    surface: '#131829',
    card: '#1a1f3a',
    primary: '#6366f1',
    secondary: '#8b5cf6',
    accent: '#ec4899',
    text: {
      primary: '#f8fafc',
      secondary: '#cbd5e1',
      tertiary: '#94a3b8',
    },
    border: '#334155',
    divider: '#1e293b',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    xxl: '48px',
  },
  borderRadius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    full: '9999px',
  },
  shadows: {
    sm: '0 1px 2px rgba(0,0,0,0.05)',
    md: '0 4px 6px rgba(0,0,0,0.1)',
    lg: '0 10px 15px rgba(0,0,0,0.15)',
    xl: '0 20px 25px rgba(0,0,0,0.2)',
  },
  typography: {
    fontFamily: {
      base: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      mono: '"Fira Code", monospace',
    },
    fontSize: {
      xs: '12px',
      sm: '14px',
      base: '16px',
      lg: '18px',
      xl: '20px',
      '2xl': '24px',
      '3xl': '30px',
    },
    fontWeight: {
      light: 300,
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    lineHeight: {
      tight: 1.25,
      normal: 1.5,
      relaxed: 1.75,
    },
  },
};

export const lightTheme: typeof darkTheme = {
  colors: {
    background: '#ffffff',
    surface: '#f8fafc',
    card: '#f1f5f9',
    // ... light theme colors
  },
  // ... rest of theme
};
```

### CSS Variables Implementation

```css
/* src/styles/theme.css */
:root {
  /* Light theme as default */
  --color-bg: #ffffff;
  --color-surface: #f8fafc;
  --color-card: #f1f5f9;
  --color-primary: #6366f1;
  --color-secondary: #8b5cf6;
  --color-text-primary: #1e293b;
  --color-text-secondary: #475569;
  --color-border: #e2e8f0;
  
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.1);
  
  --transition-fast: 150ms ease-out;
  --transition-normal: 300ms ease-out;
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: #0a0e27;
    --color-surface: #131829;
    --color-card: #1a1f3a;
    --color-text-primary: #f8fafc;
    --color-text-secondary: #cbd5e1;
    --color-border: #334155;
  }
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --transition-fast: 0ms;
    --transition-normal: 0ms;
  }
}
```

### React Theme Context

```typescript
// src/contexts/ThemeContext.tsx
interface ThemeContextType {
  theme: 'light' | 'dark' | 'auto';
  setTheme: (theme: 'light' | 'dark' | 'auto') => void;
}

export const ThemeContext = React.createContext<ThemeContextType | undefined>(
  undefined,
);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [theme, setTheme] = React.useState<'light' | 'dark' | 'auto'>('auto');

  React.useEffect(() => {
    const htmlElement = document.documentElement;

    const effectiveTheme =
      theme === 'auto'
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
        : theme;

    htmlElement.classList.toggle('dark', effectiveTheme === 'dark');
    htmlElement.setAttribute('data-theme', effectiveTheme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = React.useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
```

---

## ✨ Animation System (Framer Motion)

### Motion Tokens

```typescript
// src/components/motion/motionTokens.ts
export const easing = {
  easeInOut: [0.4, 0, 0.2, 1],
  easeOut: [0, 0, 0.2, 1],
  easeIn: [0.4, 0, 1, 1],
  smooth: [0.25, 0.46, 0.45, 0.94],
};

export const transitions = {
  fast: { duration: 0.15, ease: easing.easeOut },
  normal: { duration: 0.3, ease: easing.easeOut },
  slow: { duration: 0.5, ease: easing.easeOut },
  elastic: { duration: 0.6, type: 'spring', stiffness: 50 },
};

export const animations = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: transitions.normal,
  },
  slideIn: {
    initial: { x: -20, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: -20, opacity: 0 },
    transition: transitions.normal,
  },
  scaleIn: {
    initial: { scale: 0.95, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0.95, opacity: 0 },
    transition: transitions.normal,
  },
  bounceIn: {
    initial: { scale: 0.8, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    transition: transitions.elastic,
  },
};
```

### Premium Motion Components

```typescript
// src/components/motion/PremiumMotionMockups.tsx
import { motion } from 'framer-motion';
import { animations, transitions } from './motionTokens';

export const PremiumPageTransition: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={transitions.normal}
  >
    {children}
  </motion.div>
);

export const GlassCard: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <motion.div
    className="backdrop-blur-md bg-white/10 border border-white/20 rounded-xl p-6"
    whileHover={{ 
      borderColor: 'rgba(255,255,255,0.4)',
      boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
    }}
    transition={transitions.fast}
  >
    {children}
  </motion.div>
);

export const MotionButton: React.FC<{ children: React.ReactNode; onClick?: () => void }> = ({
  children,
  onClick,
}) => (
  <motion.button
    onClick={onClick}
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    transition={transitions.fast}
    className="px-6 py-3 bg-primary rounded-lg font-medium text-white"
  >
    {children}
  </motion.button>
);

export const LoadingState: React.FC = () => (
  <motion.div
    animate={{ rotate: 360 }}
    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
    className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full"
  />
);
```

---

## 📦 State Management (Zustand + Context)

### Global Store

```typescript
// src/database/store.ts
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

interface AppState {
  // User
  user: User | null;
  setUser: (user: User | null) => void;

  // Current workspace
  currentWorkspace: string;
  setCurrentWorkspace: (workspace: string) => void;

  // Theme
  theme: 'light' | 'dark' | 'auto';
  setTheme: (theme: 'light' | 'dark' | 'auto') => void;

  // Sidebar
  sidebarOpen: boolean;
  toggleSidebar: () => void;

  // Notifications
  notifications: Notification[];
  addNotification: (notification: Notification) => void;
  removeNotification: (id: string) => void;

  // Commands
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>()(
  devtools(
    persist(
      (set) => ({
        user: null,
        setUser: (user) => set({ user }),

        currentWorkspace: 'private',
        setCurrentWorkspace: (workspace) => set({ currentWorkspace: workspace }),

        theme: 'auto',
        setTheme: (theme) => set({ theme }),

        sidebarOpen: true,
        toggleSidebar: () =>
          set((state) => ({ sidebarOpen: !state.sidebarOpen })),

        notifications: [],
        addNotification: (notification) =>
          set((state) => ({
            notifications: [...state.notifications, notification],
          })),
        removeNotification: (id) =>
          set((state) => ({
            notifications: state.notifications.filter((n) => n.id !== id),
          })),

        commandPaletteOpen: false,
        setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
      }),
      {
        name: 'app-storage',
        partialize: (state) => ({
          theme: state.theme,
          sidebarOpen: state.sidebarOpen,
        }),
      },
    ),
    { name: 'AppStore' },
  ),
);
```

### Feature-specific Stores

```typescript
// src/features/wissen/services/WissenStore.ts
interface WissenState {
  notes: Note[];
  selectedNote: Note | null;
  tags: Tag[];
  setNotes: (notes: Note[]) => void;
  selectNote: (note: Note | null) => void;
  addNote: (note: Note) => void;
  updateNote: (id: string, note: Partial<Note>) => void;
  deleteNote: (id: string) => void;
}

export const useWissenStore = create<WissenState>()(
  devtools((set) => ({
    notes: [],
    selectedNote: null,
    tags: [],

    setNotes: (notes) => set({ notes }),
    selectNote: (note) => set({ selectedNote: note }),

    addNote: (note) =>
      set((state) => ({
        notes: [...state.notes, note],
      })),

    updateNote: (id, updates) =>
      set((state) => ({
        notes: state.notes.map((n) =>
          n.id === id ? { ...n, ...updates } : n,
        ),
      })),

    deleteNote: (id) =>
      set((state) => ({
        notes: state.notes.filter((n) => n.id !== id),
      })),
  })),
);
```

---

## ⚡ Performance Optimierungen

### 1. Code Splitting & Lazy Loading

```typescript
// src/app/App.tsx
import { Suspense, lazy } from 'react';
import { Loading } from '@/components/Loading';

const HomeView = lazy(() => import('@/features/home/components/HomeView'));
const WissenView = lazy(() => import('@/features/wissen/components/WissenView'));
const FinanzenView = lazy(() => import('@/features/finanzen/components/FinanzenView'));
const RedAiView = lazy(() => import('@/features/agenten/components/RedAiView'));

export const App: React.FC = () => (
  <Suspense fallback={<Loading />}>
    <Routes>
      <Route path="/" element={<HomeView />} />
      <Route path="/wissen" element={<WissenView />} />
      <Route path="/finanzen" element={<FinanzenView />} />
      <Route path="/ai" element={<RedAiView />} />
    </Routes>
  </Suspense>
);
```

### 2. Image Optimization

```typescript
// src/components/OptimizedImage.tsx
import { useState } from 'react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  priority?: boolean;
}

export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  width,
  height,
  priority = false,
}) => {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <picture>
      <source srcSet={`${src}?fmt=webp`} type="image/webp" />
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        onLoad={() => setIsLoaded(true)}
        className={`transition-opacity duration-300 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </picture>
  );
};
```

### 3. Virtualized Lists

```typescript
// src/components/VirtualizedList.tsx
import { FixedSizeList } from 'react-window';

interface VirtualizedListProps<T> {
  items: T[];
  itemSize: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  height?: number;
}

export const VirtualizedList = <T,>({
  items,
  itemSize,
  renderItem,
  height = 500,
}: VirtualizedListProps<T>) => (
  <FixedSizeList
    height={height}
    itemCount={items.length}
    itemSize={itemSize}
    width="100%"
  >
    {({ index, style }) => (
      <div style={style}>{renderItem(items[index], index)}</div>
    )}
  </FixedSizeList>
);
```

### 4. Request Debouncing & Memoization

```typescript
// src/hooks/useDebouncedAsync.ts
import { useCallback, useRef, useEffect, useState } from 'react';

export const useDebouncedAsync = <T, A extends unknown[]>(
  callback: (...args: A) => Promise<T>,
  delay: number = 300,
) => {
  const [result, setResult] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout>();

  const debouncedCallback = useCallback(
    async (...args: A) => {
      clearTimeout(timeoutRef.current);

      timeoutRef.current = setTimeout(async () => {
        setLoading(true);
        try {
          const res = await callback(...args);
          setResult(res);
        } finally {
          setLoading(false);
        }
      }, delay);
    },
    [callback, delay],
  );

  useEffect(() => {
    return () => clearTimeout(timeoutRef.current);
  }, []);

  return [debouncedCallback, result, loading] as const;
};
```

### 5. Metrics & Monitoring

```typescript
// src/utils/performance.ts
export const measurePerformance = (metricName: string) => {
  const startTime = performance.now();

  return () => {
    const endTime = performance.now();
    const duration = endTime - startTime;

    console.log(`[Perf] ${metricName}: ${duration.toFixed(2)}ms`);

    // Send to analytics
    if (window.gtag) {
      window.gtag('event', 'performance_metric', {
        metric_name: metricName,
        duration_ms: duration,
      });
    }
  };
};

// Usage
const stopMeasure = measurePerformance('load_notes');
await fetchNotes();
stopMeasure();
```

---

## 🚀 Deployment & DevOps

### Deployment Strategie

| Umgebung | Platform | Branch | Trigger |
|----------|----------|--------|---------|
| **Dev** | Vercel Preview | Any PR | Auto |
| **Staging** | Vercel Staging | `develop` | On merge |
| **Production** | Vercel + Cloudflare | `main` | Manual deploy |

### Build Optimization

```bash
# Build commands
pnpm build           # TypeScript + Vite optimize
pnpm lint            # Oxlint (fast) + type-check
pnpm test            # Unit + integration tests
pnpm test:e2e        # E2E tests (Playwright)

# Monitoring
pnpm analyze         # Bundle size analysis
pnpm lighthouse      # Performance audit
```

---

## 📋 Implementation Roadmap

### Phase 0-1: ✅ Complete
- [x] Vanilla JS foundation (original BABAT RED)
- [x] React migration with TypeScript
- [x] Tailwind + Premium styling

### Phase 2: 🔨 In Progress
- [ ] AI Agent System (basic agents complete, automation in progress)
- [ ] Dashboard widgets (60% complete)
- [ ] Knowledge management (Markdown + Graph 80% complete)

### Phase 3: ⏳ Planned
- [ ] Full E2E encryption & cloud backup
- [ ] Mobile-optimized UI
- [ ] Offline-first sync

### Phase 4: 📅 Future
- [ ] Tauri Desktop wrapper
- [ ] Next.js optional migration
- [ ] Performance optimization

### Phase 5: 🔮 Vision
- [ ] Mobile apps (iOS/Android)
- [ ] Browser extension
- [ ] AI-powered automations
- [ ] Plugin ecosystem

---

## 🎯 Nächste Schritte

1. **Sofort:**
   - [ ] AI Agent Memory System vertiefen
   - [ ] Dashboard-Widgets implementieren
   - [ ] Supabase-Schema für Agenten erweitern

2. **Diese Woche:**
   - [ ] Red OS UI Shell fertigstellen
   - [ ] Motion/Animation System testen
   - [ ] Cloud-Sync E2E-Tests schreiben

3. **Diese Phase:**
   - [ ] 10 Spezial-Agenten mit echten Fähigkeiten
   - [ ] Automate Daily Brain Update
   - [ ] Quiz-Generator aus Notizen

4. **Vorbereitung nächste Phase:**
   - [ ] Tauri Setup-Anleitung
   - [ ] Desktop-spezifische Features planen
   - [ ] Offline-Sync-Logik skizzieren

---

## 📚 References & Standards

- **Architecture:** Feature-based, Service-oriented, SOLID principles
- **Code Style:** ESLint + Prettier, Oxlint (performant)
- **Documentation:** JSDoc comments, TypeScript docs
- **Testing:** Vitest + React Testing Library + Playwright
- **Performance:** Web Vitals, Lighthouse > 90, TTI < 2s

---

**Version:** 2.0.0 (Senior Architect)
**Last Updated:** 2026-07-03
**Status:** GUIDING_DOCUMENT — Evolves with project

