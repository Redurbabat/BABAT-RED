# RED OS — System Architecture Diagram

> **Visual Guide:** Wie alle Komponenten zusammenpassen.

---

## 🌍 System Overview

```
┌───────────────────────────────────────────────────────────────────┐
│                        RED OS Ecosystem                           │
├───────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    BROWSER / DESKTOP / MOBILE            │   │
│  │  ┌──────────────────────────────────────────────────┐    │   │
│  │  │        UI Layer (React Components)              │    │   │
│  │  │  ┌─────────────────────────────────────────────┐│    │   │
│  │  │  │  Workspace 1  │ Workspace 2  │ Workspace 3 ││    │   │
│  │  │  │  (Privat)     │ (Schule)     │ (Arbeit)    ││    │   │
│  │  │  │  Workspace 4  │ Workspace 5                 ││    │   │
│  │  │  │  (Lernen)     │ (Finanzen)                  ││    │   │
│  │  │  └─────────────────────────────────────────────┘│    │   │
│  │  │  Features: Wissen, Agenten, Dashboard, Finanzen │    │   │
│  │  └──────────────────────────────────────────────────┘    │   │
│  │           ↓                                              │   │
│  │  ┌──────────────────────────────────────────────────┐    │   │
│  │  │        Container Layer (Custom Hooks)            │    │   │
│  │  │  useDB() • useAsync() • useTheme() • useAuth()   │    │   │
│  │  └──────────────────────────────────────────────────┘    │   │
│  │           ↓                                              │   │
│  │  ┌──────────────────────────────────────────────────┐    │   │
│  │  │      Feature Layer (Services)                    │    │   │
│  │  │  ┌─────────────────────────────────────────────┐ │    │   │
│  │  │  │ Wissen        Finance        Agents        │ │    │   │
│  │  │  │ Service       Service        Service       │ │    │   │
│  │  │  │                                             │ │    │   │
│  │  │  │ Lernen        Schule         Dashboard      │ │    │   │
│  │  │  │ Service       Service        Service        │ │    │   │
│  │  │  └─────────────────────────────────────────────┘ │    │   │
│  │  └──────────────────────────────────────────────────┘    │   │
│  │           ↓                                              │   │
│  │  ┌──────────────────────────────────────────────────┐    │   │
│  │  │    Data Layer (Zustand + IndexedDB)              │    │   │
│  │  │  Global Store • Feature Stores • Local State    │    │   │
│  │  └──────────────────────────────────────────────────┘    │   │
│  └──────────────────────────────────────────────────────────┘    │
│                          ↓                                       │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │            NETWORK LAYER (API)                          │   │
│  │  ┌─────────────────────────────────────────────────────┐ │   │
│  │  │  /api/agents   /api/knowledge   /api/finance       │ │   │
│  │  │  /api/auth     /api/sync        /api/dashboard     │ │   │
│  │  └─────────────────────────────────────────────────────┘ │   │
│  └──────────────────────────────────────────────────────────┘   │
│           ↓                                                      │
└───────────────────────────────────────────────────────────────────┘
           ↓
┌───────────────────────────────────────────────────────────────────┐
│                     BACKEND / CLOUD                               │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │  Supabase (PostgreSQL + Auth + Storage)                 │    │
│  │  ┌─────────────────────────────────────────────────────┐ │    │
│  │  │ Users    │ Notes      │ Transactions               │ │    │
│  │  │ Sessions │ Tags       │ Budgets                    │ │    │
│  │  │ Profile  │ Links      │ Flashcards                │ │    │
│  │  │          │ Backlinks  │ Agent Conversations       │ │    │
│  │  │          │ SearchIdx  │ Agent Memory              │ │    │
│  │  └─────────────────────────────────────────────────────┘ │    │
│  │  ┌─────────────────────────────────────────────────────┐ │    │
│  │  │ Vector Store (for semantic search in memory)        │ │    │
│  │  └─────────────────────────────────────────────────────┘ │    │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │  External AI Services                                    │    │
│  │  ┌─────────────────────────────────────────────────────┐ │    │
│  │  │ Claude API (Claude 3.5 Sonnet / Haiku)             │ │    │
│  │  │ Ollama (Optional Local Models)                      │ │    │
│  │  │ Embeddings Service (for semantic search)            │ │    │
│  │  └─────────────────────────────────────────────────────┘ │    │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

---

## 🧠 AI Agent System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    RED Brain (Agent System)                 │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              User Query / Trigger                    │  │
│  └────────────────────────┬─────────────────────────────┘  │
│                           │                                │
│  ┌────────────────────────▼─────────────────────────────┐  │
│  │         Agent Orchestrator / Router                 │  │
│  │  - Determine which agent(s) needed                  │  │
│  │  - Manage conversation context                      │  │
│  │  - Handle multi-agent workflows                     │  │
│  └────────────────────────┬─────────────────────────────┘  │
│                           │                                │
│  ┌────────────────────────▼──────────────────────────────┐ │
│  │              Agent Selection                         │ │
│  │  ┌───────────────────────────────────────────────┐   │ │
│  │  │  CEO      │ CTO      │ Designer │ Developer │   │ │
│  │  │ Finance   │ Teacher  │ Research │ ProjectMgr    │ │
│  │  │ QA        │ Security │          │               │ │
│  │  └───────────────────────────────────────────────┘   │ │
│  └───────────────────┬────────────────────────────────┘  │
│                      │                                    │
│  ┌──────────────────▼─────────────────────────────────┐  │
│  │         Agent Execution Pipeline                   │  │
│  │  ┌────────────────────────────────────────────────┐ │  │
│  │  │ 1. Retrieve Context (Memory + User Data)      │ │  │
│  │  │ 2. Build System Prompt                        │ │  │
│  │  │ 3. Create Message History                     │ │  │
│  │  │ 4. Call LLM (Claude API)                      │ │  │
│  │  │ 5. Parse & Stream Response                    │ │  │
│  │  │ 6. Execute Tools if needed                    │ │  │
│  │  │ 7. Store in Memory                            │ │  │
│  │  │ 8. Return to User + Store Outcome             │ │  │
│  │  └────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Agent Memory System                     │  │
│  │  ┌──────────────────────────────────────────────┐    │  │
│  │  │ SHORT-TERM (1 hour)                          │    │  │
│  │  │ Current conversation, recent messages        │    │  │
│  │  │ ↓ Vector Search: Relevance Ranking           │    │  │
│  │  └──────────────────────────────────────────────┘    │  │
│  │  ┌──────────────────────────────────────────────┐    │  │
│  │  │ MID-TERM (7 days)                             │    │  │
│  │  │ Conversation patterns, preferences            │    │  │
│  │  │ ↓ Similarity Search: Contextual Matching      │    │  │
│  │  └──────────────────────────────────────────────┘    │  │
│  │  ┌──────────────────────────────────────────────┐    │  │
│  │  │ LONG-TERM (Permanent)                         │    │  │
│  │  │ User profile, goals, achievements             │    │  │
│  │  │ ↓ Graph Query: Structured Knowledge           │    │  │
│  │  └──────────────────────────────────────────────┘    │  │
│  │                  ↓                                    │  │
│  │  ┌──────────────────────────────────────────────┐    │  │
│  │  │ Vector Database (Embeddings)                 │    │  │
│  │  │ Semantic Search via ivfflat index            │    │  │
│  │  └──────────────────────────────────────────────┘    │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Agent Tools & Actions                   │  │
│  │  ┌──────────────────────────────────────────────┐    │  │
│  │  │ • note:create   • transaction:categorize     │    │  │
│  │  │ • flashcard:gen • code:review                │    │  │
│  │  │ • quiz:generate • analyze:spending           │    │  │
│  │  │ • journal:write • habit:track                │    │  │
│  │  │ • goal:update   • automation:trigger         │    │  │
│  │  └──────────────────────────────────────────────┘    │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 📊 Feature Interaction Flow

```
                    ┌─────────────────┐
                    │   User Action   │
                    └────────┬────────┘
                             │
            ┌────────────────┼────────────────┐
            │                │                │
    ┌───────▼────────┐   ┌───▼──────────┐   ┌▼─────────────┐
    │ Click Button   │   │ Type Search  │   │ Open Modal   │
    │ Select Item    │   │ Change Filter│   │ Navigate     │
    └───────┬────────┘   └───┬──────────┘   └┬─────────────┘
            │                │                │
            └────────────────┼────────────────┘
                             │
                    ┌────────▼──────────┐
                    │  React Component  │
                    │  (UI Rendering)   │
                    └────────┬──────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
   ┌────▼──────┐  ┌──────────▼─────────┐  ┌─────▼──────┐
   │ Local State│  │ Custom Hook Call   │  │ Agent Query│
   │ (useState) │  │ (useDB, useAsync)  │  │            │
   └────┬──────┘  └──────────┬──────────┘  └─────┬──────┘
        │                    │                    │
        │ ┌──────────────────┴────────────────────┤
        │ │                                       │
   ┌────▼─▼──────────────┐            ┌──────────▼─────┐
   │  Zustand Store      │            │  AgentService  │
   │  Feature Store      │            │  (Orchestrate) │
   └────┬────────────────┘            └────────┬───────┘
        │                                      │
   ┌────▼──────────────┐            ┌──────────▼───────┐
   │  Business Logic   │            │ MemoryService    │
   │  Service Layer    │            │ (Retrieve Ctx)   │
   │  (No React)       │            └────────┬─────────┘
   └────┬──────────────┘                     │
        │                          ┌──────────▼────────┐
        │                          │  Claude API Call  │
        │                          │  (Stream Response)│
        │                          └─────────┬────────┘
        │                                    │
   ┌────▼────────────────┐      ┌───────────▼─────────┐
   │ IndexedDB / Supabase│      │ Tool Execution      │
   │ (Persist Data)      │      │ (If Needed)         │
   └────┬────────────────┘      └──────────┬──────────┘
        │                                  │
        └──────────────────┬───────────────┘
                           │
                    ┌──────▼──────────┐
                    │ Update Store    │
                    │ Trigger Re-render
                    └──────┬──────────┘
                           │
                    ┌──────▼──────────┐
                    │  UI Update      │
                    │  (Motion Anim)  │
                    └──────┬──────────┘
                           │
                    ┌──────▼──────────┐
                    │  User Sees      │
                    │  Result         │
                    └─────────────────┘
```

---

## 🗂️ Feature Folder Structure (Detailed)

```
features/
├── wissen/                  # Knowledge Management
│   ├── components/
│   │   ├── WissenView.tsx          # Main UI
│   │   ├── Markdown.tsx             # Markdown Renderer
│   │   ├── GraphView.tsx            # Graph Visualization
│   │   ├── Wikilinks.tsx            # [[Link]] Support
│   │   ├── DailyNote.tsx            # Daily Note Creation
│   │   └── NoteTemplate.tsx         # Template Selection
│   ├── services/
│   │   ├── WissenService.ts         # CRUD Operations
│   │   ├── GraphService.ts          # Backlinks & Relationships
│   │   ├── MarkdownService.ts       # Parsing & Rendering
│   │   └── SearchService.ts         # Full-Text Search
│   ├── hooks/
│   │   ├── useWissen.ts             # Data Hook
│   │   └── useSearch.ts             # Search Hook
│   ├── types/
│   │   ├── Note.ts                  # Note Interface
│   │   ├── Tag.ts                   # Tag Interface
│   │   └── Graph.ts                 # Graph Types
│   ├── utils/
│   │   ├── markdownParser.ts        # Markdown Parsing
│   │   ├── wikilinks.ts             # Wikilink Processing
│   │   └── slugify.ts               # URL Slug Generation
│   ├── data/
│   │   └── templates.ts             # Note Templates
│   └── __tests__/
│       ├── WissenService.test.ts    # Service Tests
│       └── markdownParser.test.ts   # Parser Tests
│
├── agenten/                 # AI Agent System
│   ├── components/
│   │   ├── RedAiView.tsx            # Main Agent UI
│   │   ├── AgentSelector.tsx        # Agent Chooser
│   │   ├── ConversationThread.tsx   # Chat Display
│   │   ├── AgentMemory.tsx          # Memory Visualizer
│   │   └── AutomationPanel.tsx      # Automation Setup
│   ├── services/
│   │   ├── AgentService.ts          # Orchestration
│   │   ├── OllamaService.ts         # Local AI
│   │   ├── ClaudeService.ts         # Claude API
│   │   ├── MemoryService.ts         # Memory Management
│   │   ├── AutomationService.ts     # Trigger Handling
│   │   └── PromptService.ts         # Prompt Management
│   ├── agents/
│   │   ├── CEO.ts                   # Agent Definition
│   │   ├── CTO.ts
│   │   ├── Designer.ts
│   │   ├── Developer.ts
│   │   ├── Finance.ts
│   │   ├── Teacher.ts
│   │   ├── Research.ts
│   │   ├── ProjectManager.ts
│   │   ├── QA.ts
│   │   └── Security.ts
│   ├── hooks/
│   │   ├── useAgent.ts              # Agent Hook
│   │   ├── useMemory.ts             # Memory Hook
│   │   └── useAutomation.ts         # Automation Hook
│   ├── types/
│   │   ├── Agent.ts                 # Agent Types
│   │   ├── Memory.ts                # Memory Types
│   │   ├── Automation.ts            # Automation Types
│   │   └── Message.ts               # Message Types
│   ├── data/
│   │   ├── agents.ts                # Agent Configs
│   │   ├── prompts.ts               # System Prompts
│   │   └── capabilities.ts          # Capability Definitions
│   └── utils/
│       ├── tokenCounter.ts          # Token Counting
│       ├── streaming.ts             # Stream Handling
│       └── agentSelector.ts         # Agent Selection Logic
│
├── home/                    # Dashboard
│   ├── components/
│   │   ├── HomeView.tsx             # Main Dashboard
│   │   ├── WidgetGrid.tsx           # Grid Layout
│   │   ├── Widget.tsx               # Widget Container
│   │   ├── QuickStats.tsx           # Stats Display
│   │   └── UpcomingEvents.tsx       # Calendar Preview
│   ├── services/
│   │   ├── HomeService.ts           # Dashboard Logic
│   │   └── WidgetService.ts         # Widget Management
│   ├── types/
│   │   ├── Widget.ts
│   │   └── Dashboard.ts
│   └── data/
│       └── widgets.ts               # Widget Definitions
│
├── finanzen/                # Finance Module
│   ├── components/
│   │   ├── FinanzenView.tsx
│   │   ├── FinanzUebersicht.tsx
│   │   ├── FinanzAnalyse.tsx
│   │   ├── CsvImport.tsx
│   │   ├── BudgetTracker.tsx
│   │   ├── SchuldenTracker.tsx
│   │   └── SparzielTracker.tsx
│   ├── services/
│   │   ├── FinanzenService.ts
│   │   ├── SchuldenService.ts
│   │   ├── SparzielService.ts
│   │   └── AnalyticsService.ts
│   ├── types/
│   │   ├── Transaction.ts
│   │   ├── Budget.ts
│   │   └── SavingsGoal.ts
│   └── hooks/
│       ├── useFinance.ts
│       └── useBudget.ts
│
└── [other-features]/        # Similar pattern for other features
    ├── components/
    ├── services/
    ├── types/
    ├── hooks/
    └── data/
```

---

## 🔄 State Management Flow

```
User Interaction
        │
        ▼
Component (React)
        │
        ├─→ Local State (useState)
        │   └─→ Form data, UI state
        │
        ├─→ Custom Hook (useDB, useFinance)
        │   └─→ Data fetching & business logic
        │
        └─→ Zustand Store
            │
            ├─→ Global State (useAppStore)
            │   ├── User Info
            │   ├── Current Workspace
            │   ├── Theme Settings
            │   └── Notifications
            │
            └─→ Feature Store (useFinanzenStore)
                ├── Transactions
                ├── Budgets
                ├── Filters
                └── Loading State

Service Layer (No React)
        │
        ├─→ IndexedDB (Client-side persistence)
        │   ├── Quick read/write
        │   └── Offline support
        │
        └─→ Supabase (Server)
            ├── Real data persistence
            ├── Authentication
            ├── Cloud backup
            └── Multi-device sync

AI Agent Layer
        │
        ├─→ Memory Service
        │   ├── Retrieve context
        │   ├── Vector search
        │   └── Semantic ranking
        │
        ├─→ Agent Service
        │   ├── Route query
        │   ├── Call LLM
        │   └── Execute tools
        │
        └─→ External APIs
            ├── Claude API
            ├── Ollama (local)
            └── Embeddings Service
```

---

## 🎨 Component Hierarchy Example

```
App
│
├─ RedOsShell (Main Layout)
│  ├─ Topbar
│  │  ├─ Logo
│  │  ├─ WorkspaceSwitcher
│  │  ├─ SearchBar
│  │  └─ ProfileMenu
│  │
│  ├─ Sidebar
│  │  ├─ WorkspaceNav
│  │  ├─ FeatureList
│  │  ├─ SettingsLink
│  │  └─ AiToggle
│  │
│  ├─ MainContent
│  │  └─ CurrentWorkspaceView
│  │     │
│  │     └─ (Depending on workspace)
│  │        ├─ FinanzenView
│  │        │  ├─ FinanzUebersicht
│  │        │  │  └─ StatCard (Atom)
│  │        │  ├─ FinanzAnalyse
│  │        │  │  └─ PieChart
│  │        │  └─ TransactionList
│  │        │     └─ TransactionRow (Atom)
│  │        │
│  │        ├─ WissenView
│  │        │  ├─ SearchBar
│  │        │  ├─ NoteList (Virtualized)
│  │        │  │  └─ NoteCard (Molecule)
│  │        │  │     ├─ Badge (Atom)
│  │        │  │     └─ Button (Atom)
│  │        │  └─ GraphView
│  │        │
│  │        └─ HomeView (Dashboard)
│  │           └─ WidgetGrid
│  │              ├─ Widget (Organism)
│  │              │  ├─ StatsWidget
│  │              │  ├─ ChartWidget
│  │              │  └─ CalendarWidget
│  │              └─ ...
│  │
│  ├─ BottomNav
│  │  └─ [Workspace-specific buttons]
│  │
│  ├─ CommandPalette
│  │  ├─ SearchInput
│  │  ├─ CommandList
│  │  └─ Preview
│  │
│  └─ Toast Container
│     └─ Toast (Atom) [x n]
│
└─ Providers
   ├─ ThemeProvider
   ├─ SessionProvider
   └─ ToastProvider
```

---

## 📊 Data Flow: Complete Example

**Scenario: User creates a new transaction**

```
1. USER INTERACTION
   User clicks "Add Transaction" button
   │
2. COMPONENT RESPONSE
   TransactionForm component opens
   │
3. FORM INPUT
   User enters: Description="Coffee", Amount="4.50"
   │
4. FORM SUBMISSION
   handleSubmit() called
   │
5. SERVICE CALL
   → FinanzenService.addTransaction({
       description: "Coffee",
       amount: 4.50,
       date: today(),
       category: "Food"
     })
   │
6. VALIDATION
   FinanzenService validates input
   │
7. DATABASE OPERATION
   → supabase.transactions.insert(transaction)
   → indexedDB.transactions.insert(transaction)  // For sync
   │
8. STORE UPDATE
   → useFinanzenStore.setTransactions([...prev, newTx])
   │
9. DERIVED STATE
   → useFinances() hook recalculates:
      - total
      - byCategory
      - monthlyTrend
   │
10. COMPONENT RE-RENDER
    Components dependent on store update
    │
11. UI ANIMATION
    Motion.div animates new transaction entry
    │
12. USER SEES RESULT
    New transaction appears in list
    Total updated
    │
13. BACKGROUND SYNC
    Cloud sync initiated if online
    │
14. AI AGENT INSIGHT
    Finance Agent sees new transaction
    Updates spending analysis
    Suggests: "Weekly food spending +8%"
```

---

## 🚀 Performance Optimization Points

```
Browser
│
├─ Code Splitting
│  ├─ Main Bundle: 120KB
│  └─ Feature Chunks: 50-100KB each
│
├─ Lazy Loading
│  ├─ Images: Loaded when visible
│  ├─ Routes: Loaded when accessed
│  └─ Components: Loaded on demand
│
├─ Caching
│  ├─ Service Worker: Offline support
│  ├─ Browser Cache: Static assets
│  ├─ IndexedDB: User data cache
│  └─ Memory Cache: Recent queries
│
├─ Rendering Optimization
│  ├─ Memoization: Prevent unnecessary re-renders
│  ├─ Virtual Lists: Only render visible items
│  ├─ Request Debouncing: Reduce API calls
│  └─ Image Optimization: WEBP, responsive sizes
│
└─ Monitoring
   ├─ Lighthouse: Performance score
   ├─ Web Vitals: Core metrics
   ├─ Error Tracking: Sentry
   └─ Analytics: Usage patterns
```

---

## 🔐 Security Layers

```
Frontend Security
├─ Input Validation
├─ XSS Prevention (React auto-escaping)
├─ CSRF Protection (token in header)
└─ CSP Headers

Authentication
├─ JWT Token (signed & verified)
├─ Biometric Support (WebAuthn)
├─ 2FA / TOTP
└─ Session Management

Data Protection
├─ TLS/HTTPS (all connections)
├─ Client-side Encryption (backup)
├─ Server-side Encryption (at rest)
├─ Rate Limiting (API)
└─ Audit Logging

Backend Security
├─ Supabase Auth
├─ Row-Level Security (RLS)
├─ Database Encryption
└─ Regular Backups
```

---

**Version:** 1.0.0  
**Status:** ARCHITECTURE_VISUALIZATION  
**Last Updated:** 2026-07-03

