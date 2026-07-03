export interface WissenNotizProperties {
  type?: 'note' | 'project' | 'person' | 'concept' | 'reference';
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  status?: 'todo' | 'in-progress' | 'done' | 'archived';
  dueDate?: string;
  tags?: string[];
  aliases?: string[];
  color?: string;
  createdBy?: 'user' | 'ai';
  confidence?: number;
}

export interface WissenNotizAI {
  embedding?: number[];
  embeddingModel?: string;
  embeddingDate?: string;
  aiSummary?: string;
  aiConnections?: {
    notizId: string;
    relevance: number;
    reason: string;
  }[];
  aiSuggestedTags?: {
    tag: string;
    confidence: number;
  }[];
}

export interface WissenNotizMedia {
  mediaLinks?: {
    type: 'image' | 'video' | 'pdf' | 'file';
    dataUrl?: string;
    url?: string;
    caption?: string;
  }[];
}

export interface AIConfig {
  provider: 'openai' | 'anthropic' | 'ollama' | 'gemini' | 'abacus';
  model: string;
  apiKey?: string;
  ollamaHost?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface EmbeddingConfig {
  provider: 'openai' | 'ollama' | 'huggingface' | 'abacus';
  model: string;
  apiKey?: string;
  ollamaHost?: string;
  dimension: number;
}

export interface InsightResult {
  type: 'duplicate' | 'stale' | 'gap' | 'opportunity' | 'pattern';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  notizIds: string[];
  suggestedAction?: string;
}

export type SearchMode = 'keyword' | 'semantic' | 'hybrid';

export interface SearchResult {
  notizId: string;
  similarity?: number;
  matches?: number;
}
