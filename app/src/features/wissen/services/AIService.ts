import type { AIConfig } from '@/features/wissen/types/ai.types';
import { aiConfig } from '@/config';

interface AICallOptions {
  maxTokens?: number;
  temperature?: number;
  system?: string;
}

interface AIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export class AIService {
  private config: AIConfig;

  constructor(config?: AIConfig) {
    this.config = config || aiConfig;
  }

  async call(prompt: string, options?: AICallOptions): Promise<string> {
    const messages: AIMessage[] = [];

    if (options?.system) {
      messages.push({ role: 'system', content: options.system });
    }

    messages.push({ role: 'user', content: prompt });

    switch (this.config.provider) {
      case 'openai':
        return this.callOpenAI(messages, options);
      case 'anthropic':
        return this.callAnthropic(messages, options);
      case 'ollama':
        return this.callOllama(messages, options);
      case 'gemini':
        return this.callGemini(messages, options);
      case 'abacus':
        return this.callAbacus(messages, options);
      default:
        throw new Error(`Unknown AI provider: ${this.config.provider}`);
    }
  }

  async summarize(title: string, content: string): Promise<string> {
    const prompt = `Fasse diese Notiz in 2-3 Sätzen zusammen:

Titel: ${title}

Inhalt:
${content}`;

    return this.call(prompt, {
      maxTokens: 150,
      temperature: 0.5,
    });
  }

  async suggestTags(title: string, content: string, existingTags: string[] = []): Promise<string[]> {
    const excludeStr = existingTags.length > 0 ? `\n\nVermeide diese Tags: ${existingTags.join(', ')}` : '';

    const prompt = `Schlage 3-5 relevante Tags für diese Notiz vor (komma-separiert):

Titel: ${title}

Inhalt:
${content}${excludeStr}

Antworte NUR mit den Tags, keine weiteren Erklärungen.`;

    const response = await this.call(prompt, {
      maxTokens: 100,
      temperature: 0.7,
    });

    return response
      .split(',')
      .map((tag) => tag.trim().toLowerCase())
      .filter((tag) => tag.length > 0)
      .slice(0, 5);
  }

  async extractKeywords(text: string): Promise<string[]> {
    const prompt = `Extrahiere die 10 wichtigsten Schlüsselwörter aus diesem Text (komma-separiert):

${text}

Antworte NUR mit den Schlüsselwörtern, keine weiteren Erklärungen.`;

    const response = await this.call(prompt, {
      maxTokens: 100,
      temperature: 0.3,
    });

    return response
      .split(',')
      .map((kw) => kw.trim().toLowerCase())
      .filter((kw) => kw.length > 0)
      .slice(0, 10);
  }

  async generateFlashcards(
    title: string,
    content: string
  ): Promise<Array<{ question: string; answer: string }>> {
    const prompt = `Erstelle 5 Flashcards basierend auf dieser Notiz. Antworte NUR mit JSON im Format:
{
  "cards": [
    {"question": "...", "answer": "..."},
    ...
  ]
}

Notiz:
Titel: ${title}

Inhalt:
${content}`;

    const response = await this.call(prompt, {
      maxTokens: 800,
      temperature: 0.6,
    });

    try {
      const parsed = JSON.parse(response);
      return parsed.cards || [];
    } catch {
      console.error('Failed to parse flashcards JSON:', response);
      return [];
    }
  }

  async generateQuiz(
    title: string,
    content: string
  ): Promise<Array<{ question: string; options: string[]; correct: number }>> {
    const prompt = `Erstelle ein 5-Fragen Quiz basierend auf dieser Notiz. Antworte NUR mit JSON im Format:
{
  "questions": [
    {"question": "...", "options": ["A", "B", "C", "D"], "correct": 0},
    ...
  ]
}

Notiz:
Titel: ${title}

Inhalt:
${content}`;

    const response = await this.call(prompt, {
      maxTokens: 1000,
      temperature: 0.6,
    });

    try {
      const parsed = JSON.parse(response);
      return parsed.questions || [];
    } catch {
      console.error('Failed to parse quiz JSON:', response);
      return [];
    }
  }

  private async callOpenAI(messages: AIMessage[], options?: AICallOptions): Promise<string> {
    if (!this.config.apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.model || 'gpt-3.5-turbo',
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
        max_tokens: options?.maxTokens || this.config.maxTokens,
        temperature: options?.temperature ?? this.config.temperature,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data: any = await response.json();
    return data.choices[0].message.content;
  }

  private async callAnthropic(messages: AIMessage[], options?: AICallOptions): Promise<string> {
    if (!this.config.apiKey) {
      throw new Error('Anthropic API key not configured');
    }

    const systemPrompt = messages.find((m) => m.role === 'system')?.content || '';
    const userMessages = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role,
        content: m.content,
      }));

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.config.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: this.config.model || 'claude-3-sonnet-20240229',
        max_tokens: options?.maxTokens || this.config.maxTokens || 1024,
        system: systemPrompt,
        messages: userMessages,
        temperature: options?.temperature ?? this.config.temperature,
      }),
    });

    if (!response.ok) {
      throw new Error(`Anthropic API error: ${response.statusText}`);
    }

    const data: any = await response.json();
    return data.content[0].text;
  }

  private async callOllama(messages: AIMessage[], options?: AICallOptions): Promise<string> {
    if (!this.config.ollamaHost) {
      throw new Error('Ollama host not configured');
    }

    const prompt = messages.map((m) => `${m.role}: ${m.content}`).join('\n\n');

    const response = await fetch(`${this.config.ollamaHost}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.config.model || 'mistral',
        prompt: prompt,
        stream: false,
        temperature: options?.temperature ?? this.config.temperature,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    const data: any = await response.json();
    return data.response;
  }

  private async callGemini(messages: AIMessage[], options?: AICallOptions): Promise<string> {
    if (!this.config.apiKey) {
      throw new Error('Gemini API key not configured');
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${this.config.model || 'gemini-pro'}:generateContent?key=${this.config.apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: messages.map((m) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.content }],
          })),
          generationConfig: {
            maxOutputTokens: options?.maxTokens || this.config.maxTokens,
            temperature: options?.temperature ?? this.config.temperature,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.statusText}`);
    }

    const data: any = await response.json();
    return data.candidates[0].content.parts[0].text;
  }

  private async callAbacus(messages: AIMessage[], options?: AICallOptions): Promise<string> {
    const abacusKey =
      typeof window !== 'undefined' ? import.meta.env.VITE_ABACUS_API_KEY : process.env.VITE_ABACUS_API_KEY;

    if (!abacusKey) {
      throw new Error('Abacus API key not configured');
    }

    const response = await fetch('https://api.abacus.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${abacusKey}`,
      },
      body: JSON.stringify({
        model: this.config.model || 'gpt-3.5-turbo',
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
        max_tokens: options?.maxTokens || this.config.maxTokens,
        temperature: options?.temperature ?? this.config.temperature,
      }),
    });

    if (!response.ok) {
      throw new Error(`Abacus API error: ${response.statusText}`);
    }

    const data: any = await response.json();
    return data.choices[0].message.content;
  }
}

export const aiService = new AIService();
