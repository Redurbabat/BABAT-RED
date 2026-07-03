import type { AiMemory, MemoryItem, MemoryOperation } from '@/features/wissen/types/memory.types';

interface MemoryStore {
  kurzzeit: MemoryItem[];
  mittelfristig: MemoryItem[];
  langzeit: MemoryItem[];
  lastUpdated: string;
}

export class MemoryService {
  private dbName = 'babat-red-memory';
  private storeName = 'aiMemory';
  private memory: MemoryStore | null = null;

  constructor() {
    this.initIndexedDB();
  }

  private initIndexedDB(): void {
    if (typeof window === 'undefined') return;

    const request = indexedDB.open(this.dbName, 1);
    request.onerror = () => console.error('Failed to open Memory IndexedDB');
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(this.storeName)) {
        db.createObjectStore(this.storeName, { keyPath: 'id' });
      }
    };
  }

  async loadMemory(): Promise<AiMemory> {
    if (this.memory) {
      return {
        kurzzeit: this.memory.kurzzeit,
        mittelfristig: this.memory.mittelfristig,
        langzeit: this.memory.langzeit,
        lastUpdated: this.memory.lastUpdated,
      };
    }

    if (typeof window === 'undefined') {
      return { kurzzeit: [], mittelfristig: [], langzeit: [], lastUpdated: new Date().toISOString() };
    }

    try {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(this.dbName, 1);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
      });

      const transaction = db.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      const getRequest = store.get('memory');

      const memoryData = await new Promise<MemoryStore | undefined>((resolve) => {
        getRequest.onsuccess = () => resolve(getRequest.result);
        getRequest.onerror = () => resolve(undefined);
      });

      db.close();

      if (memoryData) {
        this.memory = memoryData;
        return {
          kurzzeit: memoryData.kurzzeit,
          mittelfristig: memoryData.mittelfristig,
          langzeit: memoryData.langzeit,
          lastUpdated: memoryData.lastUpdated,
        };
      }
    } catch (err) {
      console.warn('Failed to load memory from IndexedDB', err);
    }

    this.memory = {
      kurzzeit: [],
      mittelfristig: [],
      langzeit: [],
      lastUpdated: new Date().toISOString(),
    };
    return { kurzzeit: [], mittelfristig: [], langzeit: [], lastUpdated: this.memory.lastUpdated };
  }

  private async saveMemory(): Promise<void> {
    if (!this.memory || typeof window === 'undefined') return;

    try {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(this.dbName, 1);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
      });

      const transaction = db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      store.put({ id: 'memory', ...this.memory });

      db.close();
    } catch (err) {
      console.warn('Failed to save memory to IndexedDB', err);
    }
  }

  async addFact(content: string, notizIds: string[], tags: string[] = []): Promise<void> {
    const memory = await this.loadMemory();
    if (!this.memory) {
      this.memory = {
        kurzzeit: [],
        mittelfristig: [],
        langzeit: [],
        lastUpdated: new Date().toISOString(),
      };
    }

    const item: MemoryItem = {
      id: `fact_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'fact',
      content,
      notizIds,
      weight: 1,
      lastAccessed: new Date().toISOString(),
      created: new Date().toISOString(),
      tags,
    };

    this.memory.kurzzeit.push(item);
    this.memory.langzeit.push(item);
    this.memory.lastUpdated = new Date().toISOString();
    await this.saveMemory();
  }

  async addConcept(content: string, notizIds: string[], confidence: number = 0.8): Promise<void> {
    const memory = await this.loadMemory();
    if (!this.memory) {
      this.memory = {
        kurzzeit: [],
        mittelfristig: [],
        langzeit: [],
        lastUpdated: new Date().toISOString(),
      };
    }

    const item: MemoryItem = {
      id: `concept_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'concept',
      content,
      notizIds,
      weight: confidence,
      lastAccessed: new Date().toISOString(),
      created: new Date().toISOString(),
    };

    this.memory.kurzzeit.push(item);
    this.memory.mittelfristig.push(item);
    this.memory.langzeit.push(item);
    this.memory.lastUpdated = new Date().toISOString();
    await this.saveMemory();
  }

  async addPattern(content: string, notizIds: string[], weight: number = 0.7): Promise<void> {
    const memory = await this.loadMemory();
    if (!this.memory) {
      this.memory = {
        kurzzeit: [],
        mittelfristig: [],
        langzeit: [],
        lastUpdated: new Date().toISOString(),
      };
    }

    const item: MemoryItem = {
      id: `pattern_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'pattern',
      content,
      notizIds,
      weight,
      lastAccessed: new Date().toISOString(),
      created: new Date().toISOString(),
    };

    this.memory.kurzzeit.push(item);
    this.memory.mittelfristig.push(item);
    this.memory.langzeit.push(item);
    this.memory.lastUpdated = new Date().toISOString();
    await this.saveMemory();
  }

  async recall(query: string, timeframe: 'short' | 'medium' | 'long' = 'long'): Promise<MemoryItem[]> {
    const memory = await this.loadMemory();

    let items: MemoryItem[] = [];
    switch (timeframe) {
      case 'short':
        items = memory.kurzzeit;
        break;
      case 'medium':
        items = memory.mittelfristig;
        break;
      case 'long':
        items = memory.langzeit;
        break;
    }

    const queryLower = query.toLowerCase();
    return items.filter((item) => item.content.toLowerCase().includes(queryLower)).sort((a, b) => {
      const aRecent = new Date(a.lastAccessed).getTime();
      const bRecent = new Date(b.lastAccessed).getTime();
      return bRecent - aRecent;
    });
  }

  async getRelatedConcepts(concept: string): Promise<MemoryItem[]> {
    const memory = await this.loadMemory();
    const conceptLower = concept.toLowerCase();

    return memory.langzeit
      .filter((item) => item.type === 'concept' && item.content.toLowerCase().includes(conceptLower))
      .sort((a, b) => b.weight - a.weight);
  }

  async decayOldMemories(): Promise<void> {
    const memory = await this.loadMemory();
    if (!this.memory) return;

    const now = Date.now();
    const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
    const THREE_MONTHS = 90 * 24 * 60 * 60 * 1000;

    this.memory.kurzzeit = this.memory.kurzzeit.filter(
      (item) => now - new Date(item.created).getTime() < SEVEN_DAYS
    );

    this.memory.mittelfristig = this.memory.mittelfristig.filter(
      (item) => now - new Date(item.created).getTime() < THREE_MONTHS
    );

    for (const item of this.memory.langzeit) {
      const daysOld = (now - new Date(item.lastAccessed).getTime()) / (24 * 60 * 60 * 1000);
      item.weight = item.weight * Math.exp(-daysOld / 365);
    }

    this.memory.lastUpdated = new Date().toISOString();
    await this.saveMemory();
  }

  async consolidateMemory(): Promise<void> {
    const memory = await this.loadMemory();
    if (!this.memory) return;

    const consolidate = (items: MemoryItem[]): MemoryItem[] => {
      const grouped = new Map<string, MemoryItem[]>();

      for (const item of items) {
        const key = item.content.substring(0, 20).toLowerCase();
        if (!grouped.has(key)) {
          grouped.set(key, []);
        }
        grouped.get(key)!.push(item);
      }

      const consolidated: MemoryItem[] = [];
      for (const [, group] of grouped) {
        if (group.length > 1) {
          const merged: MemoryItem = {
            ...group[0],
            weight: group.reduce((sum, item) => sum + item.weight, 0) / group.length,
            notizIds: [...new Set(group.flatMap((item) => item.notizIds))],
            lastAccessed: new Date().toISOString(),
          };
          consolidated.push(merged);
        } else {
          consolidated.push(group[0]);
        }
      }

      return consolidated;
    };

    this.memory.kurzzeit = consolidate(this.memory.kurzzeit);
    this.memory.mittelfristig = consolidate(this.memory.mittelfristig);
    this.memory.langzeit = consolidate(this.memory.langzeit);
    this.memory.lastUpdated = new Date().toISOString();
    await this.saveMemory();
  }

  async extractFactsFromText(text: string): Promise<string[]> {
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [];
    return sentences.map((s) => s.trim()).filter((s) => s.length > 10);
  }

  async accessMemory(itemId: string): Promise<void> {
    const memory = await this.loadMemory();
    if (!this.memory) return;

    const updateTime = (items: MemoryItem[]) => {
      const item = items.find((i) => i.id === itemId);
      if (item) {
        item.lastAccessed = new Date().toISOString();
      }
    };

    updateTime(this.memory.kurzzeit);
    updateTime(this.memory.mittelfristig);
    updateTime(this.memory.langzeit);
    this.memory.lastUpdated = new Date().toISOString();
    await this.saveMemory();
  }
}

export const memoryService = new MemoryService();
