export interface EmbeddingResult {
  text: string;
  embedding: number[];
  model: string;
  dimension: number;
}

export interface EmbeddingSimilarity {
  notizId: string;
  similarity: number;
  embedding?: number[];
}

export interface EmbeddingCache {
  [key: string]: {
    embedding: number[];
    model: string;
    timestamp: number;
  };
}
