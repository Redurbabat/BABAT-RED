export interface MemoryItem {
  id: string;
  type: 'concept' | 'fact' | 'pattern' | 'insight' | 'person' | 'project';
  content: string;
  notizIds: string[];
  weight: number;
  lastAccessed: string;
  created: string;
  embedding?: number[];
  tags?: string[];
}

export interface AiMemory {
  kurzzeit: MemoryItem[];
  mittelfristig: MemoryItem[];
  langzeit: MemoryItem[];
  lastUpdated: string;
}

export interface MemoryOperation {
  trigger: 'daily' | 'weekly' | 'on-note-change' | 'on-search' | 'on-ai-request';
  operations: {
    extract_facts: boolean;
    consolidate: boolean;
    decay_old: boolean;
    suggest_connections: boolean;
    extract_patterns: boolean;
  };
}
