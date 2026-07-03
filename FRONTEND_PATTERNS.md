# RED OS — Frontend Architecture & Performance

> **Implementation Patterns** für ein High-Performance React OS.

---

## 🏛️ Schichten-Architektur (Detailed)

```
┌─────────────────────────────────────────────┐
│  UI Layer (Components)                      │
│  - React Components                         │
│  - Presentational Logic Only                │
│  - No Data Fetching                         │
└─────────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────────┐
│  Container Layer (Hooks + State)            │
│  - useDB() - Data fetching                  │
│  - useFiters() - Local state                │
│  - useAsync() - Async operations            │
└─────────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────────┐
│  Feature Layer (Services)                   │
│  - WissenService                            │
│  - FinanzenService                          │
│  - CalculateLogic                           │
│  - No React/DOM                             │
└─────────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────────┐
│  Data Layer (Stores + DB)                   │
│  - Zustand stores                           │
│  - IndexedDB                                │
│  - Supabase client                          │
└─────────────────────────────────────────────┘
```

### Component Hierarchy Example

```typescript
// ┌─ FEATURE VIEW (Page)
// │  └─ CONTAINER (Data + Logic)
// │     └─ ORGANISM (Complex UI)
// │        └─ MOLECULE (Simple UI)
// │           └─ ATOM (Base UI)

// FEATURE: Finanzen
export const FinanzenView: React.FC = () => {
  // Fetch data from service
  const { transactions, loading } = useFinances();

  return (
    <div className="space-y-6">
      <FinanzUebersicht transactions={transactions} />
      <FinanzAnalyse transactions={transactions} />
      <TransactionList transactions={transactions} />
    </div>
  );
};

// ORGANISM: Combines multiple molecules + data visualization
const FinanzAnalyse: React.FC<{ transactions: Transaction[] }> = ({
  transactions,
}) => {
  const analysis = useMemo(() =>
    analyzeTransactions(transactions), [transactions]);

  return (
    <Card className="p-6">
      <h2 className="text-xl font-semibold mb-4">Analysis</h2>
      <div className="grid grid-cols-2 gap-4">
        <StatCard
          label="Total"
          value={`$${analysis.total}`}
          trend={analysis.trend}
        />
        <StatCard
          label="Categories"
          value={analysis.categoriesCount}
        />
      </div>
      <PieChart data={analysis.byCategory} />
    </Card>
  );
};

// MOLECULE: Label + Value with styling
const StatCard: React.FC<{ label: string; value: string; trend?: number }> = ({
  label,
  value,
  trend,
}) => (
  <div className="p-4 bg-surface rounded-lg">
    <p className="text-sm text-secondary mb-2">{label}</p>
    <p className="text-2xl font-semibold">{value}</p>
    {trend !== undefined && (
      <p className={trend > 0 ? 'text-red-500' : 'text-green-500'}>
        {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
      </p>
    )}
  </div>
);

// ATOM: Pure UI, no logic
export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <div
    className={`bg-card border border-divider rounded-lg shadow-sm ${className}`}
  >
    {children}
  </div>
);
```

---

## 🎯 Data Flow Patterns

### Pattern 1: Service → Zustand → UI

```typescript
// 1. Service: Business logic
class FinanzenService {
  async getTransactions(filter: TransactionFilter): Promise<Transaction[]> {
    const data = await db.transactions.find(filter);
    return data.map(tx => this.normalizeTransaction(tx));
  }

  async addTransaction(tx: CreateTransactionInput): Promise<Transaction> {
    const created = await db.transactions.insert(tx);
    return this.normalizeTransaction(created);
  }
}

// 2. Zustand Store: Global state
const useFinanzenStore = create<FinanzenState>((set) => ({
  transactions: [],
  loading: false,

  fetchTransactions: async (filter) => {
    set({ loading: true });
    try {
      const transactions = await financeService.getTransactions(filter);
      set({ transactions });
    } finally {
      set({ loading: false });
    }
  },

  addTransaction: async (tx) => {
    set((state) => ({
      transactions: [...state.transactions, tx],
    }));
    await financeService.addTransaction(tx);
  },
}));

// 3. Custom Hook: Derived state + selectors
export const useFinances = (filter?: TransactionFilter) => {
  const { transactions, loading, fetchTransactions } = useFinanzenStore();

  useEffect(() => {
    fetchTransactions(filter);
  }, [filter?.category, filter?.month]);

  // Derived data
  const total = useMemo(
    () => transactions.reduce((sum, tx) => sum + tx.amount, 0),
    [transactions],
  );

  const byCategory = useMemo(
    () => groupBy(transactions, 'category'),
    [transactions],
  );

  return { transactions, loading, total, byCategory };
};

// 4. Component: Pure UI rendering
const TransactionList: React.FC<{ transactions: Transaction[] }> = ({
  transactions,
}) => (
  <div className="space-y-2">
    {transactions.map((tx) => (
      <TransactionRow key={tx.id} transaction={tx} />
    ))}
  </div>
);

// 5. Feature View: Composition
const FinanzenView: React.FC = () => {
  const { transactions, total, byCategory } = useFinances();

  return (
    <div className="space-y-6">
      <StatCard label="Total" value={`$${total}`} />
      <PieChart data={byCategory} />
      <TransactionList transactions={transactions} />
    </div>
  );
};
```

### Pattern 2: Local Container State

```typescript
// When data is feature-local, use local state
interface FilterState {
  category: string | null;
  dateRange: DateRange;
  sortBy: 'date' | 'amount';
}

const FinanzAnalyseContainer: React.FC = () => {
  const [filters, setFilters] = useState<FilterState>({
    category: null,
    dateRange: { start: lastMonth(), end: today() },
    sortBy: 'date',
  });

  const { transactions } = useFinances(filters);

  const handleFilterChange = useCallback(
    (newFilter: Partial<FilterState>) => {
      setFilters((prev) => ({ ...prev, ...newFilter }));
    },
    [],
  );

  return (
    <div>
      <FilterPanel filters={filters} onChange={handleFilterChange} />
      <AnalysisDisplay transactions={transactions} />
    </div>
  );
};
```

---

## 🚀 Performance Optimization Techniques

### 1. Memoization Strategies

```typescript
// Problem: Re-renders on every parent update
const BadTransactionList: React.FC<{ transactions: Transaction[] }> = ({
  transactions,
}) => {
  const sorted = transactions
    .sort((a, b) => b.date.getTime() - a.date.getTime());
  return (
    <div>
      {sorted.map(tx => (
        <TransactionRow key={tx.id} transaction={tx} />
      ))}
    </div>
  );
};
// Issue: sorted array is recreated every render

// Solution 1: useMemo for derived data
const GoodTransactionList: React.FC<{ transactions: Transaction[] }> = ({
  transactions,
}) => {
  const sorted = useMemo(
    () => transactions.sort((a, b) => b.date.getTime() - a.date.getTime()),
    [transactions],
  );
  return (
    <div>
      {sorted.map(tx => (
        <TransactionRow key={tx.id} transaction={tx} />
      ))}
    </div>
  );
};

// Solution 2: Memoized child components
const TransactionRow = memo(
  ({ transaction, onDelete }: TransactionRowProps) => (
    <div className="flex justify-between p-4">
      <span>{transaction.description}</span>
      <button onClick={() => onDelete(transaction.id)}>Delete</button>
    </div>
  ),
  // Custom comparison: only re-render if data changes
  (prev, next) =>
    prev.transaction.id === next.transaction.id &&
    prev.onDelete === next.onDelete,
);

// Solution 3: useCallback for stable callbacks
const TransactionListWithCallbacks: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const handleDelete = useCallback(
    (id: string) => {
      setTransactions(prev => prev.filter(tx => tx.id !== id));
    },
    [],
  );

  return (
    <div>
      {transactions.map(tx => (
        <MemoizedTransactionRow
          key={tx.id}
          transaction={tx}
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
};
```

### 2. Code Splitting

```typescript
// Before: All features loaded upfront
import FinanzenView from '@/features/finanzen';
import WissenView from '@/features/wissen';
import LernenView from '@/features/lernen';

const App = () => (
  <Router>
    <Route path="/finanzen" element={<FinanzenView />} />
    <Route path="/wissen" element={<WissenView />} />
    <Route path="/lernen" element={<LernenView />} />
  </Router>
);

// After: Lazy load by route
const FinanzenView = lazy(() => import('@/features/finanzen'));
const WissenView = lazy(() => import('@/features/wissen'));
const LernenView = lazy(() => import('@/features/lernen'));

const App = () => (
  <Suspense fallback={<Loading />}>
    <Router>
      <Route path="/finanzen" element={<FinanzenView />} />
      <Route path="/wissen" element={<WissenView />} />
      <Route path="/lernen" element={<LernenView />} />
    </Router>
  </Suspense>
);

// Route-level bundle analysis
// Initial bundle: 450KB
// After splitting: Initial: 120KB, Finanzen: 85KB, Wissen: 110KB, Lernen: 90KB
// Result: 73% faster initial load
```

### 3. Virtualization for Large Lists

```typescript
import { FixedSizeList } from 'react-window';

// Without virtualization: 10,000 notes = 10,000 DOM nodes = slow
const SlowNoteList: React.FC<{ notes: Note[] }> = ({ notes }) => (
  <div className="space-y-2">
    {notes.map(note => (
      <NoteCard key={note.id} note={note} />
    ))}
  </div>
);

// With virtualization: Only visible items rendered
const FastNoteList: React.FC<{ notes: Note[] }> = ({ notes }) => (
  <FixedSizeList
    height={800}
    itemCount={notes.length}
    itemSize={60}
    width="100%"
  >
    {({ index, style }) => (
      <div style={style}>
        <NoteCard note={notes[index]} />
      </div>
    )}
  </FixedSizeList>
);
// Result: 10,000 notes load instantly, smooth scrolling
```

### 4. Request Debouncing

```typescript
// Without debounce: 100 API calls for typing "typescript"
const SearchWithoutDebounce: React.FC = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Note[]>([]);

  const handleSearch = (q: string) => {
    setQuery(q);
    fetch(`/api/search?q=${q}`)
      .then(r => r.json())
      .then(setResults);
  };

  return (
    <>
      <input onChange={(e) => handleSearch(e.target.value)} />
      <ResultList results={results} />
    </>
  );
};

// With debounce: Only 1-2 API calls
const SearchWithDebounce: React.FC = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Note[]>([]);

  const debouncedSearch = useMemo(
    () => debounce(async (q: string) => {
      const res = await fetch(`/api/search?q=${q}`);
      const data = await res.json();
      setResults(data);
    }, 300),
    [],
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    debouncedSearch(e.target.value);
  };

  return (
    <>
      <input onChange={handleChange} value={query} />
      <ResultList results={results} />
    </>
  );
};

// Custom debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}
```

### 5. Infinite Scroll / Pagination

```typescript
const InfiniteNoteList: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/notes?page=${page}&limit=20`);
      const newNotes = await res.json();

      if (newNotes.length < 20) {
        setHasMore(false);
      }

      setNotes(prev => [...prev, ...newNotes]);
      setPage(prev => prev + 1);
    } finally {
      setLoading(false);
    }
  }, [page, loading, hasMore]);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        loadMore();
      }
    });

    const sentinel = document.getElementById('scroll-sentinel');
    if (sentinel) observer.observe(sentinel);

    return () => observer.disconnect();
  }, [loadMore]);

  return (
    <>
      <VirtualizedList items={notes} renderItem={renderNote} />
      {loading && <Loading />}
      <div id="scroll-sentinel" />
    </>
  );
};
```

---

## 🎨 Premium Motion Implementation

### Motion Best Practices

```typescript
// ✅ GOOD: Purposeful motion
const PageTransition: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.3 }}
  >
    {children}
  </motion.div>
);

// ✅ GOOD: Interactive feedback
const MotionButton: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <motion.button
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    transition={{ type: 'spring', stiffness: 300 }}
  >
    {children}
  </motion.button>
);

// ❌ BAD: Excessive animation
const ExcessiveMotion: React.FC = () => (
  <motion.div
    animate={{ rotate: 360, scale: [1, 1.2, 0.8, 1] }}
    transition={{ duration: 5, repeat: Infinity }}
  >
    Spinning unnecessarily!
  </motion.div>
);

// ❌ BAD: Motion ignores accessibility
const IgnoresAccessibility: React.FC = () => (
  <motion.div
    animate={{ x: 1000 }}
    transition={{ duration: 2 }}
  >
    Motion regardless of prefers-reduced-motion
  </motion.div>
);

// ✅ GOOD: Respects accessibility
const AccessibleMotion: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;

  return (
    <motion.div
      animate={{ x: 100 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.3,
      }}
    >
      {children}
    </motion.div>
  );
};
```

### Animation Composition

```typescript
// Stagger animations for smooth sequences
const NotifyCardSequence: React.FC<{ notifications: Notification[] }> = ({
  notifications,
}) => (
  <motion.div className="space-y-2">
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: 0.05,
            delayChildren: 0.2,
          },
        },
      }}
    >
      {notifications.map((notif) => (
        <motion.div
          key={notif.id}
          variants={{
            hidden: { opacity: 0, x: -20 },
            visible: { opacity: 1, x: 0 },
          }}
          transition={{ duration: 0.3 }}
        >
          <NotificationCard notification={notif} />
        </motion.div>
      ))}
    </motion.div>
  </motion.div>
);
```

---

## 📱 Responsive Design

### Mobile-First Approach

```typescript
// Define breakpoints
const breakpoints = {
  xs: 0,      // Mobile
  sm: 640,    // Mobile landscape
  md: 768,    // Tablet
  lg: 1024,   // Desktop
  xl: 1280,   // Large desktop
  '2xl': 1536, // Extra large
};

// Use Tailwind responsive classes
const ResponsiveGrid: React.FC<{ items: unknown[] }> = ({ items }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
    {items.map((item) => (
      <Card key={item.id}>{item}</Card>
    ))}
  </div>
);

// Or custom responsive hook
const useResponsive = () => {
  const [size, setSize] = useState<'xs' | 'sm' | 'md' | 'lg' | 'xl'>('md');

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 640) setSize('xs');
      else if (width < 768) setSize('sm');
      else if (width < 1024) setSize('md');
      else if (width < 1280) setSize('lg');
      else setSize('xl');
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Set initial value
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return size;
};

// Usage
const ResponsiveLayout: React.FC = () => {
  const size = useResponsive();

  return (
    <div className={size === 'xs' ? 'flex flex-col' : 'grid grid-cols-2'}>
      {/* Content */}
    </div>
  );
};
```

---

## 🧪 Testing Patterns

### Component Testing

```typescript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

describe('TransactionForm', () => {
  it('should submit valid transaction', async () => {
    const mockOnSubmit = vi.fn();
    const user = userEvent.setup();

    render(<TransactionForm onSubmit={mockOnSubmit} />);

    await user.type(
      screen.getByLabelText(/description/i),
      'Grocery shopping',
    );
    await user.type(
      screen.getByLabelText(/amount/i),
      '50.00',
    );
    await user.click(screen.getByRole('button', { name: /submit/i }));

    expect(mockOnSubmit).toHaveBeenCalledWith({
      description: 'Grocery shopping',
      amount: 50.00,
    });
  });

  it('should show validation error for empty fields', async () => {
    const user = userEvent.setup();

    render(<TransactionForm onSubmit={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: /submit/i }));

    expect(screen.getByText(/description required/i)).toBeInTheDocument();
  });
});
```

### Service Testing

```typescript
describe('FinanzenService', () => {
  let service: FinanzenService;
  let mockDb: MockDatabase;

  beforeEach(() => {
    mockDb = createMockDb();
    service = new FinanzenService(mockDb);
  });

  it('should calculate total correctly', async () => {
    mockDb.transactions.insert({ amount: 100 });
    mockDb.transactions.insert({ amount: 50 });
    mockDb.transactions.insert({ amount: 25 });

    const total = await service.getTotal();

    expect(total).toBe(175);
  });

  it('should group transactions by category', async () => {
    mockDb.transactions.insert({ category: 'Food', amount: 100 });
    mockDb.transactions.insert({ category: 'Food', amount: 50 });
    mockDb.transactions.insert({ category: 'Transport', amount: 30 });

    const grouped = await service.groupByCategory();

    expect(grouped).toEqual({
      Food: 150,
      Transport: 30,
    });
  });
});
```

---

## 📊 Performance Monitoring

```typescript
// Web Vitals tracking
export function trackWebVitals() {
  if ('web-vital' in window) {
    const { getCLS, getFID, getFCP, getLCP, getTTFB } = window['web-vital'];

    getCLS(metric => console.log('CLS:', metric.value));
    getFID(metric => console.log('FID:', metric.value));
    getFCP(metric => console.log('FCP:', metric.value));
    getLCP(metric => console.log('LCP:', metric.value));
    getTTFB(metric => console.log('TTFB:', metric.value));
  }
}

// Custom metrics
export function measureComponentRender(componentName: string) {
  const startTime = performance.now();

  return () => {
    const endTime = performance.now();
    const duration = endTime - startTime;

    if (duration > 50) { // Alert on slow renders
      console.warn(`${componentName} took ${duration}ms to render`);
    }

    return duration;
  };
}

// Usage
const FinanzenView: React.FC = () => {
  const stopMeasure = measureComponentRender('FinanzenView');

  useEffect(() => {
    stopMeasure();
  }, []);

  // Render component...
};
```

---

## 🛠️ Best Practices Checklist

- [ ] Components are pure (no side effects)
- [ ] Props are properly typed
- [ ] Custom hooks are reusable & testable
- [ ] Services have no React/DOM dependencies
- [ ] Memoization applied to expensive operations
- [ ] Code splitting by feature/route
- [ ] Images optimized & lazy-loaded
- [ ] Lists virtualized (> 100 items)
- [ ] Requests debounced (search, resize)
- [ ] Animations respect prefers-reduced-motion
- [ ] Accessible (a11y) components
- [ ] Error boundaries in place
- [ ] Loading states implemented
- [ ] Performance monitored & logged
- [ ] Test coverage > 80%

---

**Version:** 1.0.0
**Status:** REFERENCE_DOCUMENT

