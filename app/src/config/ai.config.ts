import type { AIConfig, EmbeddingConfig } from '@/features/wissen/types/ai.types';

const getEnv = (key: string, fallback = ''): string => {
  if (typeof window === 'undefined') {
    return process.env[key] || fallback;
  }
  return import.meta.env[key] || fallback;
};

export const aiConfig: AIConfig = {
  provider: (getEnv('VITE_AI_PROVIDER') || 'openai') as any,
  model: getEnv('VITE_AI_MODEL') || 'gpt-3.5-turbo',
  apiKey: getEnv('VITE_OPENAI_API_KEY'),
  ollamaHost: getEnv('VITE_OLLAMA_HOST') || 'http://localhost:11434',
  maxTokens: parseInt(getEnv('VITE_AI_MAX_TOKENS', '1000')),
  temperature: parseFloat(getEnv('VITE_AI_TEMPERATURE', '0.7')),
};

export const embeddingConfig: EmbeddingConfig = {
  provider: (getEnv('VITE_EMBEDDING_PROVIDER') || 'openai') as any,
  model: getEnv('VITE_EMBEDDING_MODEL') || 'text-embedding-3-small',
  apiKey: getEnv('VITE_OPENAI_API_KEY'),
  ollamaHost: getEnv('VITE_OLLAMA_HOST') || 'http://localhost:11434',
  dimension: parseInt(getEnv('VITE_EMBEDDING_DIMENSION', '1536')),
};

export const isValidAIConfig = (): boolean => {
  if (aiConfig.provider === 'openai' || aiConfig.provider === 'anthropic') {
    return !!aiConfig.apiKey;
  }
  if (aiConfig.provider === 'ollama') {
    return !!aiConfig.ollamaHost;
  }
  return true;
};

export const isValidEmbeddingConfig = (): boolean => {
  if (embeddingConfig.provider === 'openai' || embeddingConfig.provider === 'huggingface') {
    return !!embeddingConfig.apiKey;
  }
  if (embeddingConfig.provider === 'ollama') {
    return !!embeddingConfig.ollamaHost;
  }
  return true;
};
