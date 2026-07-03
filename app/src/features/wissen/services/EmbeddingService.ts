import type { EmbeddingConfig, EmbeddingResult, EmbeddingSimilarity } from '@/features/wissen/types/embeddings.types';
import type { WissenNotiz } from '@/database/schema';
import { embeddingConfig } from '@/config';

interface CachedEmbedding {
  embedding: number[];
  model: string;
  timestamp: number;
}

export class EmbeddingService {
  private config: EmbeddingConfig;
  private cache: Map<string, CachedEmbedding> = new Map();
  private dbName = 'babat-red-embeddings';
  private storeName = 'embeddings';

  constructor(config?: EmbeddingConfig) {
    this.config = config || embeddingConfig;
    this.initIndexedDB();
    this.loadCacheFromDB();
  }

  private initIndexedDB(): void {
    if (typeof window === 'undefined') return;

    const request = indexedDB.open(this.dbName, 1);
    request.onerror = () => console.error('Failed to open IndexedDB');
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(this.storeName)) {
        db.createObjectStore(this.storeName, { keyPath: 'id' });
      }
    };
  }

  private async loadCacheFromDB(): Promise<void> {
    if (typeof window === 'undefined') return;

    try {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(this.dbName, 1);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
      });

      const transaction = db.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      const getAllRequest = store.getAll();

      getAllRequest.onsuccess = () => {
        const items = getAllRequest.result as (CachedEmbedding & { id: string })[];
        items.forEach((item) => {
          this.cache.set(item.id, {
            embedding: item.embedding,
            model: item.model,
            timestamp: item.timestamp,
          });
        });
      };

      db.close();
    } catch (err) {
      console.warn('Failed to load embeddings cache from IndexedDB', err);
    }
  }

  private async saveToIndexedDB(id: string, embedding: CachedEmbedding): Promise<void> {
    if (typeof window === 'undefined') return;

    try {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(this.dbName, 1);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
      });

      const transaction = db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      store.put({ id, ...embedding });

      db.close();
    } catch (err) {
      console.warn('Failed to save embedding to IndexedDB', err);
    }
  }

  async embed(text: string): Promise<number[]> {
    const cacheKey = this.getCacheKey(text);

    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey)!;
      if (cached.model === this.config.model) {
        return cached.embedding;
      }
    }

    const embedding = await this.callEmbeddingAPI(text);
    const cached: CachedEmbedding = {
      embedding,
      model: this.config.model,
      timestamp: Date.now(),
    };

    this.cache.set(cacheKey, cached);
    await this.saveToIndexedDB(cacheKey, cached);

    return embedding;
  }

  async embedMany(texts: string[]): Promise<number[][]> {
    const results: number[][] = [];
    const textsToEmbed: { index: number; text: string }[] = [];

    for (let i = 0; i < texts.length; i++) {
      const cacheKey = this.getCacheKey(texts[i]);
      const cached = this.cache.get(cacheKey);

      if (cached && cached.model === this.config.model) {
        results[i] = cached.embedding;
      } else {
        textsToEmbed.push({ index: i, text: texts[i] });
      }
    }

    if (textsToEmbed.length === 0) {
      return results;
    }

    const embeddings = await this.callBatchEmbeddingAPI(textsToEmbed.map((t) => t.text));

    for (let i = 0; i < textsToEmbed.length; i++) {
      const { index, text } = textsToEmbed[i];
      const embedding = embeddings[i];
      const cacheKey = this.getCacheKey(text);
      const cached: CachedEmbedding = {
        embedding,
        model: this.config.model,
        timestamp: Date.now(),
      };

      this.cache.set(cacheKey, cached);
      await this.saveToIndexedDB(cacheKey, cached);
      results[index] = embedding;
    }

    return results;
  }

  async getOrComputeEmbedding(notizId: string, text: string): Promise<number[]> {
    const cacheKey = this.getCacheKey(text);
    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey)!;
      if (cached.model === this.config.model) {
        return cached.embedding;
      }
    }

    return this.embed(text);
  }

  async computeMissingEmbeddings(notizen: WissenNotiz[]): Promise<number> {
    let count = 0;
    const textsToEmbed: { notiz: WissenNotiz; text: string }[] = [];

    for (const notiz of notizen) {
      if (!notiz.ai?.embedding) {
        textsToEmbed.push({ notiz, text: notiz.titel + ' ' + notiz.inhalt });
        count++;
      }
    }

    if (textsToEmbed.length === 0) {
      return 0;
    }

    const embeddings = await this.embedMany(textsToEmbed.map((t) => t.text));

    for (let i = 0; i < textsToEmbed.length; i++) {
      const { notiz } = textsToEmbed[i];
      if (!notiz.ai) {
        notiz.ai = {};
      }
      notiz.ai.embedding = embeddings[i];
      notiz.ai.embeddingModel = this.config.model;
      notiz.ai.embeddingDate = new Date().toISOString();
    }

    return count;
  }

  async findSimilar(embedding: number[], notizen: WissenNotiz[], topK: number = 5): Promise<WissenNotiz[]> {
    const similarities: { notiz: WissenNotiz; similarity: number }[] = [];

    for (const notiz of notizen) {
      if (notiz.ai?.embedding) {
        const similarity = this.cosineSimilarity(embedding, notiz.ai.embedding);
        if (similarity > 0.4) {
          similarities.push({ notiz, similarity });
        }
      }
    }

    return similarities.sort((a, b) => b.similarity - a.similarity).slice(0, topK).map((s) => s.notiz);
  }

  private async callEmbeddingAPI(text: string): Promise<number[]> {
    switch (this.config.provider) {
      case 'openai':
        return this.callOpenAIEmbedding(text);
      case 'ollama':
        return this.callOllamaEmbedding(text);
      case 'huggingface':
        return this.callHuggingFaceEmbedding(text);
      case 'abacus':
        return this.callAbacusEmbedding(text);
      default:
        throw new Error(`Unknown embedding provider: ${this.config.provider}`);
    }
  }

  private async callBatchEmbeddingAPI(texts: string[]): Promise<number[][]> {
    switch (this.config.provider) {
      case 'openai':
        return this.callOpenAIBatchEmbedding(texts);
      case 'ollama':
        return Promise.all(texts.map((t) => this.callOllamaEmbedding(t)));
      case 'huggingface':
        return Promise.all(texts.map((t) => this.callHuggingFaceEmbedding(t)));
      case 'abacus':
        return this.callAbacusBatchEmbedding(texts);
      default:
        throw new Error(`Unknown embedding provider: ${this.config.provider}`);
    }
  }

  private async callOpenAIEmbedding(text: string): Promise<number[]> {
    if (!this.config.apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    const response = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.model,
        input: text,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data: any = await response.json();
    return data.data[0].embedding;
  }

  private async callOpenAIBatchEmbedding(texts: string[]): Promise<number[][]> {
    if (!this.config.apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    const response = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.model,
        input: texts,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data: any = await response.json();
    return data.data.sort((a: any, b: any) => a.index - b.index).map((item: any) => item.embedding);
  }

  private async callOllamaEmbedding(text: string): Promise<number[]> {
    if (!this.config.ollamaHost) {
      throw new Error('Ollama host not configured');
    }

    const response = await fetch(`${this.config.ollamaHost}/api/embeddings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.config.model,
        prompt: text,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    const data: any = await response.json();
    return data.embedding;
  }

  private async callHuggingFaceEmbedding(text: string): Promise<number[]> {
    if (!this.config.apiKey) {
      throw new Error('Hugging Face API key not configured');
    }

    const response = await fetch(`https://api-inference.huggingface.co/models/${this.config.model}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inputs: text }),
    });

    if (!response.ok) {
      throw new Error(`Hugging Face API error: ${response.statusText}`);
    }

    const data: any = await response.json();
    return Array.isArray(data) ? data[0] : data;
  }

  private async callAbacusEmbedding(text: string): Promise<number[]> {
    const abacusKey = typeof window !== 'undefined' ? import.meta.env.VITE_ABACUS_API_KEY : process.env.VITE_ABACUS_API_KEY;

    if (!abacusKey) {
      throw new Error('Abacus API key not configured');
    }

    const response = await fetch('https://api.abacus.ai/embeddings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${abacusKey}`,
      },
      body: JSON.stringify({
        text: text,
        model: this.config.model || 'text-embedding-3-small',
      }),
    });

    if (!response.ok) {
      throw new Error(`Abacus API error: ${response.statusText}`);
    }

    const data: any = await response.json();
    return data.embedding;
  }

  private async callAbacusBatchEmbedding(texts: string[]): Promise<number[][]> {
    const abacusKey = typeof window !== 'undefined' ? import.meta.env.VITE_ABACUS_API_KEY : process.env.VITE_ABACUS_API_KEY;

    if (!abacusKey) {
      throw new Error('Abacus API key not configured');
    }

    const response = await fetch('https://api.abacus.ai/embeddings/batch', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${abacusKey}`,
      },
      body: JSON.stringify({
        texts: texts,
        model: this.config.model || 'text-embedding-3-small',
      }),
    });

    if (!response.ok) {
      throw new Error(`Abacus API error: ${response.statusText}`);
    }

    const data: any = await response.json();
    return data.embeddings;
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('Vectors must have the same dimension');
    }

    let dotProduct = 0;
    let magA = 0;
    let magB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      magA += a[i] * a[i];
      magB += b[i] * b[i];
    }

    magA = Math.sqrt(magA);
    magB = Math.sqrt(magB);

    if (magA === 0 || magB === 0) {
      return 0;
    }

    return dotProduct / (magA * magB);
  }

  private getCacheKey(text: string): string {
    return `embedding_${this.hashString(text)}`;
  }

  private hashString(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
  }
}

export const embeddingService = new EmbeddingService();
